// Native state variables
let selectedType = 'skinless'; // 'skinless' or 'skin'
let quantity = 1.0;
let isAdminAuthenticated = false;
let allOrders = [];
let pollingInterval = null;

// Product metadata
const productMeta = {
    skinless: {
        name: 'Premium Chicken (Skinless)',
        rate: 280,
        desc: 'Skinless Chicken'
    },
    skin: {
        name: 'Fresh Chicken (With Skin)',
        rate: 240,
        desc: 'Chicken With Skin'
    }
};

// DOM elements cached
const els = {
    tabShopBtn: document.getElementById('tab-shop-btn'),
    tabAdminBtn: document.getElementById('tab-admin-btn'),
    shopView: document.getElementById('shop-view'),
    successView: document.getElementById('success-view'),
    adminLoginView: document.getElementById('admin-login-view'),
    adminDashboardView: document.getElementById('admin-dashboard-view'),
    
    // Product cards
    cardSkinless: document.getElementById('card-skinless'),
    cardSkin: document.getElementById('card-skin'),
    
    // Weight selector
    weightDisplay: document.getElementById('weight-display'),
    weightSlider: document.getElementById('weight-slider'),
    presetContainer: document.getElementById('preset-container'),
    
    // Checkout Summary
    summaryPref: document.getElementById('summary-pref'),
    summaryQty: document.getElementById('summary-qty'),
    summaryRate: document.getElementById('summary-rate'),
    summaryTotal: document.getElementById('summary-total'),
    
    // Checkout Form
    checkoutForm: document.getElementById('checkout-form'),
    fullName: document.getElementById('fullName'),
    phoneNumber: document.getElementById('phoneNumber'),
    address: document.getElementById('address'),
    submitBtn: document.getElementById('submit-btn'),
    errorAlert: document.getElementById('error-alert'),
    errorMsg: document.getElementById('error-msg'),
    
    // Success Details
    successId: document.getElementById('success-id'),
    successName: document.getElementById('success-name'),
    successProd: document.getElementById('success-prod'),
    successQty: document.getElementById('success-qty'),
    successTotal: document.getElementById('success-total'),
    successResetBtn: document.getElementById('success-reset-btn'),
    
    // Admin login
    adminLoginForm: document.getElementById('admin-login-form'),
    ownerPin: document.getElementById('ownerPin'),
    loginErrorAlert: document.getElementById('login-error-alert'),
    
    // Admin Dashboard stats & controls
    adminLogoutBtn: document.getElementById('admin-logout-btn'),
    statsPending: document.getElementById('stats-pending'),
    statsCompleted: document.getElementById('stats-completed'),
    statsDelivered: document.getElementById('stats-delivered'),
    statsRevenue: document.getElementById('stats-revenue'),
    adminSearch: document.getElementById('admin-search'),
    ordersTbody: document.getElementById('orders-tbody')
};

// --- INITIALIZE VIEWS & VALUES ---
function init() {
    updateSummary();
    setupEventListeners();
    
    // Set initial product card class visual states
    selectProductCard('skinless');
}

// --- CORE UTILITIES & STATE MUTATION ---

// Select between Tab Views
function switchTab(tab) {
    // Remove active styles on tab buttons
    els.tabShopBtn.classList.remove('active');
    els.tabAdminBtn.classList.remove('active', 'active-admin');
    
    // Hide all main section containers
    els.shopView.style.display = 'none';
    els.successView.style.display = 'none';
    els.adminLoginView.style.display = 'none';
    els.adminDashboardView.style.display = 'none';
    
    // Clear admin interval if navigating away from authenticated admin
    if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
    }

    if (tab === 'shop') {
        els.tabShopBtn.classList.add('active');
        els.shopView.style.display = 'block';
    } else if (tab === 'admin') {
        els.tabAdminBtn.classList.add('active-admin');
        if (isAdminAuthenticated) {
            els.adminDashboardView.style.display = 'block';
            fetchAdminOrders();
            // Poll for new orders every 10 seconds
            pollingInterval = setInterval(fetchAdminOrders, 10000);
        } else {
            els.adminLoginView.style.display = 'block';
            els.ownerPin.focus();
        }
    }
}

// Update Active Product selection
function selectProductCard(type) {
    selectedType = type;
    
    els.cardSkinless.classList.remove('selected');
    els.cardSkin.classList.remove('selected');
    
    if (type === 'skinless') {
        els.cardSkinless.classList.add('selected');
    } else {
        els.cardSkin.classList.add('selected');
    }
    
    updateSummary();
}

// Recalculate and update summary totals
function updateSummary() {
    const meta = productMeta[selectedType];
    const total = (meta.rate * quantity).toFixed(2);
    
    els.weightDisplay.textContent = `${quantity.toFixed(1)} kg`;
    els.summaryPref.textContent = meta.desc;
    els.summaryQty.textContent = `${quantity.toFixed(1)} kg`;
    els.summaryRate.textContent = `₹${meta.rate} / kg`;
    els.summaryTotal.textContent = `₹${total}`;
}

// Highlight the matching preset button (if matches value exactly)
function highlightPresetBtn(val) {
    const btns = els.presetContainer.querySelectorAll('.preset-btn');
    btns.forEach(btn => {
        const btnVal = parseFloat(btn.dataset.val);
        if (btnVal === val) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// --- EVENT BINDINGS & HANDLERS ---
function setupEventListeners() {
    // Navigation Tabs
    els.tabShopBtn.addEventListener('click', () => switchTab('shop'));
    els.tabAdminBtn.addEventListener('click', () => switchTab('admin'));
    
    // Product Cards click selection
    els.cardSkinless.addEventListener('click', () => selectProductCard('skinless'));
    els.cardSkin.addEventListener('click', () => selectProductCard('skin'));
    
    // Presets quantity click
    els.presetContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.preset-btn');
        if (!btn) return;
        
        const val = parseFloat(btn.dataset.val);
        quantity = val;
        els.weightSlider.value = val;
        
        highlightPresetBtn(val);
        updateSummary();
    });
    
    // Slider quantity drag
    els.weightSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        quantity = val;
        
        highlightPresetBtn(val);
        updateSummary();
    });
    
    // Submit Order Checkout Form
    els.checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = els.fullName.value.trim();
        const phone = els.phoneNumber.value.trim();
        const addr = els.address.value.trim();
        
        if (!name || !phone || !addr) {
            showError("Please complete all the checkout details.");
            return;
        }
        
        hideError();
        setCheckoutLoading(true);
        
        const payload = {
            customer_name: name,
            customer_phone: phone,
            customer_address: addr,
            product_type: selectedType,
            quantity_kg: quantity
        };
        
        fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(data => {
            setCheckoutLoading(false);
            if (data.success) {
                showSuccessScreen(data.order_id, name, phone, data.total_price);
            } else {
                showError(data.error || "Order placement failed. Check fields.");
            }
        })
        .catch(err => {
            setCheckoutLoading(false);
            showError("Unable to reach the server. Please check your network.");
            console.error("Order submit failed:", err);
        });
    });
    
    // Success Reset Button click
    els.successResetBtn.addEventListener('click', () => {
        // Reset form inputs
        els.fullName.value = '';
        els.phoneNumber.value = '';
        els.address.value = '';
        quantity = 1.0;
        els.weightSlider.value = 1.0;
        highlightPresetBtn(1.0);
        
        selectProductCard('skinless');
        switchTab('shop');
    });
    
    // Admin login form authentication
    els.adminLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pin = els.ownerPin.value.trim();
        
        if (pin === '9999') {
            isAdminAuthenticated = true;
            els.loginErrorAlert.style.display = 'none';
            els.ownerPin.value = '';
            switchTab('admin');
        } else {
            els.loginErrorAlert.style.display = 'block';
        }
    });
    
    // Admin Logout click
    els.adminLogoutBtn.addEventListener('click', () => {
        isAdminAuthenticated = false;
        switchTab('admin');
    });
    
    // Live Admin Ledger Search Filtering
    els.adminSearch.addEventListener('input', () => {
        renderOrdersList();
    });
}

// --- FRONTEND MUTATORS & NETWORK HANDLERS ---

function showError(msg) {
    els.errorMsg.textContent = msg;
    els.errorAlert.style.display = 'block';
}

function hideError() {
    els.errorAlert.style.display = 'none';
}

function setCheckoutLoading(loading) {
    if (loading) {
        els.submitBtn.disabled = true;
        els.submitBtn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Processing...`;
    } else {
        els.submitBtn.disabled = false;
        els.submitBtn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> Confirm Order`;
    }
}

function showSuccessScreen(orderId, name, phone, totalPrice) {
    els.successId.textContent = `#${orderId}`;
    els.successName.textContent = name;
    els.successProd.textContent = productMeta[selectedType].name;
    els.successQty.textContent = `${quantity.toFixed(1)} kg`;
    els.successTotal.textContent = `₹${totalPrice.toFixed(2)}`;
    
    els.shopView.style.display = 'none';
    els.successView.style.display = 'block';
}

// Fetch Admin Orders Ledger from SQLite REST API
function fetchAdminOrders() {
    fetch('/api/admin/orders')
    .then(res => res.json())
    .then(data => {
        if (!data.error) {
            allOrders = data;
            renderAdminStats();
            renderOrdersList();
        }
    })
    .catch(err => console.error("Error loading admin ledger:", err));
}

// Update stats boxes dynamically
function renderAdminStats() {
    const pendingCount = allOrders.filter(o => o.status === 'Pending').length;
    const completedCount = allOrders.filter(o => o.status === 'Completed').length;
    const deliveredCount = allOrders.filter(o => o.status === 'Delivered').length;
    
    // Revenue aggregates both Delivered and Completed orders (active successful orders)
    const totalRev = allOrders
        .filter(o => o.status === 'Completed' || o.status === 'Delivered')
        .reduce((sum, o) => sum + o.total_price, 0);
        
    els.statsPending.textContent = pendingCount;
    els.statsCompleted.textContent = completedCount;
    els.statsDelivered.textContent = deliveredCount;
    els.statsRevenue.textContent = `₹${totalRev.toFixed(2)}`;
}

// Render dynamic orders list rows with search filtering
function renderOrdersList() {
    const searchVal = els.adminSearch.value.toLowerCase().trim();
    
    // Filter rows based on search parameters
    const filtered = allOrders.filter(o => {
        return (
            o.customer_name.toLowerCase().includes(searchVal) ||
            o.customer_phone.includes(searchVal) ||
            o.customer_address.toLowerCase().includes(searchVal) ||
            o.product_type.toLowerCase().includes(searchVal) ||
            o.status.toLowerCase().includes(searchVal) ||
            String(o.id).includes(searchVal)
        );
    });
    
    // Populate table rows
    if (filtered.length === 0) {
        els.ordersTbody.innerHTML = `
            <tr>
                <td colspan="8" style="padding: 3rem; text-align: center; color: var(--text-secondary);">
                    <i class="fa-solid fa-folder-open" style="font-size: 2.5rem; display: block; margin-bottom: 1rem; color: rgba(255,255,255,0.1);"></i>
                    No matching orders found in SQLite database.
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    filtered.forEach(o => {
        const prodLabel = o.product_type === 'skin' 
            ? `<span style="color: var(--accent-gold); font-weight: 600;"><i class="fa-solid fa-cube"></i> With Skin</span>` 
            : `<span style="color: #ff4d4d; font-weight: 600;"><i class="fa-solid fa-cubes-stacked"></i> Skinless</span>`;
            
        const statusClass = o.status.toLowerCase();
        let statusIcon = 'fa-hourglass-start';
        if (o.status === 'Delivered') statusIcon = 'fa-truck';
        if (o.status === 'Completed') statusIcon = 'fa-check-circle';
        if (o.status === 'Cancelled') statusIcon = 'fa-times-circle';
        
        let actionControls = '';
        if (o.status === 'Pending') {
            actionControls = `
                <div class="actions-cell">
                    <button title="Mark Completed" class="action-btn-icon complete" onclick="updateOrderStatus(${o.id}, 'Completed')">
                        <i class="fa-solid fa-check"></i>
                    </button>
                    <button title="Mark Delivered" class="action-btn-icon deliver" onclick="updateOrderStatus(${o.id}, 'Delivered')">
                        <i class="fa-solid fa-truck"></i>
                    </button>
                    <button title="Cancel Order" class="action-btn-icon cancel" onclick="updateOrderStatus(${o.id}, 'Cancelled')">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            `;
        } else if (o.status === 'Delivered') {
            actionControls = `
                <div class="actions-cell">
                    <button title="Mark Completed" class="action-btn-icon complete" onclick="updateOrderStatus(${o.id}, 'Completed')">
                        <i class="fa-solid fa-check"></i>
                    </button>
                    <button title="Cancel Order" class="action-btn-icon cancel" onclick="updateOrderStatus(${o.id}, 'Cancelled')">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            `;
        } else {
            actionControls = `<span style="font-size: 0.8rem; color: var(--text-secondary); font-style: italic;">Locked</span>`;
        }

        html += `
            <tr class="fade-in">
                <td style="font-weight: 700; color: var(--text-secondary);">#${o.id}</td>
                <td>
                    <div class="user-meta-cell">
                        <span class="user-name-strong">${o.customer_name}</span>
                        <a href="tel:${o.customer_phone}" class="user-phone-link">
                            <i class="fa-solid fa-phone"></i> ${o.customer_phone}
                        </a>
                    </div>
                </td>
                <td style="color: #e2e8f0; font-size: 0.85rem; max-width: 200px; white-space: normal; word-break: break-word;">
                    ${o.customer_address}
                </td>
                <td style="text-transform: capitalize;">${prodLabel}</td>
                <td style="font-weight: 700; color: #ffffff;">${o.quantity_kg} kg</td>
                <td style="font-weight: 800; color: var(--accent-gold);">₹${o.total_price.toFixed(2)}</td>
                <td>
                    <span class="status-badge ${statusClass}">
                        <i class="fa-solid ${statusIcon}"></i> ${o.status}
                    </span>
                </td>
                <td>${actionControls}</td>
            </tr>
        `;
    });
    
    els.ordersTbody.innerHTML = html;
}

// Global update trigger for Order Status updates (bind to window for HTML inline listeners)
window.updateOrderStatus = function(orderId, newStatus) {
    fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            // Update stats & table local representation
            allOrders = allOrders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
            renderAdminStats();
            renderOrdersList();
        } else {
            alert("Error: " + data.error);
        }
    })
    .catch(err => console.error("Error setting order status:", err));
};

// Start the Vanilla engine
document.addEventListener('DOMContentLoaded', init);
