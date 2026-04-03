import { defaultData } from './data.js';
console.log('Staff JS Loaded');

let db = { branches: [], inventory: {}, orders: [] };
let currentBranchId = null;

// DOM
const loginWrapper = document.getElementById('login-wrapper');
const dashboardWrapper = document.getElementById('dashboard-wrapper');
const branchSelect = document.getElementById('branch-select');
const btnLogin = document.getElementById('btn-login');
const activeBranchName = document.getElementById('active-branch-name');
const ordersTableBody = document.getElementById('orders-table-body');
const historyTableBody = document.getElementById('history-table-body');
const orderModal = document.getElementById('order-modal');
const orderDetailsContent = document.getElementById('order-details-content');
const orderModalFooter = document.getElementById('order-modal-footer');
const statusFilter = document.getElementById('order-status-filter');
const searchInput = document.getElementById('order-search');
const historySearchInput = document.getElementById('history-search');

function initStaff() {
    loadDB();
    populateBranchSelect();
    bindEvents();

    // Check if previously logged in
    const savedBranch = localStorage.getItem('halffried_staff_branch');
    if (savedBranch) {
        currentBranchId = savedBranch;
        showDashboard();
    }
}

function loadDB() {
    const stored = localStorage.getItem('halffried_db');
    if (stored) {
        db = JSON.parse(stored);
        let needsSave = false;
        if (!db.branches) { db.branches = [...defaultData.branches]; needsSave = true; }
        if (!db.inventory) { db.inventory = {...defaultData.inventory}; needsSave = true; }
        if (!db.orders) { db.orders = [...defaultData.orders]; needsSave = true; }
        if (needsSave) saveDB();
    } else {
        db = JSON.parse(JSON.stringify(defaultData));
        saveDB();
    }
}

function saveDB() {
    localStorage.setItem('halffried_db', JSON.stringify(db));
}

function populateBranchSelect() {
    branchSelect.innerHTML = '<option value="">-- Select Branch --</option>';
    db.branches.forEach(b => {
        branchSelect.innerHTML += `<option value="${b.id}">${b.name}</option>`;
    });
}

function bindEvents() {
    btnLogin.addEventListener('click', () => {
        const val = branchSelect.value;
        if (!val) return alert("Please select a branch.");
        currentBranchId = val;
        localStorage.setItem('halffried_staff_branch', val);
        showDashboard();
    });

    document.getElementById('btn-logout').addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('halffried_staff_branch');
        currentBranchId = null;
        loginWrapper.style.display = 'block';
        dashboardWrapper.style.display = 'none';
    });

    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            orderModal.classList.remove('active');
        });
    });

    statusFilter.addEventListener('change', renderOrders);
    searchInput.addEventListener('input', renderOrders);
    historySearchInput.addEventListener('input', renderOrders);


    // Auto-refresh orders every 10 seconds
    setInterval(() => {
        if (currentBranchId) {
            loadDB(); // reload to get new orders
            renderOrders();
        }
    }, 10000);
}

function showDashboard() {
    loginWrapper.style.display = 'none';
    dashboardWrapper.style.display = 'flex';
    const b = db.branches.find(br => br.id === currentBranchId);
    activeBranchName.innerText = b ? b.name : "Unknown Branch";
    // Topbar branch
    const topbarBranch = document.getElementById('topbar-branch-name');
    const topbarBranchText = document.getElementById('topbar-branch-text');
    if (topbarBranch && topbarBranchText) {
        topbarBranchText.innerText = b ? b.name : "";
        topbarBranch.style.display = 'inline-block';
    }

    renderOrders();
}

const statusColors = {
    pending: 'var(--text-grey)',
    accepted: '#3498db',
    preparing: '#f39c12',
    ready: 'var(--veg-green)',
    completed: 'var(--text-dark)',
    cancelled: '#e74c3c'
};

function renderOrders() {
    const filter = statusFilter.value;
    const search = searchInput.value.toLowerCase();
    const historySearch = historySearchInput.value.toLowerCase();

    // Sort by timestamp descending
    let allBranchOrders = db.orders.filter(o => o.branchId === currentBranchId);
    allBranchOrders.sort((a, b) => b.timestamp - a.timestamp);

    // Filter Active Orders
    let activeOrders = allBranchOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
    if (filter !== 'all') {
        activeOrders = activeOrders.filter(o => o.status === filter);
    }
    if (search) {
        activeOrders = activeOrders.filter(o => o.id.toLowerCase().includes(search));
    }

    // Filter History Orders (Completed / Cancelled)
    let historyOrders = allBranchOrders.filter(o => o.status === 'completed' || o.status === 'cancelled');
    if (historySearch) {
        historyOrders = historyOrders.filter(o => o.id.toLowerCase().includes(historySearch));
    }

    // Helper to render rows
    const renderTable = (tbody, ordersList, emptyText) => {
        tbody.innerHTML = '';
        if (ordersList.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: var(--text-grey);">${emptyText}</td></tr>`;
            return;
        }

        ordersList.forEach(order => {
            const date = new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            let typeBadge = '';
            if (order.type === 'delivery') typeBadge = `<span style="background:var(--primary-red); color:white; padding:2px 6px; border-radius:4px; font-size:0.8em; font-weight:bold;">DELIVERY</span>`;
            if (order.type === 'takeaway') typeBadge = `<span style="background:#8e44ad; color:white; padding:2px 6px; border-radius:4px; font-size:0.8em; font-weight:bold;">TAKEAWAY</span>`;
            if (order.type === 'dinein') typeBadge = `<span style="background:var(--text-dark); color:white; padding:2px 6px; border-radius:4px; font-size:0.8em; font-weight:bold;">DINE-IN</span>`;

            const statusStyle = `color: ${statusColors[order.status] || '#000'}; font-weight: bold; text-transform: uppercase; font-size: 0.85em;`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>#${order.id}</strong><br><span style="font-size: 0.75rem; color: var(--text-grey);">${order.paymentMethod || 'Cash'}</span></td>
                <td>${typeBadge}</td>
                <td>${date}</td>
                <td>₹${order.total.toFixed(2)}</td>
                <td style="${statusStyle}">${order.status}</td>
                <td>
                    <button class="btn btn-outline view-order-btn" data-id="${order.id}" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">View</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    };

    renderTable(ordersTableBody, activeOrders, 'No active orders found.');
    renderTable(historyTableBody, historyOrders, 'No history records found.');

    document.querySelectorAll('.view-order-btn').forEach(btn => {
        btn.addEventListener('click', () => openOrderDetails(btn.dataset.id));
    });
}

function openOrderDetails(orderId) {
    const order = db.orders.find(o => o.id === orderId);
    if (!order) return;

    document.getElementById('order-modal-title').innerHTML = `Order #${order.id} <button class="btn btn-outline btn-sm" onclick="printOrder('${order.id}')" style="margin-left: 1rem;"><i class="fa-solid fa-print"></i> Print</button>`;

    let html = `
        <div style="display:flex; justify-content:space-between; margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-light);">
            <div>
                <strong>Branch:</strong> <span style="color:var(--primary-red); font-weight:bold;">${db.branches.find(x => x.id === order.branchId)?.name || 'Unknown'}</span><br>
                <strong>Type:</strong> <span style="text-transform: uppercase;">${order.type}</span><br>
                <strong>Payment:</strong> <span>${order.paymentMethod || 'Cash'}</span><br>
                <strong>Status:</strong> <span style="color: ${statusColors[order.status]}; font-weight:bold; text-transform: uppercase;">${order.status}</span><br>
                <strong>Time:</strong> ${new Date(order.timestamp).toLocaleString()}<br>
            </div>
        </div>
    `;

    if (order.type === 'delivery') {
        html += `
            <div style="margin-bottom: 1rem; padding: 1rem; background: var(--bg-light); border-radius: var(--radius-sm);">
                <strong>Delivery Address:</strong><br>
                ${order.customerAddress}
            </div>
        `;
    }

    html += `<div style="font-weight:bold; margin-bottom: 0.5rem;">Items:</div><ul style="list-style:none; padding:0; margin-bottom: 1rem;">`;

    for (const key in order.cart) {
        const item = order.cart[key];
        let addons = item.addons.length ? `<div style="font-size:0.8em; color:var(--text-grey); padding-left: 20px;">${item.addons.map(a => `+ ${a.name}`).join('<br>')}</div>` : '';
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
            <span>₹${order.total.toFixed(2)}</span>
        </div>
    `;

    orderDetailsContent.innerHTML = html;

    // Action Buttons based on status
    orderModalFooter.innerHTML = '';

    let primaryAction = '';
    let enableCancel = true;

    if (order.status === 'pending') {
        primaryAction = `<button class="btn btn-primary" style="flex:1" onclick="updateOrderStatus('${order.id}', 'accepted')">Accept Order</button>`;
    } else if (order.status === 'accepted') {
        primaryAction = `<button class="btn btn-primary" style="flex:1; background: #f39c12; border-color: #f39c12;" onclick="updateOrderStatus('${order.id}', 'preparing')">Start Preparing</button>`;
    } else if (order.status === 'preparing') {
        if (order.type === 'delivery') {
            primaryAction = `<button class="btn btn-primary" style="flex:1; background: var(--veg-green); border-color: var(--veg-green);" onclick="updateOrderStatus('${order.id}', 'ready')">Out for Delivery</button>`;
        } else {
            primaryAction = `<button class="btn btn-primary" style="flex:1; background: var(--veg-green); border-color: var(--veg-green);" onclick="updateOrderStatus('${order.id}', 'ready')">Ready for Pickup</button>`;
        }
    } else if (order.status === 'ready') {
        primaryAction = `<button class="btn btn-primary" style="flex:1; background: var(--text-dark); border-color: var(--text-dark);" onclick="updateOrderStatus('${order.id}', 'completed')">Mark Completed</button>`;
    } else if (order.status === 'cancelled') {
        primaryAction = `<button class="btn btn-outline" style="flex:1; color: #e74c3c; border-color: #e74c3c;" disabled>Order Cancelled</button>`;
        enableCancel = false;
    } else {
        primaryAction = `<button class="btn btn-outline" style="flex:1; color: var(--text-grey); border-color: var(--text-grey);" disabled>Order Completed</button>`;
        enableCancel = false;
    }

    let cancelAction = enableCancel ? `<button class="btn btn-outline" style="color: #e74c3c; border-color: #e74c3c;" onclick="if(confirm('Are you sure you want to cancel this order?')) updateOrderStatus('${order.id}', 'cancelled')">Cancel</button>` : '';

    orderModalFooter.innerHTML = primaryAction + cancelAction;

    orderModal.classList.add('active');
}

window.updateOrderStatus = (orderId, newStatus) => {
    // Reload DB first in case it changed elsewhere
    loadDB();
    const order = db.orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        saveDB();
        renderOrders();
        openOrderDetails(orderId); // Refresh modal view
    }
}

window.printOrder = (orderId) => {
    const order = db.orders.find(o => o.id === orderId);
    if (!order) return;
    
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) {
        alert('Please allow popups to print the bill.');
        return;
    }
    
    let html = `
    <html><head><title>Print Bill #${order.id}</title>
    <style>
        body { font-family: 'Courier New', Courier, monospace; font-size: 14px; padding: 10px; color: #000; background: #fff; max-width: 320px; margin: 0 auto; }
        .center { text-align: center; }
        .bold { font-weight: bold; }
        .divider { border-top: 1px dashed #000; margin: 10px 0; }
        .row { display: flex; justify-content: space-between; margin-bottom: 4px; }
        .addon-row { display: flex; justify-content: space-between; font-size: 0.9em; padding-left: 10px; color: #333; }
    </style></head><body>
        <h2 class="center" style="margin-bottom: 5px;">Half Fried</h2>
        <div class="center" style="margin-bottom: 10px;">${db.branches.find(x => x.id === order.branchId)?.name || ''}</div>
        <div class="divider"></div>
        <div class="row"><span>Order:</span> <span>#${order.id}</span></div>
        <div class="row"><span>Date:</span> <span>${new Date(order.timestamp).toLocaleString()}</span></div>
        <div class="row"><span>Type:</span> <span class="bold">${order.type.toUpperCase()}</span></div>
        <div class="row"><span>Payment:</span> <span>${order.paymentMethod || 'Cash'}</span></div>
    `;
    
    if (order.type === 'delivery' && order.customerAddress) {
        html += `<div class="divider"></div><div class="bold">Deliver To:</div><div>${order.customerAddress.replace(/\\n/g, '<br>')}</div>`;
    }
    html += `<div class="divider"></div><div class="bold" style="margin-bottom:5px;">Items:</div>`;
    
    for (const key in order.cart) {
        const item = order.cart[key];
        const vText = item.variantName ? ` (${item.variantName})` : '';
        html += `<div class="row"><span>${item.quantity}x ${item.name}${vText}</span><span>Rs.${(item.pricePerItem * item.quantity).toFixed(2)}</span></div>`;
        if (item.addons && item.addons.length) {
            item.addons.forEach(a => {
                html += `<div class="addon-row"><span>+ ${a.name}</span><span>Rs.${a.price.toFixed(2)}</span></div>`;
            });
        }
    }
    
    html += `<div class="divider"></div>
        <div class="row bold" style="font-size: 1.1em;"><span>Total:</span><span>Rs.${order.total.toFixed(2)}</span></div>
        <div class="divider"></div>
        <div class="center" style="margin-top:20px;">Thank You!</div>
    </body></html>`;
    
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
};

// Boot
initStaff();
