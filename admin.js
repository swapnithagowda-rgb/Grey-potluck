/* ==========================================================================
   THE GREY CANTINA - ADMIN CONTROL TOWER LOGIC
   Real-Time Cross-Device Order Sync & Management Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    let orders = [];
    let currentFilter = 'all';

    // BroadcastChannel for same-device cross-tab syncing
    const orderChannel = window.BroadcastChannel ? new BroadcastChannel('cantina_orders_channel') : null;

    // DOM Elements
    const ordersGrid = document.getElementById('ordersGrid');
    const statRevenue = document.getElementById('statRevenue');
    const statOrdersCount = document.getElementById('statOrdersCount');
    const statPendingCount = document.getElementById('statPendingCount');
    const statGamesCount = document.getElementById('statGamesCount');
    const filterBtns = document.querySelectorAll('.admin-filter-btn');
    const clearAllOrdersBtn = document.getElementById('clearAllOrdersBtn');
    const newOrderAudio = document.getElementById('newOrderAudio');

    // ----------------------------------------------------------------------
    // 1. FETCH & SYNC ORDERS FROM SERVER & LOCALSTORAGE
    // ----------------------------------------------------------------------
    function fetchServerOrders() {
        fetch('/api/orders')
            .then(res => res.json())
            .then(serverOrders => {
                if (Array.isArray(serverOrders) && serverOrders.length > 0) {
                    orders = serverOrders;
                    saveOrdersToLocal(false);
                    renderDashboard();
                } else {
                    loadLocalOrders();
                }
            })
            .catch(() => {
                loadLocalOrders();
            });
    }

    function loadLocalOrders() {
        try {
            const stored = localStorage.getItem('cantina_orders');
            orders = stored ? JSON.parse(stored) : [];
        } catch (e) {
            orders = [];
        }
        renderDashboard();
    }

    function saveOrdersToLocal(broadcast = true) {
        localStorage.setItem('cantina_orders', JSON.stringify(orders));
        if (broadcast && orderChannel) {
            orderChannel.postMessage({ type: 'ORDERS_UPDATED', orders });
        }
    }

    // Play chime audio alert for incoming orders
    function playNewOrderSound() {
        if (newOrderAudio) {
            newOrderAudio.play().catch(() => {});
        }
    }

    // ----------------------------------------------------------------------
    // 2. SERVER-SENT EVENTS (SSE) FOR CROSS-DEVICE LIVE DISPATCH
    // ----------------------------------------------------------------------
    function setupServerStream() {
        if (window.EventSource) {
            const evtSource = new EventSource('/api/orders/stream');
            evtSource.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'NEW_ORDER') {
                        // Check if order already exists
                        if (!orders.some(o => o.id === data.order.id)) {
                            orders.unshift(data.order);
                            saveOrdersToLocal();
                            renderDashboard();
                            playNewOrderSound();
                        }
                    } else if (data.type === 'STATUS_UPDATE') {
                        const target = orders.find(o => o.id === data.id);
                        if (target) {
                            target.status = data.status;
                            saveOrdersToLocal();
                            renderDashboard();
                        }
                    } else if (data.type === 'CLEAR_ORDERS') {
                        orders = [];
                        saveOrdersToLocal();
                        renderDashboard();
                    }
                } catch (e) {
                    console.error('SSE Error:', e);
                }
            };

            evtSource.onerror = () => {
                // Failback to polling every 3 seconds if SSE disconnects
                setTimeout(fetchServerOrders, 3000);
            };
        }
    }

    // ----------------------------------------------------------------------
    // 3. DASHBOARD RENDER & STATS
    // ----------------------------------------------------------------------
    function updateStats() {
        const totalRev = orders.reduce((sum, o) => sum + (o.total || 0), 0);
        const totalCount = orders.length;
        const pendingCount = orders.filter(o => o.status === 'Pending').length;
        const gamesCount = orders.filter(o => o.gameUnlocked).length;

        statRevenue.textContent = `₹${totalRev}`;
        statOrdersCount.textContent = totalCount;
        statPendingCount.textContent = pendingCount;
        statGamesCount.textContent = gamesCount;
    }

    function renderDashboard() {
        updateStats();

        const filtered = orders.filter(order => {
            if (currentFilter === 'all') return true;
            return order.status === currentFilter;
        });

        if (filtered.length === 0) {
            ordersGrid.innerHTML = `
                <div class="no-orders-box">
                    <i class="fa-solid fa-clipboard-list"></i>
                    <h3>No Orders ${currentFilter !== 'all' ? `in '${currentFilter}' status` : 'yet!'}</h3>
                    <p style="margin-top: 0.5rem; font-size: 0.88rem;">Orders placed on mobile phones or any connected device pop up here live.</p>
                </div>
            `;
            return;
        }

        ordersGrid.innerHTML = filtered.map(order => `
            <div class="order-card ${order.isNew ? 'new-order-flash' : ''}" data-id="${order.id}">
                <div class="order-header">
                    <div>
                        <span class="order-id">${order.id}</span>
                        <div class="order-time"><i class="fa-solid fa-clock"></i> ${order.timestamp}</div>
                    </div>
                    <span class="status-badge badge-${(order.status || 'pending').toLowerCase()}">${order.status || 'Pending'}</span>
                </div>

                <div class="order-customer">
                    <i class="fa-solid fa-user-tag" style="color: var(--gold-primary);"></i> ${order.customerName || 'Passenger Guest'}
                    <span style="color: var(--text-muted); font-size: 0.8rem; margin-left: 0.5rem;">(${order.passType || 'Standard Pass'})</span>
                </div>

                ${order.gameUnlocked ? `
                    <div class="game-unlocked-banner">
                        <i class="fa-solid fa-trophy"></i> ₹150 GAME UNLOCK REWARD QUALIFIED!
                    </div>
                ` : ''}

                <div class="order-items-list">
                    ${(order.items || []).map(item => `
                        <div class="order-item-row">
                            <span><strong>${item.qty}x</strong> ${item.name}</span>
                            <span style="color: var(--gold-primary); font-weight:700;">₹${item.price * item.qty}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="order-footer">
                    <div>
                        <span style="font-size:0.75rem; color: var(--text-muted); display:block;">Bill Total:</span>
                        <span class="order-total-price">₹${order.total}</span>
                    </div>

                    <div style="font-size: 0.82rem; color: var(--text-secondary);">
                        <i class="fa-solid fa-bowl-food"></i> ${(order.items || []).reduce((s,i)=>s+i.qty, 0)} Items
                    </div>
                </div>

                <div class="order-actions">
                    ${order.status === 'Pending' ? `
                        <button class="btn btn-outline btn-sm" onclick="updateOrderStatus('${order.id}', 'Preparing')">
                            <i class="fa-solid fa-fire"></i> Mark Preparing
                        </button>
                    ` : ''}

                    ${order.status === 'Preparing' ? `
                        <button class="btn btn-gold btn-sm" onclick="updateOrderStatus('${order.id}', 'Served')">
                            <i class="fa-solid fa-circle-check"></i> Mark Served
                        </button>
                    ` : ''}

                    ${order.status === 'Served' ? `
                        <button class="btn btn-primary btn-sm" onclick="updateOrderStatus('${order.id}', 'Completed')">
                            <i class="fa-solid fa-check-double"></i> Complete
                        </button>
                    ` : ''}

                    ${order.status === 'Completed' ? `
                        <button class="btn btn-outline btn-sm" onclick="deleteOrder('${order.id}')" style="grid-column: span 2;">
                            <i class="fa-solid fa-trash"></i> Archive Order
                        </button>
                    ` : ''}

                    ${order.status !== 'Completed' ? `
                        <button class="btn btn-outline btn-sm" onclick="deleteOrder('${order.id}')" style="color: var(--mexican-red); border-color: rgba(230,57,70,0.3);">
                            <i class="fa-solid fa-xmark"></i> Cancel
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    // Inline Action Handlers
    window.updateOrderStatus = function(orderId, newStatus) {
        const order = orders.find(o => o.id === orderId);
        if (order) {
            order.status = newStatus;
            order.isNew = false;
            saveOrdersToLocal();
            renderDashboard();

            // Sync with server API
            fetch('/api/orders/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: orderId, status: newStatus })
            }).catch(() => {});
        }
    };

    window.deleteOrder = function(orderId) {
        orders = orders.filter(o => o.id !== orderId);
        saveOrdersToLocal();
        renderDashboard();
    };

    // Filter Buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            const target = e.currentTarget;
            target.classList.add('active');
            currentFilter = target.getAttribute('data-filter');
            renderDashboard();
        });
    });

    // Clear All Orders
    clearAllOrdersBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all orders from the control tower?')) {
            orders = [];
            saveOrdersToLocal();
            renderDashboard();

            fetch('/api/orders/clear', { method: 'POST' }).catch(() => {});
        }
    });

    // Same-device tab storage event listener
    window.addEventListener('storage', (e) => {
        if (e.key === 'cantina_orders') {
            loadLocalOrders();
            playNewOrderSound();
        }
    });

    // Same-device BroadcastChannel listener
    if (orderChannel) {
        orderChannel.onmessage = (e) => {
            if (e.data && e.data.type === 'NEW_ORDER') {
                if (!orders.some(o => o.id === e.data.order.id)) {
                    orders.unshift(e.data.order);
                    saveOrdersToLocal(false);
                    renderDashboard();
                    playNewOrderSound();
                }
            } else if (e.data && e.data.type === 'ORDERS_UPDATED') {
                orders = e.data.orders;
                renderDashboard();
            }
        };
    }

    // Initial Execution
    fetchServerOrders();
    setupServerStream();

    // Auto-poll server every 4 seconds as a fail-safe for cross-device updates
    setInterval(fetchServerOrders, 4000);
});
