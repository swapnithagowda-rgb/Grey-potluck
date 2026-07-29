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
    const filterBtns = document.querySelectorAll('.admin-filter-btn');
    const clearAllOrdersBtn = document.getElementById('clearAllOrdersBtn');
    const newOrderAudio = document.getElementById('newOrderAudio');

    // ----------------------------------------------------------------------
    // 2. FETCH & SYNC ORDERS FROM SERVER & LOCALSTORAGE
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

    function playNewOrderSound() {
        if (newOrderAudio) {
            newOrderAudio.play().catch(() => {});
        }
    }

    // ----------------------------------------------------------------------
    // 3. SERVER-SENT EVENTS (SSE) FOR CROSS-DEVICE LIVE DISPATCH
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
    // 4. DASHBOARD RENDER & STATS
    // ----------------------------------------------------------------------
    function updateStats() {
        const totalRev = orders.reduce((sum, o) => sum + (o.total || 0), 0);
        const totalCount = orders.length;
        const pendingCount = orders.filter(o => o.status === 'Pending').length;

        statRevenue.textContent = `₹${totalRev}`;
        statOrdersCount.textContent = totalCount;
        statPendingCount.textContent = pendingCount;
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

    setInterval(fetchServerOrders, 4000);

    // ----------------------------------------------------------------------
    // 5. WORKSPACE TAB SWITCHING & ON-SPOT QR CODE GENERATOR
    // ----------------------------------------------------------------------
    const adminTabBtns = document.querySelectorAll('.admin-tab-btn');
    const adminTabContents = document.querySelectorAll('.admin-tab-content');

    adminTabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetTab = e.currentTarget.getAttribute('data-tab');

            adminTabBtns.forEach(b => {
                b.classList.remove('active');
                b.style.color = 'var(--text-muted)';
                b.style.borderBottomColor = 'transparent';
            });
            e.currentTarget.classList.add('active');
            e.currentTarget.style.color = 'var(--gold-primary)';
            e.currentTarget.style.borderBottomColor = 'var(--gold-primary)';

            adminTabContents.forEach(content => {
                if (content.id === `tab-${targetTab}`) {
                    content.style.display = 'block';
                    content.classList.add('active');
                } else {
                    content.style.display = 'none';
                    content.classList.remove('active');
                }
            });
        });
    });

    function initQRGenerator() {
        const qrTableSelect = document.getElementById('qrTableSelect');
        const customTableInputGroup = document.getElementById('customTableInputGroup');
        const customTableNameInput = document.getElementById('customTableNameInput');
        const qrBaseUrlInput = document.getElementById('qrBaseUrlInput');
        const generatedUrlOutput = document.getElementById('generatedUrlOutput');
        const qrCodeContainer = document.getElementById('qrCodeContainer');
        const standeeTableBadge = document.getElementById('standeeTableBadge');

        const downloadQRBtn = document.getElementById('downloadQRBtn');
        const printStandeeBtn = document.getElementById('printStandeeBtn');
        const copyQRLinkBtn = document.getElementById('copyQRLinkBtn');

        if (!qrTableSelect || !qrCodeContainer) return;

        let currentUrl = window.location.href.split('#')[0].split('?')[0];
        let defaultMenuUrl = currentUrl.replace('admin.html', 'index.html');
        if (!defaultMenuUrl.includes('index.html')) {
            defaultMenuUrl = defaultMenuUrl.replace(/\/$/, '') + '/index.html';
        }
        qrBaseUrlInput.value = defaultMenuUrl;

        function getActiveLocationName() {
            if (qrTableSelect.value === 'CUSTOM') {
                return (customTableNameInput.value.trim() || 'On-Spot Food Order');
            }
            return qrTableSelect.value;
        }

        function generateQR() {
            const locationVal = getActiveLocationName();
            const baseUrl = qrBaseUrlInput.value.trim() || defaultMenuUrl;

            try {
                const finalUrl = new URL(baseUrl, window.location.href);
                finalUrl.searchParams.set('spot', '1');
                finalUrl.searchParams.set('src', locationVal);

                const targetUrlStr = finalUrl.toString();
                generatedUrlOutput.value = targetUrlStr;
                standeeTableBadge.textContent = locationVal.toUpperCase();

                qrCodeContainer.innerHTML = '';

                if (typeof QRCode !== 'undefined') {
                    new QRCode(qrCodeContainer, {
                        text: targetUrlStr,
                        width: 180,
                        height: 180,
                        colorDark: "#0f1117",
                        colorLight: "#ffffff",
                        correctLevel: QRCode.CorrectLevel.H
                    });
                } else {
                    renderFallbackCanvasQR(qrCodeContainer, targetUrlStr);
                }
            } catch (e) {
                console.error('QR Code error', e);
                renderFallbackCanvasQR(qrCodeContainer, baseUrl);
            }
        }

        function renderFallbackCanvasQR(container, text) {
            container.innerHTML = '';
            const canvas = document.createElement('canvas');
            canvas.width = 180;
            canvas.height = 180;
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 180, 180);

            ctx.fillStyle = '#0f1117';
            ctx.fillRect(10, 10, 50, 50);
            ctx.fillRect(120, 10, 50, 50);
            ctx.fillRect(10, 120, 50, 50);

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(20, 20, 30, 30);
            ctx.fillRect(130, 20, 30, 30);
            ctx.fillRect(20, 130, 30, 30);

            ctx.fillStyle = '#0f1117';
            ctx.fillRect(30, 30, 10, 10);
            ctx.fillRect(140, 30, 10, 10);
            ctx.fillRect(30, 140, 10, 10);

            ctx.fillStyle = '#0f1117';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('SCAN TO ORDER', 90, 95);

            container.appendChild(canvas);
        }

        qrTableSelect.addEventListener('change', () => {
            if (qrTableSelect.value === 'CUSTOM') {
                customTableInputGroup.style.display = 'block';
            } else {
                customTableInputGroup.style.display = 'none';
            }
            generateQR();
        });

        if (customTableNameInput) customTableNameInput.addEventListener('input', generateQR);
        if (qrBaseUrlInput) qrBaseUrlInput.addEventListener('input', generateQR);

        if (downloadQRBtn) {
            downloadQRBtn.addEventListener('click', () => {
                const locationVal = getActiveLocationName();
                let qrImg = qrCodeContainer.querySelector('img') || qrCodeContainer.querySelector('canvas');
                if (!qrImg) return;

                let dataUrl = '';
                if (qrImg.tagName.toLowerCase() === 'img') {
                    dataUrl = qrImg.src;
                } else {
                    dataUrl = qrImg.toDataURL('image/png');
                }

                const a = document.createElement('a');
                a.href = dataUrl;
                a.download = `GreyCantina_OnSpotQR_${locationVal.replace(/\s+/g, '_')}.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            });
        }

        if (copyQRLinkBtn) {
            copyQRLinkBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(generatedUrlOutput.value).then(() => {
                    alert('On-Spot Food Order URL copied to clipboard!');
                });
            });
        }

        if (printStandeeBtn) {
            printStandeeBtn.addEventListener('click', () => {
                const locationVal = getActiveLocationName();
                const printWin = window.open('', '_blank', 'width=800,height=900');
                printWin.document.write(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>On-Spot Food Order Poster - ${locationVal}</title>
                        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Outfit:wght@500;700&display=swap" rel="stylesheet">
                        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
                        <style>
                            body { margin: 0; padding: 40px; background: #0b0d14; font-family: 'Outfit', sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; color: #fff; }
                            .standee-card { width: 380px; border: 3px double #f5a623; background: #161824; color: #fff; padding: 36px 28px; text-align: center; border-radius: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.8); }
                            .brand-flight { font-size: 0.75rem; letter-spacing: 2px; color: #e63946; font-weight: 800; text-transform: uppercase; }
                            .title { font-family: 'Cinzel', serif; color: #f5a623; font-size: 1.85rem; margin: 4px 0 2px 0; letter-spacing: 1px; }
                            .subtitle { color: #8d99ae; font-size: 0.88rem; font-style: italic; margin-bottom: 20px; }
                            .badge { background: #e63946; color: #fff; font-weight: 800; font-size: 1.05rem; padding: 8px 22px; border-radius: 30px; display: inline-block; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 1.5px; }
                            .qr-box { background: #fff; padding: 18px; border-radius: 14px; display: inline-block; margin-bottom: 20px; box-shadow: 0 6px 20px rgba(0,0,0,0.4); }
                            .qr-box img, .qr-box canvas { width: 210px; height: 210px; display: block; margin: 0 auto; }
                            .instructions { font-weight: 800; font-size: 1.15rem; color: #f5a623; margin: 0 0 6px 0; }
                            .sub-instructions { font-size: 0.85rem; color: #cbd5e1; line-height: 1.4; }
                            .step-pill { background: rgba(245,166,35,0.12); border: 1px solid rgba(245,166,35,0.4); color: #f5a623; padding: 6px 14px; border-radius: 20px; font-size: 0.78rem; display: inline-block; margin-top: 14px; font-weight: 700; }
                            @media print { body { padding: 0; background: none; } }
                        </style>
                    </head>
                    <body>
                        <div class="standee-card">
                            <div class="brand-flight">FLIGHT GC-2026 • THE GREY CANTINA</div>
                            <h1 class="title">ON-SPOT FOOD ORDER</h1>
                            <p class="subtitle">Connecting cultures, one delicious journey at a time</p>
                            <div class="badge"><i class="fa-solid fa-qrcode"></i> ${locationVal.toUpperCase()}</div>
                            <div class="qr-box">${qrCodeContainer.innerHTML}</div>
                            <p class="instructions"><i class="fa-solid fa-mobile-screen-button"></i> SCAN TO ORDER FOOD ON-SPOT</p>
                            <p class="sub-instructions">Point smartphone camera &rarr; Select dishes & pay via UPI &rarr; Show Flight Ticket ID at counter.</p>
                            <div class="step-pill">✈ Instant Mobile Cantina Order System 🍹</div>
                        </div>
                        <script>
                            window.onload = function() { setTimeout(function(){ window.print(); }, 500); };
                        </script>
                    </body>
                    </html>
                `);
                printWin.document.close();
            });
        }

        generateQR();
    }

    initQRGenerator();
});
