import { defaultData } from './data.js';
console.log('Admin JS Loaded');

// Database simulation via LocalStorage
let db = {
    taxRate: 5,
    categories: [],
    items: []
};

function initDB() {
    const stored = localStorage.getItem('halffried_db');
    if (stored) {
        db = JSON.parse(stored);
        // V5 Migration Patch
        let needsSave = false;
        if (!db.branches) { db.branches = [...defaultData.branches]; needsSave = true; }
        if (!db.inventory) { db.inventory = {...defaultData.inventory}; needsSave = true; }
        if (!db.orders) { db.orders = [...defaultData.orders]; needsSave = true; }
        if (needsSave) saveDB();
    } else {
        db = JSON.parse(JSON.stringify(defaultData)); // clone default data
        saveDB();
    }
}

function saveDB() {
    localStorage.setItem('halffried_db', JSON.stringify(db));
}

function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// State
let deleteTarget = { type: null, id: null };

// DOM Elements
const views = document.querySelectorAll('.view-section');
const navBtns = document.querySelectorAll('.nav-btn[data-view]');

// Category DOM
const catModal = document.getElementById('category-modal');
const btnAddCategory = document.getElementById('btn-add-category');
const btnSaveCategory = document.getElementById('btn-save-category');

// Item DOM
const itemModal = document.getElementById('item-modal');
const btnAddItem = document.getElementById('btn-add-item');
const btnSaveItem = document.getElementById('btn-save-item');

// Settings DOM
const taxRateInput = document.getElementById('tax-rate-input');
const btnSaveTax = document.getElementById('btn-save-tax');

// Modals
const deleteModal = document.getElementById('delete-modal');
const btnConfirmDelete = document.getElementById('btn-confirm-delete');
const closeButtons = document.querySelectorAll('.close-modal');

// V5 New DOM Elements
const branchesTableBody = document.getElementById('branches-table-body');
const branchModal = document.getElementById('branch-modal');
const btnAddBranch = document.getElementById('btn-add-branch');
const btnSaveBranch = document.getElementById('btn-save-branch');

const inventoryTableBody = document.getElementById('inventory-table-body');
const invBranchFilter = document.getElementById('inv-branch-filter');

const masterOrdersTableBody = document.getElementById('master-orders-table-body');
const masterOrderModal = document.getElementById('master-order-modal');
const masterOrderContent = document.getElementById('master-order-content');
const productAnalyticsModal = document.getElementById('product-analytics-modal');
const productAnalyticsContent = document.getElementById('product-analytics-content');

// Analytics DOM elements
const ordersBranchFilter = document.getElementById('orders-branch-filter');
const ordersDateFrom = document.getElementById('orders-date-from');
const ordersDateTo = document.getElementById('orders-date-to');
const btnExportPdf = document.getElementById('btn-export-pdf');
const btnExportXls = document.getElementById('btn-export-xls');
const analyticsDashboard = document.getElementById('analytics-dashboard');
const statTotalOrders = document.getElementById('stat-total-orders');
const statTotalRevenue = document.getElementById('stat-total-revenue');
const statAov = document.getElementById('stat-aov');
const salesByTypeContainer = document.getElementById('sales-by-type-container');
const topItemsContainer = document.getElementById('top-items-container');

// Init
function initAdmin() {
    initDB();
    bindNavigation();
    bindEvents();
    renderMenuManagement();
    renderSettings();
    renderBranches();
    updateInvBranchFilter();
    renderInventory();
    renderMasterOrders();
}

// ---------------- Navigation ----------------
function bindNavigation() {
    navBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const targetView = btn.dataset.view;
            
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            views.forEach(view => {
                view.classList.remove('active');
                if (view.id === `view-${targetView}`) {
                    view.classList.add('active');
                }
            });
        });
    });
}

function bindEvents() {
    // Modals
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            catModal.classList.remove('active');
            itemModal.classList.remove('active');
            deleteModal.classList.remove('active');
            branchModal.classList.remove('active');
            masterOrderModal.classList.remove('active');
            if(productAnalyticsModal) productAnalyticsModal.classList.remove('active');
        });
    });

    // Categories
    btnAddCategory.addEventListener('click', () => openCategoryModal());
    btnSaveCategory.addEventListener('click', saveCategory);

    // Items
    btnAddItem.addEventListener('click', () => openItemModal());
    btnSaveItem.addEventListener('click', saveItem);

    // Item Form Dynamics
    document.querySelectorAll('input[name="item-pricing-type"]').forEach(radio => {
        radio.addEventListener('change', togglePricingType);
    });
    document.getElementById('btn-add-variant').addEventListener('click', () => addDynamicRow('variants-list', 'Variant Name (e.g. Half)', 'Price'));
    document.getElementById('btn-add-addon').addEventListener('click', () => addDynamicRow('addons-list', 'Add-on text (e.g. Add Chicken)', 'Price'));

    // Settings
    btnSaveTax.addEventListener('click', () => {
        const val = parseFloat(taxRateInput.value);
        if (!isNaN(val) && val >= 0) {
            db.taxRate = val;
            saveDB();
            const msg = document.getElementById('tax-save-msg');
            msg.classList.remove('hidden');
            setTimeout(() => msg.classList.add('hidden'), 3000);
        }
    });

    // Delete
    btnConfirmDelete.addEventListener('click', executeDelete);


    // V5 Branches
    if(btnAddBranch) btnAddBranch.addEventListener('click', () => openBranchModal());
    if(btnSaveBranch) btnSaveBranch.addEventListener('click', saveBranch);
    if(invBranchFilter) invBranchFilter.addEventListener('change', renderInventory);

    // Analytics Filters
    if(ordersBranchFilter) ordersBranchFilter.addEventListener('change', renderMasterOrders);
    if(ordersDateFrom) ordersDateFrom.addEventListener('change', renderMasterOrders);
    if(ordersDateTo) ordersDateTo.addEventListener('change', renderMasterOrders);

    // Exports
    if(btnExportPdf) btnExportPdf.addEventListener('click', () => exportOrders('pdf'));
    if(btnExportXls) btnExportXls.addEventListener('click', () => exportOrders('xls'));
}

// -------- COMBINED Menu Management View --------
function renderMenuManagement() {
    const container = document.getElementById('menu-management-container');
    if (!container) return;

    // Also refresh item-category dropdown in the item modal
    const itemCatSelect = document.getElementById('item-category');
    if (itemCatSelect) {
        itemCatSelect.innerHTML = db.categories.map(cat =>
            `<option value="${cat.id}">${cat.name}</option>`
        ).join('');
    }

    if (db.categories.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding: 4rem; color: var(--on-surface-variant);">
                <span class="material-symbols-outlined" style="font-size:3rem; display:block; margin-bottom:1rem;">category</span>
                <p style="font-size:1.1rem; font-weight:700;">No categories yet</p>
                <p style="font-size:0.9rem;">Start by clicking <strong>Add Category</strong>.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    db.categories.forEach(cat => {
        const catItems = db.items.filter(i => i.categoryId === cat.id);

        const section = document.createElement('div');
        section.className = 'menu-cat-block collapsed';
        section.innerHTML = `
            <div class="menu-cat-header" style="cursor: pointer; user-select: none;">
                <div class="menu-cat-info">
                    <span class="material-symbols-outlined toggle-icon" style="transition: transform 0.3s; color: var(--on-surface-variant);">expand_more</span>
                    <h3 class="menu-cat-name">${cat.name}</h3>
                    ${cat.description ? `<span class="menu-cat-desc">${cat.description}</span>` : ''}
                    <span class="menu-cat-count">${catItems.length} item${catItems.length !== 1 ? 's' : ''}</span>
                </div>
                <div class="menu-cat-actions">
                    <button class="btn btn-outline btn-sm add-item-in-cat" data-cat-id="${cat.id}">
                        <span class="material-symbols-outlined" style="font-size:1rem;">add</span> Add Item
                    </button>
                    <button class="icon-btn edit-cat" data-id="${cat.id}" title="Edit Category"><i class="fa-solid fa-pen"></i></button>
                    <button class="icon-btn delete delete-cat" data-id="${cat.id}" data-name="${cat.name.replace(/"/g, '&quot;')}" title="Delete Category"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>

            <div class="menu-cat-content">
                ${catItems.length > 0 ? `
                <div class="table-container" style="margin-top: 0; border-top: none; border-radius: 0 0 var(--radius-lg) var(--radius-lg);">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Type</th>
                                <th>Pricing</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody class="cat-items-body" data-cat="${cat.id}">
                            ${catItems.map(item => {
                                let pricingStr = item.variants && item.variants.length > 0
                                    ? item.variants.map(v => `${v.name}: ₹${v.price}`).join(' / ')
                                    : `₹${item.basePrice}`;
                                const typeIcon = item.isVeg
                                    ? '<i class="fa-solid fa-seedling" style="color:var(--veg-green)"></i>'
                                    : '<i class="fa-solid fa-drumstick-bite" style="color:#e74c3c"></i>';
                                return `
                                <tr>
                                    <td><strong>${item.name}</strong>${item.description ? `<br><span style="font-size:0.8em;color:var(--on-surface-variant);">${item.description}</span>` : ''}</td>
                                    <td>${typeIcon}</td>
                                    <td style="font-size:0.9em;">${pricingStr}</td>
                                    <td class="action-btns">
                                        <button class="icon-btn view-product-analytics" data-id="${item.id}" title="Sales Report"><i class="fa-solid fa-chart-line"></i></button>
                                        <button class="icon-btn edit-item" data-id="${item.id}"><i class="fa-solid fa-pen"></i></button>
                                        <button class="icon-btn delete delete-item" data-id="${item.id}" data-name="${item.name.replace(/"/g, '&quot;')}"><i class="fa-solid fa-trash"></i></button>
                                    </td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>` : `
                <div style="padding: 1.5rem 1.5rem; color: var(--on-surface-variant); font-size: 0.9rem; font-style: italic;">
                    No items in this category yet.
                </div>`}
            </div>
        `;

        container.appendChild(section);
    });

    // Bind all dynamic events
    container.querySelectorAll('.edit-cat').forEach(btn =>
        btn.addEventListener('click', () => openCategoryModal(btn.dataset.id)));
    container.querySelectorAll('.delete-cat').forEach(btn =>
        btn.addEventListener('click', () => openDeleteModal('category', btn.dataset.id, btn.dataset.name)));
    container.querySelectorAll('.add-item-in-cat').forEach(btn =>
        btn.addEventListener('click', () => openItemModal(null, btn.dataset.catId)));
    container.querySelectorAll('.view-product-analytics').forEach(btn =>
        btn.addEventListener('click', () => openProductAnalytics(btn.dataset.id)));
    container.querySelectorAll('.edit-item').forEach(btn =>
        btn.addEventListener('click', () => openItemModal(btn.dataset.id)));
    container.querySelectorAll('.delete-item').forEach(btn =>
        btn.addEventListener('click', () => openDeleteModal('item', btn.dataset.id, btn.dataset.name)));

    // Collapse toggle logic
    container.querySelectorAll('.menu-cat-header').forEach(header => {
        header.addEventListener('click', (e) => {
            if (e.target.closest('button') || e.target.closest('.icon-btn')) return;
            const block = header.closest('.menu-cat-block');
            block.classList.toggle('collapsed');
        });
    });
}

// Keep stubs so old references don't crash
function renderCategories() { renderMenuManagement(); }
function renderItems() { renderMenuManagement(); }


function openCategoryModal(id = null) {
    const title = document.getElementById('category-modal-title');
    const idInput = document.getElementById('cat-id');
    const nameInput = document.getElementById('cat-name');
    const descInput = document.getElementById('cat-desc');

    if (id) {
        const cat = db.categories.find(c => c.id === id);
        title.innerText = 'Edit Category';
        idInput.value = cat.id;
        nameInput.value = cat.name;
        descInput.value = cat.description || '';
    } else {
        title.innerText = 'Add Category';
        idInput.value = '';
        nameInput.value = '';
        descInput.value = '';
    }
    catModal.classList.add('active');
}

function saveCategory() {
    const idInput = document.getElementById('cat-id').value;
    const name = document.getElementById('cat-name').value.trim();
    const desc = document.getElementById('cat-desc').value.trim();

    if (!name) return alert('Name is required');

    if (idInput) {
        const cat = db.categories.find(c => c.id === idInput);
        cat.name = name;
        cat.description = desc;
    } else {
        db.categories.push({
            id: 'c_' + generateId(),
            name,
            description: desc
        });
    }

    saveDB();
    renderCategories();
    renderItems(); // Refreshes category names in item view
    catModal.classList.remove('active');
}


function togglePricingType() {
    const val = document.querySelector('input[name="item-pricing-type"]:checked').value;
    if (val === 'simple') {
        document.getElementById('simple-price-container').classList.remove('hidden');
        document.getElementById('variants-container').classList.add('hidden');
    } else {
        document.getElementById('simple-price-container').classList.add('hidden');
        document.getElementById('variants-container').classList.remove('hidden');
        if(document.getElementById('variants-list').children.length === 0) {
            addDynamicRow('variants-list', 'Variant Name (e.g. Half)', 'Price');
        }
    }
}

function addDynamicRow(containerId, nameHolder, priceHolder, nameVal='', priceVal='') {
    const list = document.getElementById(containerId);
    const row = document.createElement('div');
    row.className = 'dynamic-row';
    row.innerHTML = `
        <input type="text" class="form-input d-name" placeholder="${nameHolder}" value="${nameVal}">
        <input type="number" class="form-input d-price" placeholder="${priceHolder}" value="${priceVal}" min="0" style="width: 100px;">
        <button type="button" class="icon-btn delete btn-remove-row"><i class="fa-solid fa-xmark"></i></button>
    `;
    list.appendChild(row);

    row.querySelector('.btn-remove-row').addEventListener('click', () => {
        row.remove();
    });
}

function clearDynamicRows(containerId) {
    document.getElementById(containerId).innerHTML = '';
}

function openItemModal(id = null, catId = null) {
    const title = document.getElementById('item-modal-title');
    const idInput = document.getElementById('item-id');
    const nameInput = document.getElementById('item-name');
    const catInput = document.getElementById('item-category');
    const descInput = document.getElementById('item-desc');
    const basePriceInput = document.getElementById('item-baseprice');
    clearDynamicRows('variants-list');
    clearDynamicRows('addons-list');

    if (db.categories.length === 0) {
        alert("Please add at least one category first.");
        return;
    }

    if (id) {
        const item = db.items.find(i => i.id === id);
        title.innerText = 'Edit Menu Item';
        idInput.value = item.id;
        nameInput.value = item.name;
        catInput.value = item.categoryId;
        descInput.value = item.description || '';
        document.querySelector(`input[name="item-isveg"][value="${item.isVeg}"]`).checked = true;

        if (item.variants && item.variants.length > 0) {
            document.querySelector('input[name="item-pricing-type"][value="variants"]').checked = true;
            item.variants.forEach(v => addDynamicRow('variants-list', 'Variant Name (e.g. Half)', 'Price', v.name, v.price));
            basePriceInput.value = '';
        } else {
            document.querySelector('input[name="item-pricing-type"][value="simple"]').checked = true;
            basePriceInput.value = item.basePrice;
        }

        if (item.addons) {
            item.addons.forEach(a => addDynamicRow('addons-list', 'Add-on text (e.g. Add Chicken)', 'Price', a.name, a.price));
        }

    } else {
        title.innerText = 'Add Menu Item';
        idInput.value = '';
        nameInput.value = '';
        descInput.value = '';
        basePriceInput.value = '';
        document.querySelector('input[name="item-pricing-type"][value="simple"]').checked = true;
        document.querySelector('input[name="item-isveg"][value="true"]').checked = true;
        // Pre-select the category if opened from a category card
        if (catId) catInput.value = catId;
    }
    togglePricingType();
    itemModal.classList.add('active');
}

function saveItem() {
    const idInput = document.getElementById('item-id').value;
    const name = document.getElementById('item-name').value.trim();
    const categoryId = document.getElementById('item-category').value;
    const desc = document.getElementById('item-desc').value.trim();
    const isVeg = document.querySelector('input[name="item-isveg"]:checked').value === 'true';
    const pricingType = document.querySelector('input[name="item-pricing-type"]:checked').value;

    if (!name || !categoryId) return alert('Name and Category are required');

    let basePrice = null;
    let variants = null;

    if (pricingType === 'simple') {
        basePrice = parseFloat(document.getElementById('item-baseprice').value);
        if (isNaN(basePrice)) return alert('Enter a valid base price');
    } else {
        variants = [];
        const rows = document.querySelectorAll('#variants-list .dynamic-row');
        if (rows.length === 0) return alert('Add at least one variant');
        let error = false;
        rows.forEach(r => {
            const vName = r.querySelector('.d-name').value.trim();
            const vPrice = parseFloat(r.querySelector('.d-price').value);
            if (!vName || isNaN(vPrice)) error = true;
            variants.push({name: vName, price: vPrice});
        });
        if (error) return alert('Please fill correctly all variant names and prices.');
    }

    let addons = null;
    const addonRows = document.querySelectorAll('#addons-list .dynamic-row');
    if (addonRows.length > 0) {
        addons = [];
        let aError = false;
        addonRows.forEach(r => {
            const aName = r.querySelector('.d-name').value.trim();
            const aPrice = parseFloat(r.querySelector('.d-price').value);
            if (!aName || isNaN(aPrice)) aError = true;
            addons.push({name: aName, price: aPrice});
        });
        if (aError) return alert('Please fill correctly all add-on fields.');
    }

    const itemObj = {
        id: idInput || ('i_' + generateId()),
        categoryId,
        name,
        isVeg,
    };
    if (desc) itemObj.description = desc;
    if (pricingType === 'simple') itemObj.basePrice = basePrice;
    if (variants) itemObj.variants = variants;
    if (addons) itemObj.addons = addons;

    if (idInput) {
        const idx = db.items.findIndex(i => i.id === idInput);
        db.items[idx] = itemObj;
    } else {
        db.items.push(itemObj);
    }

    saveDB();
    renderItems();
    itemModal.classList.remove('active');
}

// ---------------- Deletion ----------------
function openDeleteModal(type, id, name) {
    deleteTarget = { type, id };
    document.getElementById('delete-target-name').innerText = name;
    deleteModal.classList.add('active');
}

function executeDelete() {
    if (deleteTarget.type === 'category') {
        db.categories = db.categories.filter(c => c.id !== deleteTarget.id);
        // Cascade delete items
        db.items = db.items.filter(i => i.categoryId !== deleteTarget.id);
        renderCategories();
        renderItems();
    } else if (deleteTarget.type === 'item') {
        db.items = db.items.filter(i => i.id !== deleteTarget.id);
        renderItems();
    } else if (deleteTarget.type === 'branch') {
        db.branches = db.branches.filter(b => b.id !== deleteTarget.id);
        // Cleanup inventory
        delete db.inventory[deleteTarget.id];
        renderBranches();
        updateInvBranchFilter();
        renderInventory();
    }
    saveDB();
    deleteModal.classList.remove('active');
}

// ---------------- Settings ----------------
function renderSettings() {
    taxRateInput.value = db.taxRate;
}

// Boot
initAdmin();

// ---------------- V5 Views ----------------
function renderBranches() {
    if(!branchesTableBody) return;
    branchesTableBody.innerHTML = '';
    db.branches.forEach(b => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${b.name}</strong></td>
            <td>${b.address}</td>
            <td class="action-btns">
                <button class="icon-btn edit-branch" data-id="${b.id}"><i class="fa-solid fa-pen"></i></button>
                <button class="icon-btn delete delete-branch" data-id="${b.id}" data-name="${b.name.replace(/"/g, '&quot;')}"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        branchesTableBody.appendChild(tr);
    });

    document.querySelectorAll('.edit-branch').forEach(btn => {
        btn.addEventListener('click', () => openBranchModal(btn.dataset.id));
    });
    document.querySelectorAll('.delete-branch').forEach(btn => {
        btn.addEventListener('click', () => openDeleteModal('branch', btn.dataset.id, btn.dataset.name));
    });
}

function openBranchModal(id = null) {
    const title = document.getElementById('branch-modal-title');
    const idInput = document.getElementById('branch-id');
    const nameInput = document.getElementById('branch-name');
    const addressInput = document.getElementById('branch-address');

    if (id) {
        const b = db.branches.find(x => x.id === id);
        title.innerText = 'Edit Branch';
        idInput.value = b.id;
        nameInput.value = b.name;
        addressInput.value = b.address;
    } else {
        title.innerText = 'Add Branch';
        idInput.value = '';
        nameInput.value = '';
        addressInput.value = '';
    }
    branchModal.classList.add('active');
}

function saveBranch() {
    const idInput = document.getElementById('branch-id').value;
    const name = document.getElementById('branch-name').value.trim();
    const address = document.getElementById('branch-address').value.trim();

    if (!name || !address) return alert('Name and Address are required');

    if (idInput) {
        const b = db.branches.find(x => x.id === idInput);
        b.name = name;
        b.address = address;
    } else {
        const newId = 'b_' + generateId();
        db.branches.push({ id: newId, name, address });
        db.inventory[newId] = {}; // Init inventory map
    }

    saveDB();
    renderBranches();
    updateInvBranchFilter();
    renderInventory();
    branchModal.classList.remove('active');
}

function updateInvBranchFilter() {
    if(!invBranchFilter) return;
    invBranchFilter.innerHTML = '';
    
    if(ordersBranchFilter) {
        ordersBranchFilter.innerHTML = '<option value="all">All Branches</option>';
    }

    if(db.branches.length === 0) {
        invBranchFilter.innerHTML = '<option value="">No branches created</option>';
        return;
    }
    db.branches.forEach(b => {
        invBranchFilter.innerHTML += `<option value="${b.id}">${b.name}</option>`;
        if(ordersBranchFilter) {
            ordersBranchFilter.innerHTML += `<option value="${b.id}">${b.name}</option>`;
        }
    });
}

function renderInventory() {
    if(!inventoryTableBody) return;
    inventoryTableBody.innerHTML = '';
    const bId = invBranchFilter.value;
    if (!bId) return;

    db.items.forEach(item => {
        const cat = db.categories.find(c => c.id === item.categoryId) || {name: 'Unknown'};
        const branchInv = db.inventory[bId] || {};
        const isOut = branchInv[item.id] && branchInv[item.id].inStock === false;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${item.name}</strong></td>
            <td>${cat.name}</td>
            <td>
                <button class="btn ${isOut ? 'btn-danger' : 'btn-success'} btn-sm toggle-stock" data-item="${item.id}" style="font-size: 0.8rem;">
                    ${isOut ? '<i class="fa-solid fa-ban"></i> Out of Stock' : '<i class="fa-solid fa-check"></i> In Stock'}
                </button>
            </td>
        `;
        inventoryTableBody.appendChild(tr);
    });

    document.querySelectorAll('.toggle-stock').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const itemId = e.target.closest('.toggle-stock').dataset.item;
            toggleStock(bId, itemId);
        });
    });
}

function toggleStock(branchId, itemId) {
    if (!db.inventory[branchId]) db.inventory[branchId] = {};
    const branchInv = db.inventory[branchId];
    
    if (branchInv[itemId] && branchInv[itemId].inStock === false) {
        // Was out of stock, mark in stock
        branchInv[itemId].inStock = true;
    } else {
        // Was in stock, mark out of stock
        branchInv[itemId] = { inStock: false };
    }
    
    saveDB();
    renderInventory();
}

function renderMasterOrders() {
    if(!masterOrdersTableBody) return;
    masterOrdersTableBody.innerHTML = '';
    
    // Read Filters
    const bFilter = ordersBranchFilter ? ordersBranchFilter.value : 'all';
    
    const fromVal = ordersDateFrom ? ordersDateFrom.value : null;
    const toVal = ordersDateTo ? ordersDateTo.value : null;

    let filtered = [...db.orders];

    if (bFilter !== 'all') {
        filtered = filtered.filter(o => o.branchId === bFilter);
    }

    if (fromVal) {
        const fromDate = new Date(fromVal);
        fromDate.setHours(0, 0, 0, 0); // Start of day
        filtered = filtered.filter(o => o.timestamp >= fromDate.getTime());
    }

    if (toVal) {
        const toDate = new Date(toVal);
        toDate.setHours(23, 59, 59, 999); // End of day
        filtered = filtered.filter(o => o.timestamp <= toDate.getTime());
    }

    // Determine Analytics Activity
    let hasDateFilter = fromVal || toVal;
    let showAnalytics = (bFilter !== 'all' || hasDateFilter) && filtered.length > 0;
    
    if (showAnalytics && analyticsDashboard) {
        analyticsDashboard.style.display = 'block';

        // Filter valid orders (exclude pending/canceled for analytical revenue metrics)
        // Adjust this logic if you want 'pending' in total revenue, currently excluding 'pending'
        const validOrders = filtered.filter(o => o.status !== 'pending' && o.status !== 'canceled');

        let totalRev = 0;
        let types = { delivery: {count:0, rev:0}, takeaway: {count:0, rev:0}, dinein: {count:0, rev:0} };
        let itemCounts = {};

        validOrders.forEach(o => {
            totalRev += o.total;
            if (types[o.type]) {
                types[o.type].count++;
                types[o.type].rev += o.total;
            }

            // Aggregate items
            for (const key in o.cart) {
                const i = o.cart[key];
                if (!itemCounts[i.name]) itemCounts[i.name] = 0;
                itemCounts[i.name] += i.quantity;
            }
        });

        const totalValid = validOrders.length;
        const aov = totalValid > 0 ? (totalRev / totalValid) : 0;

        statTotalOrders.innerText = totalValid;
        statTotalRevenue.innerText = `₹${totalRev.toFixed(0)}`;
        statAov.innerText = `₹${aov.toFixed(0)}`;

        // Sales by Type UI
        let sbtHTML = '';
        const typeColors = { delivery: '#e74c3c', takeaway: '#3498db', dinein: '#1a1a1a' };
        
        ['delivery', 'takeaway', 'dinein'].forEach(t => {
            const data = types[t];
            const pct = totalValid > 0 ? (data.count / totalValid) * 100 : 0;
            sbtHTML += `
                <div style="display:flex; flex-direction:column; gap: 0.25rem;">
                    <div style="display:flex; justify-content:space-between; font-size: 0.85rem; font-weight: 600;">
                        <span style="text-transform: capitalize;">${t} (${data.count})</span>
                        <span>₹${data.rev.toFixed(0)}</span>
                    </div>
                    <div class="type-bar-wrapper">
                        <div class="type-bar-fill" style="width: ${pct}%; background: ${typeColors[t]};"></div>
                    </div>
                </div>
            `;
        });
        salesByTypeContainer.innerHTML = sbtHTML;

        // Top Items UI
        const sortedItems = Object.entries(itemCounts)
            .sort((a, b) => b[1] - a[1]) // Sort descending by quantity
            .slice(0, 5); // Take top 5

        if (sortedItems.length > 0) {
            topItemsContainer.innerHTML = sortedItems.map(([name, qty]) => `
                <div class="top-item-row">
                    <span style="font-weight: 600; color: var(--text-dark);">${name}</span>
                    <span style="background: rgba(255,51,0,0.1); color: var(--primary-red); padding: 2px 8px; border-radius: 12px; font-weight: bold; font-size: 0.85rem;">${qty} sold</span>
                </div>
            `).join('');
        } else {
            topItemsContainer.innerHTML = '<div style="color:var(--text-grey); font-size:0.9rem;">No item data available.</div>';
        }

    } else if (analyticsDashboard) {
        analyticsDashboard.style.display = 'none';
        if (filtered.length === 0 && (bFilter !== 'all' || hasDateFilter)) {
            masterOrdersTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 2rem;">No orders found for the selected branch/date.</td></tr>`;
            return;
        }
    }

    const sorted = [...filtered].sort((a,b) => b.timestamp - a.timestamp);
    const statusColors = { pending: 'var(--text-grey)', accepted: '#3498db', preparing: '#f39c12', ready: 'var(--veg-green)', completed: 'var(--text-dark)' };

    sorted.forEach(o => {
        const b = db.branches.find(x => x.id === o.branchId) || {name: 'Unknown'};
        const dateStr = new Date(o.timestamp).toLocaleString();
        const statusStyle = `color: ${statusColors[o.status] || '#000'}; font-weight: bold; text-transform: uppercase; font-size: 0.85em;`;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>#${o.id}</strong></td>
            <td>${b.name}</td>
            <td style="text-transform:uppercase; font-size:0.85em;">${o.type}</td>
            <td style="font-size:0.85em;">${dateStr}</td>
            <td>₹${o.total.toFixed(2)}</td>
            <td style="${statusStyle}">${o.status}</td>
            <td><button class="icon-btn master-view-order" data-id="${o.id}"><i class="fa-solid fa-eye"></i></button></td>
        `;
        masterOrdersTableBody.appendChild(tr);
    });

    document.querySelectorAll('.master-view-order').forEach(btn => {
        btn.addEventListener('click', () => openMasterOrderDetails(btn.dataset.id));
    });
}

window.openProductAnalytics = (itemId) => {
    const item = db.items.find(i => i.id === itemId);
    if(!item) return;

    // Read Global Filters
    const bFilter = ordersBranchFilter ? ordersBranchFilter.value : 'all';
    const fromVal = ordersDateFrom ? ordersDateFrom.value : null;
    const toVal = ordersDateTo ? ordersDateTo.value : null;

    let filteredOrders = [...db.orders];

    // Status filter: only count valid money-making orders
    filteredOrders = filteredOrders.filter(o => o.status !== 'pending' && o.status !== 'canceled');

    if (bFilter !== 'all') {
        filteredOrders = filteredOrders.filter(o => o.branchId === bFilter);
    }
    if (fromVal) {
        const fromDate = new Date(fromVal);
        fromDate.setHours(0,0,0,0);
        filteredOrders = filteredOrders.filter(o => o.timestamp >= fromDate.getTime());
    }
    if (toVal) {
        const toDate = new Date(toVal);
        toDate.setHours(23,59,59,999);
        filteredOrders = filteredOrders.filter(o => o.timestamp <= toDate.getTime());
    }

    let totalQty = 0;
    let totalRev = 0;
    let branchStats = {}; // { branchId: { name, qty, rev } }

    db.branches.forEach(b => {
        branchStats[b.id] = { name: b.name, qty: 0, rev: 0 };
    });

    filteredOrders.forEach(o => {
        for (const key in o.cart) {
            const entry = o.cart[key];
            if (entry.itemId === itemId) {
                totalQty += entry.quantity;
                const lineTotal = entry.pricePerItem * entry.quantity;
                totalRev += lineTotal;

                if (branchStats[o.branchId]) {
                    branchStats[o.branchId].qty += entry.quantity;
                    branchStats[o.branchId].rev += lineTotal;
                }
            }
        }
    });

    document.getElementById('product-analytics-title').innerText = `${item.name} Report`;

    let html = `
        <div style="margin-bottom: 1.5rem; display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="stat-card" style="padding: 1rem; border-top-width: 3px;">
                <div class="stat-label" style="font-size: 0.7rem;">Total Qty Sold</div>
                <div class="stat-value" style="font-size: 1.5rem;">${totalQty}</div>
            </div>
            <div class="stat-card" style="padding: 1rem; border-top-width: 3px;">
                <div class="stat-label" style="font-size: 0.7rem;">Total Revenue</div>
                <div class="stat-value" style="font-size: 1.5rem;">₹${totalRev.toFixed(0)}</div>
            </div>
        </div>
        
        <h4 style="margin-bottom: 0.5rem; font-family: var(--font-heading); color: var(--text-dark);">Branch Breakdown</h4>
        <div style="background: var(--bg-light); border-radius: 8px; overflow: hidden;">
            <table class="data-table" style="margin-bottom: 0; font-size: 0.9rem;">
                <tbody style="background: transparent;">
    `;

    Object.values(branchStats).forEach(b => {
        if (b.qty > 0) {
            html += `
                <tr>
                    <td style="padding: 0.5rem 1rem;"><strong>${b.name}</strong></td>
                    <td style="padding: 0.5rem 1rem;">${b.qty} sold</td>
                    <td style="padding: 0.5rem 1rem; text-align: right;">₹${b.rev.toFixed(0)}</td>
                </tr>
            `;
        }
    });

    if (totalQty === 0) {
        html += `<tr><td colspan="3" style="text-align: center; padding: 1.5rem; color: var(--text-grey);">No sales recorded for this period.</td></tr>`;
    }

    html += `
                </tbody>
            </table>
        </div>
        <p style="margin-top: 1rem; font-size: 0.75rem; color: var(--text-grey); font-style: italic;">
            * Statistics based on current global filters (Branch: ${bFilter === 'all' ? 'All' : db.branches.find(x => x.id === bFilter)?.name}, 
            Period: ${fromVal || 'Start'} to ${toVal || 'Today'})
        </p>
    `;

    productAnalyticsContent.innerHTML = html;
    productAnalyticsModal.classList.add('active');
}

function getFilteredOrdersForExport() {
    const bFilter = ordersBranchFilter ? ordersBranchFilter.value : 'all';
    const fromVal = ordersDateFrom ? ordersDateFrom.value : null;
    const toVal = ordersDateTo ? ordersDateTo.value : null;

    let filtered = [...db.orders];
    if (bFilter !== 'all') filtered = filtered.filter(o => o.branchId === bFilter);
    if (fromVal) {
        const fromDate = new Date(fromVal);
        fromDate.setHours(0, 0, 0, 0);
        filtered = filtered.filter(o => o.timestamp >= fromDate.getTime());
    }
    if (toVal) {
        const toDate = new Date(toVal);
        toDate.setHours(23, 59, 59, 999);
        filtered = filtered.filter(o => o.timestamp <= toDate.getTime());
    }
    return filtered.sort((a,b) => b.timestamp - a.timestamp);
}

function exportOrders(format) {
    const orders = getFilteredOrdersForExport();
    if (orders.length === 0) return alert("No orders to export for the given filters.");

    const data = orders.map(o => {
        const b = db.branches.find(x => x.id === o.branchId) || {name: 'Unknown'};
        return [
            "#" + o.id,
            b.name,
            new Date(o.timestamp).toLocaleString(),
            o.type.toUpperCase(),
            o.paymentMethod || 'Cash',
            o.total.toFixed(2),
            o.status.toUpperCase()
        ];
    });

    const headers = ["Order ID", "Branch", "Date/Time", "Type", "Payment", "Total", "Status"];

    if (format === 'xls') {
        if (typeof XLSX === 'undefined') return alert('XLSX library not loaded yet');
        const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Orders");
        XLSX.writeFile(wb, "HalfFried_Orders_Export.xlsx");
    } else if (format === 'pdf') {
        if (typeof window.jspdf === 'undefined') return alert('jsPDF library not loaded yet');
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('landscape');
        
        doc.setFontSize(18);
        doc.text("Half Fried - Orders Export", 14, 22);
        
        doc.setFontSize(11);
        doc.setTextColor(100);
        let subtitle = `Total Orders: ${orders.length} | Export Date: ${new Date().toLocaleDateString()}`;
        doc.text(subtitle, 14, 30);

        doc.autoTable({
            startY: 36,
            head: [headers],
            body: data,
            theme: 'striped',
            headStyles: { fillColor: [255, 51, 0] }
        });

        doc.save("HalfFried_Orders_Export.pdf");
    }
}

function openMasterOrderDetails(orderId) {
    const o = db.orders.find(x => x.id === orderId);
    if(!o) return;

    let html = `
        <div style="display:flex; justify-content:space-between; margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-light);">
            <div>
                <strong>Branch:</strong> <span style="color:var(--primary-red); font-weight:bold;">${db.branches.find(x => x.id === o.branchId)?.name || 'Unknown'}</span><br>
                <strong>Type:</strong> <span style="text-transform: uppercase;">${o.type}</span><br>
                <strong>Status:</strong> <span style="font-weight:bold; text-transform: uppercase;">${o.status}</span><br>
                <strong>Time:</strong> ${new Date(o.timestamp).toLocaleString()}<br>
            </div>
        </div>
    `;

    if (o.type === 'delivery') {
        html += `
            <div style="margin-bottom: 1rem; padding: 1rem; background: var(--bg-light); border-radius: var(--radius-sm);">
                <strong>Delivery Address:</strong><br>${o.customerAddress}
            </div>
        `;
    }

    html += `<div style="font-weight:bold; margin-bottom: 0.5rem;">Items:</div><ul style="list-style:none; padding:0; margin-bottom: 1rem;">`;
    
    for (const key in o.cart) {
        const item = o.cart[key];
        let addons = item.addons.length ? `<div style="font-size:0.8em; color:var(--text-grey); padding-left: 20px;">${item.addons.map(a=>`+ ${a.name}`).join('<br>')}</div>` : '';
        let variant = item.variantName ? ` (${item.variantName})` : '';
        html += `
            <li style="margin-bottom: 0.5rem; border-bottom: 1px dashed #ccc; padding-bottom: 0.5rem;">
                <div style="display:flex; justify-content:space-between;">
                    <span><strong>${item.quantity}x</strong> ${item.name}${variant}</span>
                    <span>₹${item.pricePerItem * item.quantity}</span>
                </div>
                ${addons}
            </li>
        `;
    }
    
    html += `</ul>
        <div style="display:flex; justify-content:space-between; font-weight:800; font-size: 1.1rem;">
            <span>Total:</span>
            <span>₹${o.total.toFixed(2)}</span>
        </div>
    `;

    masterOrderContent.innerHTML = html;
    masterOrderModal.classList.add('active');
}
