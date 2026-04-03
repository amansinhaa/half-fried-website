import { defaultData } from './data.js';

let db = { taxRate: 5, categories: [], items: [] };
let cart = {};
let currentBranchId = null;
let currentCustomizationItem = null;
let currentCategory = 'all';

function initDB() {
    const stored = localStorage.getItem('halffried_db');
    if (stored) {
        db = JSON.parse(stored);
        let needsSave = false;
        if (!db.branches) { db.branches = [...defaultData.branches]; needsSave = true; }
        if (!db.inventory) { db.inventory = {...defaultData.inventory}; needsSave = true; }
        if (!db.orders) { db.orders = [...defaultData.orders]; needsSave = true; }
        
        // Always sync the latest catalog from data.js
        db.categories = [...defaultData.categories];
        db.items = [...defaultData.items];
        localStorage.setItem('halffried_db', JSON.stringify(db));
    } else {
        db = JSON.parse(JSON.stringify(defaultData));
        localStorage.setItem('halffried_db', JSON.stringify(db));
    }
    return db;
}

// ----------------- NAVIGATION & APP STATE -----------------
window.navigate = (screenId) => {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(scr => scr.classList.remove('active'));
    // Show target screen
    const target = document.getElementById(screenId);
    if(target) target.classList.add('active');

    // Toggle bottom navigation bar visibility
    const bottomNav = document.getElementById('bottom-nav');
    if (bottomNav) {
        if (screenId === 'screen-cart' || screenId === 'screen-outlet') {
            bottomNav.style.display = 'none';
        } else {
            bottomNav.style.display = 'flex';
        }
    }

    // Update bottom nav active state if applicable
    document.querySelectorAll('.nav-item').forEach(item => {
        if(item.dataset.target === screenId) {
            item.classList.add('active');
            item.classList.remove('text-text-light');
        } else {
            item.classList.remove('active');
            item.classList.add('text-text-light');
        }
    });

    window.scrollTo({ top: 0 });
    updateCartUI(); // Refresh global cart bar visibility
};

window.selectOrderType = (type) => {
    document.querySelectorAll('.order-type-btn').forEach(btn => btn.classList.remove('active'));
    event.currentTarget.classList.add('active');
};

function getEmoji(item) {
    if (!item) return '🥟';
    let lowerName = item.name.toLowerCase();
    if(lowerName.includes('momo')) return '🥟';
    else if(lowerName.includes('roll') || lowerName.includes('quesadilla')) return '🌯';
    else if(lowerName.includes('pasta')) return '🍝';
    else if(lowerName.includes('fries') || lowerName.includes('potato')) return '🍟';
    else if(lowerName.includes('rice')) return '🍚';
    else if(lowerName.includes('noodle')) return '🍜';
    else if(item.categoryId === 'chinese') return '🥡';
    else if(item.isVeg) return '🥗';
    else return '🍗';
}

function init() {
    db = initDB();
    cart = {};
    // Expose to desktop JS
    window.__hfDB = db;
    window.__hfCart = cart;
    const savedBranch = localStorage.getItem('halffried_customer_branch');
    if (savedBranch) {
        currentBranchId = savedBranch;
        updateBranchHeaders();
        navigate('screen-home');
    }

    renderOutletList();
    renderHomeSignatureList();
    renderHomeNewList();
    renderMenuCategories();
    renderMenuList();
    updateCartUI();
}

function renderHomeNewList() {
    const list = document.getElementById('home-new-list');
    if (!list) return;

    // Grab first 5 new items
    const items = db.items.filter(i => i.categoryId === 'new').slice(0, 5);
    
    list.innerHTML = items.map(item => {
        let price = item.basePrice || (item.variants ? item.variants[0].price : 0);
        return `
        <div class="min-w-[140px] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col relative shrink-0">
            <div class="absolute top-2 right-2 bg-success text-white text-[8px] font-bold px-2 py-0.5 rounded shadow-sm z-10">
                NEW
            </div>
            <div class="h-24 bg-surface-light flex items-center justify-center text-4xl overflow-hidden relative">
                ${getEmoji(item)}
            </div>
            <div class="p-3 flex flex-col justify-between flex-grow">
                <h4 class="font-bold text-text-main text-xs line-clamp-2 h-8 leading-tight">${item.name}</h4>
                <div class="mt-2">
                    <span class="font-bold text-primary text-sm block mb-2">₹${price}</span>
                    <div class="action-wrapper w-full" data-itemid="${item.id}" data-context="home"></div>
                </div>
            </div>
        </div>
        `;
    }).join('');
}

function selectBranch(id) {
    currentBranchId = id;
    localStorage.setItem('halffried_customer_branch', id);
    updateBranchHeaders();
    navigate('screen-home');
}
window.selectBranch = selectBranch;

function updateBranchHeaders() {
    if(currentBranchId) {
        const branch = db.branches.find(b => b.id === currentBranchId);
        if(branch) {
            document.getElementById('home-branch-name').innerText = branch.name;
            document.getElementById('acc-location').innerText = branch.name;
            document.getElementById('trk-location').innerText = branch.name;
        }
    }
}

// ----------------- RENDERING -----------------
function renderOutletList() {
    const outletList = document.getElementById('outlet-list');
    if (!outletList) return;
    
    outletList.innerHTML = db.branches.map((b, idx) => {
        let isOpen = idx === 0; // Fake open state
        return `
        <div class="bg-white rounded-2xl p-4 shadow-sm relative overflow-hidden cursor-pointer active:scale-95 transition-transform" onclick="selectBranch('${b.id}')">
            ${idx === 0 ? '<div class="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>' : ''}
            <div class="flex justify-between items-start">
                <div>
                    <h4 class="font-bold text-text-brown text-sm">${b.name}</h4>
                    <p class="text-xs text-text-light mt-1 w-48 truncate">${b.address}</p>
                </div>
                ${isOpen 
                  ? '<span class="bg-green-100 text-success text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wide">Open</span>'
                  : '<span class="bg-gray-100 text-text-light text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wide">Closed</span>'}
            </div>
            <div class="flex gap-4 mt-3">
                <div class="flex items-center gap-1 text-[10px] text-text-light font-bold">
                    <span class="material-symbols-outlined text-[12px]">my_location</span>
                    2.5 km
                </div>
                <div class="flex items-center gap-1 text-[10px] text-text-light font-bold">
                    <span class="material-symbols-outlined text-[12px]">schedule</span>
                    10:00 AM - 11:00 PM
                </div>
            </div>
        </div>
        `;
    }).join('');
}

function renderHomeSignatureList() {
    const list = document.getElementById('home-signature-list');
    if (!list) return;

    // Grab first 5 items as signature
    const items = db.items.slice(0, 5);
    
    list.innerHTML = items.map(item => {
        let price = item.basePrice || (item.variants ? item.variants[0].price : 0);
        return `
        <div class="min-w-[140px] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col relative shrink-0">
            <div class="absolute top-2 right-2 bg-secondary text-white text-[8px] font-bold px-2 py-0.5 rounded shadow-sm z-10">
                CHEF'S PICK
            </div>
            <div class="h-24 bg-surface-light flex items-center justify-center text-4xl overflow-hidden relative">
                ${getEmoji(item)}
            </div>
            <div class="p-3 flex flex-col justify-between flex-grow">
                <h4 class="font-bold text-text-main text-xs line-clamp-2 h-8 leading-tight">${item.name}</h4>
                <div class="mt-2">
                    <span class="font-bold text-primary text-sm block mb-2">₹${price}</span>
                    <div class="action-wrapper w-full" data-itemid="${item.id}" data-context="home"></div>
                </div>
            </div>
        </div>
        `;
    }).join('');
}

function getCategoryEmoji(catId) {
    const map = {
        'combos': '🍱',
        'momo': '🥟',
        'rolls': '🌯',
        'pasta': '🍝',
        'fries': '🍟',
        'rice': '🍚',
        'noodles': '🍜',
        'chinese': '🥡',
        'beverages': '🥤',
        'new': '✨'
    };
    return map[catId] || '🍲';
}

function renderMenuCategories() {
    const catPills = document.getElementById('menu-categories-pills');
    if (!catPills) return;

    let html = `
        <div class="px-3 py-2 bg-white text-primary border border-gray-100 rounded-xl shadow-sm flex items-center justify-center cursor-pointer active:scale-95 shrink-0" onclick="openCategoriesModal()">
            <span class="material-symbols-outlined text-[18px]">grid_view</span>
        </div>
        <div class="w-[1px] h-6 bg-gray-200 self-center mx-1 shrink-0"></div>
        <button class="px-4 py-2 ${currentCategory === 'all' ? 'bg-primary text-white border-primary' : 'bg-white text-text-brown border-gray-100'} border rounded-full text-xs font-bold whitespace-nowrap shadow-sm shrink-0" onclick="selectCategory('all')">
            All Items
        </button>
    `;

    html += db.categories.map((c) => `
        <button class="px-4 py-2 ${currentCategory === c.id ? 'bg-primary text-white border-primary' : 'bg-white text-text-brown border-gray-100'} border rounded-full text-xs font-bold whitespace-nowrap shadow-sm shrink-0" onclick="selectCategory('${c.id}')">
            ${c.name}
        </button>
    `).join('');

    catPills.innerHTML = html;
}

function renderMenuList() {
    const menuList = document.getElementById('menu-list');
    if (!menuList) return;

    menuList.innerHTML = db.items.map((item, idx) => {
        let price = item.basePrice || (item.variants ? item.variants[0].price : 0);
        let vegDot = item.isVeg ? 'bg-success' : 'bg-primary';
        
        return `
        <div class="flex gap-4 menu-item-row" data-name="${item.name.toLowerCase()}" data-category="${item.categoryId}">
            <div class="w-20 h-20 bg-surface-light rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 relative overflow-hidden">
                ${getEmoji(item)}
                ${idx % 4 === 0 ? '<div class="absolute bottom-0 bg-primary w-full text-center text-[8px] text-white font-bold py-0.5 uppercase tracking-widest leading-none pt-1">Chefs Pick</div>' : ''}
            </div>
            <div class="flex-grow flex flex-col justify-between py-0.5">
                <div>
                    <h4 class="font-bold text-text-main text-sm leading-tight flex items-start gap-1">
                        ${item.name}
                        <div class="w-2 h-2 rounded-full ${vegDot} mt-1 flex-shrink-0"></div>
                    </h4>
                    <p class="text-[10px] text-text-light line-clamp-1 mt-0.5">${item.description || 'Tasty classic'}</p>
                </div>
                <div class="flex items-center justify-between mt-1">
                    <span class="font-bold text-primary">₹${price}</span>
                    <div id="action-wrapper-${item.id}" class="action-wrapper" data-itemid="${item.id}">
                        <!-- ADD BUTTON INJECTED VIA updateItemActionUIGlobal -->
                    </div>
                </div>
            </div>
        </div>
        <hr class="border-gray-100 mt-4 mb-4 menu-item-row">
        `;
    }).join('');

    updateAllActionWrappers();
}

function updateAllActionWrappers() {
    document.querySelectorAll('.action-wrapper').forEach(wrapper => {
        const itemId = wrapper.dataset.itemid;
        if(itemId) updateItemActionUI(itemId, wrapper);
    });
}


// ----------------- CART & CUSTOMIZATION LOGIC -----------------
window.handleAddItemClick = (itemId) => {
    const item = db.items.find(i => i.id === itemId);
    if (!item) return;

    if (item.variants || (item.addons && item.addons.length > 0)) {
        openCustomization(item);
    } else {
        addSimpleToCart(itemId);
    }
};

window.addSimpleToCart = (itemId) => {
    const item = db.items.find(i => i.id === itemId);
    if (!item) return;

    let price = item.basePrice || (item.variants ? item.variants[0].price : 0);
    const cartKey = `${itemId}_0_`;
    
    if (!cart[cartKey]) {
        cart[cartKey] = {
            itemId: item.id,
            name: item.name,
            pricePerItem: price,
            quantity: 1
        };
    } else {
        cart[cartKey].quantity += 1;
    }

    updateAllActionWrappers();
    updateCartUI();
};

window.removeFromCartKey = (key) => {
    if (cart[key] && cart[key].quantity > 0) {
        cart[key].quantity -= 1;
        const itemId = cart[key].itemId;
        if (cart[key].quantity === 0) {
            delete cart[key];
        }
        updateAllActionWrappers();
        updateCartUI();
    }
};

window.addToCartKey = (key) => {
    if (cart[key]) {
        cart[key].quantity += 1;
        updateAllActionWrappers();
        updateCartUI();
    }
};

function updateItemActionUI(itemId, specificWrapper = null) {
    let totalQty = 0;
    let primaryCartKey = null;

    for (const key in cart) {
        if (cart[key].itemId === itemId) {
            totalQty += cart[key].quantity;
            primaryCartKey = key;
        }
    }

    // if no specific wrapper is passed, find the one by ID (works for single instances)
    const wrapper = specificWrapper || document.getElementById(`action-wrapper-${itemId}`);
    if (!wrapper) return;
    
    const context = wrapper.dataset.context || 'menu';

    if (totalQty === 0) {
        if (context === 'home') {
            wrapper.innerHTML = `
                <button class="w-full bg-surface text-primary py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 active:scale-95" onclick="handleAddItemClick('${itemId}')">
                    <span class="material-symbols-outlined text-[14px]">add</span> Add
                </button>
            `;
        } else {
            wrapper.innerHTML = `
                <button class="bg-secondary text-text-main font-bold text-xs px-4 py-1.5 rounded-xl shadow-sm active:scale-95" onclick="handleAddItemClick('${itemId}')">
                    Add
                </button>
            `;
        }
    } else {
        if (context === 'home') {
            wrapper.innerHTML = `
                <div class="flex items-center justify-between w-full bg-surface rounded-lg px-2 py-1.5">
                    <span class="material-symbols-outlined text-[16px] text-primary cursor-pointer active:scale-90" onclick="removeFromCartKey('${primaryCartKey}')">remove</span>
                    <span class="text-xs font-bold text-center">${totalQty}</span>
                    <span class="material-symbols-outlined text-[16px] text-primary cursor-pointer active:scale-90" onclick="addToCartKey('${primaryCartKey}')">add</span>
                </div>
            `;
        } else {
            wrapper.innerHTML = `
                <div class="flex items-center gap-3 bg-surface rounded-xl px-2 py-1">
                    <span class="material-symbols-outlined text-[16px] text-primary cursor-pointer active:scale-90" onclick="removeFromCartKey('${primaryCartKey}')">remove</span>
                    <span class="text-xs font-bold w-3 text-center">${totalQty}</span>
                    <span class="material-symbols-outlined text-[16px] text-primary cursor-pointer active:scale-90" onclick="addToCartKey('${primaryCartKey}')">add</span>
                </div>
            `;
        }
    }
}

function updateCartUI() {
    window.__hfCart = cart; // keep desktop in sync
    let totalQty = 0;
    let subtotal = 0;

    const cartList = document.getElementById('checkout-cart-items');
    let cartHTML = '';

    for (const key in cart) {
        const item = cart[key];
        totalQty += item.quantity;
        const lineTotal = item.pricePerItem * item.quantity;
        subtotal += lineTotal;

        const baseItem = db.items.find(i => i.id === item.itemId);

        cartHTML += `
        <div class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex gap-3">
            <div class="w-16 h-16 bg-surface-light rounded-xl flex items-center justify-center text-3xl shrink-0">
                ${getEmoji(baseItem)}
            </div>
            <div class="flex-grow flex flex-col justify-between">
                <div class="flex justify-between items-start">
                    <h4 class="font-bold text-sm text-text-main leading-tight">${item.name}</h4>
                    <span class="font-bold text-primary text-sm shrink-0 ml-2">₹${item.pricePerItem}</span>
                </div>
                <!-- Inline quantity control -->
                <div class="flex items-center justify-between mt-2">
                    <div class="flex items-center gap-3 bg-surface-light rounded-full px-2 py-1">
                        <span class="material-symbols-outlined text-[16px] text-primary cursor-pointer active:scale-90" onclick="removeFromCartKey('${key}')">remove</span>
                        <span class="text-xs font-bold w-4 text-center">${item.quantity}</span>
                        <span class="material-symbols-outlined text-[16px] text-primary cursor-pointer active:scale-90" onclick="addToCartKey('${key}')">add</span>
                    </div>
                    <span class="material-symbols-outlined text-text-light text-lg cursor-pointer" onclick="removeFromCartKey('${key}')">delete</span>
                </div>
            </div>
        </div>
        `;
    }

    if (cartList) {
        if(totalQty === 0) cartList.innerHTML = `<p class="text-center text-xs text-text-light py-4">Your cart is feeling a bit empty.</p>`;
        else cartList.innerHTML = cartHTML;
    }

    // Update global sticky cart bar
    const globalSticky = document.getElementById('global-cart-bar');
    if (globalSticky) {
        const activeScreen = document.querySelector('.screen.active');
        const isActiveScreenAllowed = activeScreen && (activeScreen.id !== 'screen-cart' && activeScreen.id !== 'screen-outlet');
        
        if (totalQty > 0 && isActiveScreenAllowed) {
            globalSticky.classList.remove('translate-y-40', 'opacity-0', 'pointer-events-none');
            const cartCountElement = document.getElementById('global-cart-count');
            if(cartCountElement) cartCountElement.innerText = totalQty;
            const cartTotalElement = document.getElementById('global-cart-total');
            if(cartTotalElement) cartTotalElement.innerText = `₹${subtotal}`;
        } else {
            globalSticky.classList.add('translate-y-40', 'opacity-0', 'pointer-events-none');
        }
    }

    // Update Checkout totals
    const taxAmount = (subtotal * db.taxRate) / 100;
    const grandTotal = subtotal + taxAmount;

    if(document.getElementById('chk-subtotal')) document.getElementById('chk-subtotal').innerText = `₹${subtotal.toFixed(2)}`;
    if(document.getElementById('chk-taxes')) document.getElementById('chk-taxes').innerText = `₹${taxAmount.toFixed(2)}`;
    if(document.getElementById('chk-total')) document.getElementById('chk-total').innerText = `₹${grandTotal.toFixed(2)}`;
    if(document.getElementById('bottom-chk-total')) document.getElementById('bottom-chk-total').innerText = `₹${grandTotal.toFixed(2)}`;
}

window.placeOrder = () => {
    if(Object.keys(cart).length === 0) {
        alert("Cart is empty");
        return;
    }
    cart = {};
    updateCartUI();
    // Simulate order placed
    navigate('screen-tracking');
};

// ----------------- SEARCH & CATEGORIES LOGIC -----------------
// --- Filter State ---
let vegFilter = 'all'; // 'all' | 'veg' | 'nonveg'
let sortOrder = 'newest'; // 'newest' | 'popular' | 'priceasc'
let pendingVegFilter = 'all';
let pendingSortOrder = 'newest';

window.toggleVegFilter = () => {
    vegFilter = vegFilter === 'veg' ? 'all' : 'veg';
    const toggle = document.getElementById('veg-toggle');
    const knob = document.getElementById('veg-toggle-knob');
    const label = document.getElementById('veg-toggle-label');
    if (vegFilter === 'veg') {
        toggle.classList.add('bg-success');
        toggle.classList.remove('bg-gray-300');
        knob.style.transform = 'translateX(20px)';
        label.classList.remove('text-text-light');
        label.classList.add('text-success');
    } else {
        toggle.classList.remove('bg-success');
        toggle.classList.add('bg-gray-300');
        knob.style.transform = 'translateX(0)';
        label.classList.add('text-text-light');
        label.classList.remove('text-success');
    }
    applyMenuFilters();
};

window.setSortOrder = (order) => {
    sortOrder = order;
    const newestBtn = document.getElementById('sort-newest-btn');
    const popularBtn = document.getElementById('sort-popular-btn');
    if (order === 'newest') {
        newestBtn.className = 'bg-primary text-white px-3 py-1 rounded text-xs font-bold shadow-sm active:scale-95 transition-transform';
        popularBtn.className = 'bg-surface px-3 py-1 rounded text-text-brown text-xs font-bold whitespace-nowrap active:scale-95 transition-transform';
    } else {
        newestBtn.className = 'bg-surface px-3 py-1 rounded text-text-brown text-xs font-bold whitespace-nowrap active:scale-95 transition-transform';
        popularBtn.className = 'bg-primary text-white px-3 py-1 rounded text-xs font-bold shadow-sm active:scale-95 transition-transform';
    }
    applyMenuFilters();
};

window.openFilterPanel = () => {
    pendingVegFilter = vegFilter;
    pendingSortOrder = sortOrder;
    // Sync panel UI to current state
    ['veg', 'nonveg'].forEach(t => {
        const el = document.getElementById(`fpanel-${t}`);
        if (!el) return;
        if ((t === 'veg' && vegFilter === 'veg') || (t === 'nonveg' && vegFilter === 'nonveg')) {
            el.classList.add('border-primary', 'bg-red-50');
            el.classList.remove('border-gray-100');
        } else {
            el.classList.remove('border-primary', 'bg-red-50');
            el.classList.add('border-gray-100');
        }
    });
    setFPanelSort(sortOrder, false);
    document.getElementById('filter-panel').classList.remove('hidden');
};

window.closeFilterPanel = () => {
    document.getElementById('filter-panel').classList.add('hidden');
};

window.setFoodTypeFilter = (type) => {
    pendingVegFilter = pendingVegFilter === type ? 'all' : type;
    ['veg', 'nonveg'].forEach(t => {
        const el = document.getElementById(`fpanel-${t}`);
        if (!el) return;
        if (pendingVegFilter === t) {
            el.classList.add('border-primary', 'bg-red-50');
            el.classList.remove('border-gray-100');
        } else {
            el.classList.remove('border-primary', 'bg-red-50');
            el.classList.add('border-gray-100');
        }
    });
};

window.setFPanelSort = (order, pending = true) => {
    if (pending) pendingSortOrder = order;
    ['newest', 'popular', 'priceasc'].forEach(s => {
        const el = document.getElementById(`fpanel-${s}`);
        if (!el) return;
        if (s === order) {
            el.className = 'border-2 border-primary bg-red-50 rounded-2xl p-3 flex flex-col items-center gap-1 cursor-pointer transition-all text-center';
            el.querySelectorAll('span').forEach(sp => { sp.classList.remove('text-text-light'); sp.classList.add('text-primary'); });
        } else {
            el.className = 'border border-gray-100 rounded-2xl p-3 flex flex-col items-center gap-1 cursor-pointer transition-all text-center';
            el.querySelectorAll('span').forEach(sp => { sp.classList.remove('text-primary'); sp.classList.add('text-text-light'); });
        }
    });
};

window.applyFilters = () => {
    vegFilter = pendingVegFilter;
    sortOrder = pendingSortOrder;
    // Sync quick-buttons
    setSortOrder(sortOrder);
    // Sync veg toggle
    const toggle = document.getElementById('veg-toggle');
    const knob = document.getElementById('veg-toggle-knob');
    const label = document.getElementById('veg-toggle-label');
    if (vegFilter === 'veg') {
        toggle?.classList.add('bg-success'); toggle?.classList.remove('bg-gray-300');
        if (knob) knob.style.transform = 'translateX(20px)';
        label?.classList.add('text-success'); label?.classList.remove('text-text-light');
    } else {
        toggle?.classList.remove('bg-success'); toggle?.classList.add('bg-gray-300');
        if (knob) knob.style.transform = 'translateX(0)';
        label?.classList.remove('text-success'); label?.classList.add('text-text-light');
    }
    // Show/hide active dot on filter button
    const dot = document.getElementById('filter-active-dot');
    if (dot) {
        if (vegFilter !== 'all' || sortOrder !== 'newest') dot.classList.remove('hidden');
        else dot.classList.add('hidden');
    }
    closeFilterPanel();
    applyMenuFilters();
};

window.resetFilters = () => {
    pendingVegFilter = 'all';
    pendingSortOrder = 'newest';
    setFoodTypeFilter('all');
    setFPanelSort('newest');
};

function applyMenuFilters() {
    // Get currently visible items based on category
    const allItems = db.items.filter(item => {
        if (currentCategory !== 'all' && item.categoryId !== currentCategory) return false;
        if (vegFilter === 'veg' && !item.isVeg) return false;
        if (vegFilter === 'nonveg' && item.isVeg) return false;
        return true;
    });

    // Sort
    const sorted = [...allItems].sort((a, b) => {
        const priceA = a.basePrice || (a.variants ? a.variants[0].price : 0);
        const priceB = b.basePrice || (b.variants ? b.variants[0].price : 0);
        if (sortOrder === 'priceasc') return priceA - priceB;
        if (sortOrder === 'popular') return (b.popularity || 0) - (a.popularity || 0);
        return 0; // newest = default order
    });

    const visibleIds = new Set(sorted.map(i => i.id));
    document.querySelectorAll('.menu-item-row').forEach(row => {
        if (row.tagName === 'HR') return;
        const itemId = row.querySelector('.action-wrapper')?.dataset.itemid;
        if (itemId && visibleIds.has(itemId)) {
            row.style.display = 'flex';
            if (row.nextElementSibling?.tagName === 'HR') row.nextElementSibling.style.display = 'block';
        } else {
            row.style.display = 'none';
            if (row.nextElementSibling?.tagName === 'HR') row.nextElementSibling.style.display = 'none';
        }
    });
}

window.searchMenu = (query) => {
    query = query.toLowerCase();
    document.querySelectorAll('.menu-item-row').forEach(row => {
        if(row.tagName === 'HR') return;
        const name = row.dataset.name || '';
        const show = name.includes(query);
        row.style.display = show ? 'flex' : 'none';
        if (row.nextElementSibling?.tagName === 'HR') row.nextElementSibling.style.display = show ? 'block' : 'none';
    });
};

window.openCategoriesModal = () => {
    const modal = document.getElementById('categories-modal');
    modal.classList.remove('hidden');
    const grid = document.getElementById('categories-modal-grid');
    grid.innerHTML = `
        <div class="bg-white border border-gray-100 shadow-sm rounded-3xl p-4 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform" onclick="selectCategory('all')">
            <div class="text-4xl mb-2">🍽️</div>
            <h3 class="font-bold text-sm text-text-main text-center">All Items</h3>
        </div>
    ` + db.categories.map(c => `
        <div class="bg-white border border-gray-100 shadow-sm rounded-3xl p-4 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform" onclick="selectCategory('${c.id}')">
            <div class="text-4xl mb-2">${getCategoryEmoji(c.id)}</div>
            <h3 class="font-bold text-sm text-text-main text-center">${c.name}</h3>
        </div>
    `).join('');
};

window.closeCategoriesModal = () => {
    document.getElementById('categories-modal').classList.add('hidden');
};

window.selectCategory = (catId) => {
    currentCategory = catId;
    renderMenuCategories();
    closeCategoriesModal();
    const rows = document.querySelectorAll('.menu-item-row');
    rows.forEach(row => {
        if(row.tagName === 'HR') return;
        if(catId === 'all' || row.dataset.category === catId) {
            row.style.display = 'flex';
            if(row.nextElementSibling && row.nextElementSibling.tagName === 'HR') row.nextElementSibling.style.display = 'block';
        } else {
            row.style.display = 'none';
            if(row.nextElementSibling && row.nextElementSibling.tagName === 'HR') row.nextElementSibling.style.display = 'none';
        }
    });
};

// ----------------- CUSTOMIZATION MODAL -----------------
let modalItem = null;
let modalQty = 1;

window.openCustomization = (item) => {
    modalItem = item;
    modalQty = 1;

    document.getElementById('modal-item-name').innerText = item.name;
    document.getElementById('modal-item-desc').innerText = item.description || '';
    document.getElementById('modal-qty').innerText = modalQty;

    const vSec = document.getElementById('modal-variants-section');
    const vList = document.getElementById('modal-variants-list');
    if (item.variants && item.variants.length > 0) {
        vSec.classList.remove('hidden');
        vList.innerHTML = item.variants.map((v, idx) => `
            <label class="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100 cursor-pointer">
                <div class="flex items-center gap-3">
                    <input type="radio" name="modal_variant" value="${idx}" ${idx===0 ? 'checked' : ''} class="text-primary focus:ring-primary w-4 h-4 cursor-pointer" onchange="updateModalPrice()">
                    <span class="text-sm font-bold text-text-main">${v.name}</span>
                </div>
                <span class="text-xs font-bold text-primary">₹${v.price}</span>
            </label>
        `).join('');
    } else {
        vSec.classList.add('hidden');
        vList.innerHTML = '';
    }

    const aSec = document.getElementById('modal-addons-section');
    const aList = document.getElementById('modal-addons-list');
    if (item.addons && item.addons.length > 0) {
        aSec.classList.remove('hidden');
        aList.innerHTML = item.addons.map((a, idx) => `
            <label class="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100 cursor-pointer">
                <div class="flex items-center gap-3">
                    <input type="checkbox" name="modal_addon" value="${idx}" class="text-primary focus:ring-primary w-4 h-4 cursor-pointer rounded-sm" onchange="updateModalPrice()">
                    <span class="text-sm font-bold text-text-main">${a.name}</span>
                </div>
                <span class="text-xs font-bold text-text-light">+₹${a.price}</span>
            </label>
        `).join('');
    } else {
        aSec.classList.add('hidden');
        aList.innerHTML = '';
    }

    updateModalPrice();
    document.getElementById('customization-modal').classList.remove('hidden');
};

window.closeCustomization = () => {
    document.getElementById('customization-modal').classList.add('hidden');
    modalItem = null;
};

window.updateModalQty = (delta) => {
    if (modalQty + delta > 0) {
        modalQty += delta;
        document.getElementById('modal-qty').innerText = modalQty;
        updateModalPrice();
    }
};

window.updateModalPrice = () => {
    if (!modalItem) return;
    
    let basePrice = modalItem.basePrice || 0;
    
    if (modalItem.variants && modalItem.variants.length > 0) {
        const checkedVariant = document.querySelector('input[name="modal_variant"]:checked');
        if (checkedVariant) {
            basePrice = modalItem.variants[parseInt(checkedVariant.value)].price;
        }
    }

    let addonsPrice = 0;
    if (modalItem.addons && modalItem.addons.length > 0) {
        document.querySelectorAll('input[name="modal_addon"]:checked').forEach(cb => {
            addonsPrice += modalItem.addons[parseInt(cb.value)].price;
        });
    }

    const total = (basePrice + addonsPrice) * modalQty;
    document.getElementById('modal-total-price').innerText = `₹${total}`;
    document.getElementById('modal-item-price').innerText = `₹${basePrice + addonsPrice}`;
};

window.confirmCustomization = () => {
    if (!modalItem) return;

    let basePrice = modalItem.basePrice || 0;
    let selectedVariantName = '';
    
    if (modalItem.variants && modalItem.variants.length > 0) {
        const checkedVariant = document.querySelector('input[name="modal_variant"]:checked');
        if (checkedVariant) {
            const vIndex = parseInt(checkedVariant.value);
            basePrice = modalItem.variants[vIndex].price;
            selectedVariantName = modalItem.variants[vIndex].name;
        }
    }

    let addonsPrice = 0;
    let selectedAddonsIds = [];
    if (modalItem.addons && modalItem.addons.length > 0) {
        document.querySelectorAll('input[name="modal_addon"]:checked').forEach(cb => {
            const aIndex = parseInt(cb.value);
            addonsPrice += modalItem.addons[aIndex].price;
            selectedAddonsIds.push(aIndex);
        });
    }

    const finalPrice = basePrice + addonsPrice;
    
    const addonKey = selectedAddonsIds.sort().join('-');
    const vKey = selectedVariantName ? selectedVariantName : '0';
    const cartKey = `${modalItem.id}_${vKey}_${addonKey}`;
    
    let displayName = modalItem.name;
    if (selectedVariantName) {
        displayName += ` (${selectedVariantName})`;
    }

    if (!cart[cartKey]) {
        cart[cartKey] = {
            itemId: modalItem.id,
            name: displayName,
            pricePerItem: finalPrice,
            quantity: modalQty,
            addonsIds: selectedAddonsIds
        };
    } else {
        cart[cartKey].quantity += modalQty;
    }

    closeCustomization();
    updateAllActionWrappers();
    updateCartUI();
};

document.addEventListener('DOMContentLoaded', init);
