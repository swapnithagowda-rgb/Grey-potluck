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
    const resetGameWinnersBtn = document.getElementById('resetGameWinnersBtn');
    const adminWinnersCount = document.getElementById('adminWinnersCount');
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

    function updateWinnersDisplay() {
        const count = localStorage.getItem('cantina_winners_count') || '0';
        if (adminWinnersCount) adminWinnersCount.textContent = count;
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

        updateWinnersDisplay();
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

                <div class="customer-info-box">
                    <div style="font-weight: bold; color: #fff;"><i class="fa-solid fa-user"></i> ${order.customerName || 'Passenger Guest'}</div>
                    <div style="font-size: 0.78rem; color: var(--text-muted);"><i class="fa-solid fa-envelope"></i> ${order.customerEmail || 'N/A'}</div>
                </div>

                ${order.gameUnlocked ? `
                    <div class="game-unlocked-banner">
                        <i class="fa-solid fa-gift"></i> Break My Heart Game Reward Unlocked!
                    </div>
                ` : ''}

                <div class="order-items-list">
                    ${(order.items || []).map(i => `
                        <div class="order-item-row">
                            <span>${i.qty}x ${i.name}</span>
                            <strong>₹${i.price * i.qty}</strong>
                        </div>
                    `).join('')}
                </div>

                <div class="order-total-row">
                    <span>Total Amount Paid:</span>
                    <span class="total-amount">₹${order.total || 0}</span>
                </div>

                <div class="order-actions">
                    <button class="btn btn-outline btn-sm" onclick="updateOrderStatus('${order.id}', 'Preparing')">
                        <i class="fa-solid fa-fire"></i> Preparing
                    </button>
                    <button class="btn btn-primary btn-sm" onclick="updateOrderStatus('${order.id}', 'Served')">
                        <i class="fa-solid fa-check"></i> Served
                    </button>
                </div>
            </div>
        `).join('');
    }

    // ----------------------------------------------------------------------
    // 4. ACTION LISTENERS
    // ----------------------------------------------------------------------
    window.updateOrderStatus = function(orderId, newStatus) {
        const target = orders.find(o => o.id === orderId);
        if (target) {
            target.status = newStatus;
            target.isNew = false;
            saveOrdersToLocal();
            renderDashboard();

            fetch('/api/orders/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: orderId, status: newStatus })
            }).catch(() => {});
        }
    };

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            currentFilter = e.currentTarget.getAttribute('data-status');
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

    // Admin Only: Reset Break My Heart Game Winners
    if (resetGameWinnersBtn) {
        resetGameWinnersBtn.addEventListener('click', () => {
            if (confirm('Reset Break My Heart game winners counter back to 0? This will reactivate all 12 lucky surprise chits.')) {
                localStorage.setItem('cantina_winners_count', '0');
                updateWinnersDisplay();
                alert('Break My Heart game winners counter has been reset to 0!');
            }
        });
    }

    // Same-device tab storage event listener
    window.addEventListener('storage', (e) => {
        if (e.key === 'cantina_orders') {
            loadLocalOrders();
            playNewOrderSound();
        }
    });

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
    updateWinnersDisplay();

    setInterval(fetchServerOrders, 4000);
});
