/* ==========================================================================
   THE GREY CANTINA - MENU APPLICATION JS LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------------------------
    // 1. DATASET: Complete Menu Items & Combos
    // ----------------------------------------------------------------------
    const menuItems = [
        // BEVERAGES
        {
            id: 'bev-1',
            name: 'Mango meets Mirchi',
            category: 'beverage',
            diet: 'veg',
            price: 49,
            spice: '🌶️ Sweet & Spicy',
            sealTag: 'WELCOME DRINK',
            tagline: 'Where sweet says "Hola!" to spice',
            description: 'Vibrant, non-alcoholic beverage that delivers a perfect balance of tropical sweetness and an invigorating spicy kick.',
            image: 'assets/mango_mirchi.png',
            origin: 'Dubai Transit Special'
        },
        // STARTERS
        {
            id: 'star-1',
            name: 'Nacho Guac',
            category: 'starter',
            diet: 'veg',
            price: 99,
            spice: '🌿 Fresh Mild',
            sealTag: 'STARTER',
            tagline: 'Amor at first dip!',
            description: 'Crispy, golden tortilla chips paired with house-made guacamole—crafted from ripe avocados, fresh lime, crisp red onions, tomatoes, and cilantro for the ultimate crunchy bite.',
            image: 'assets/nacho_guac.png',
            origin: 'Benito Juárez Airport'
        },
        {
            id: 'star-2',
            name: 'Melon Felon',
            category: 'starter',
            diet: 'veg',
            price: 49,
            spice: '🌶️ Tajín Zing',
            sealTag: 'STARTER',
            tagline: 'Sweet watermelon salad that\'s dressed to impress',
            description: 'Crisp watermelon cubes tossed with fresh mint, citrusy lime juice, and a vibrant dust of chili-lime Tajín seasoning.',
            image: 'assets/melon_felon.png',
            origin: 'Benito Juárez Airport'
        },
        {
            id: 'star-3',
            name: 'Esquites',
            category: 'starter',
            diet: 'veg',
            price: 25,
            spice: '🌶️ Smoked Tang',
            sealTag: 'STARTER',
            tagline: 'Sweet Corn Senorita - Love in Every Spoonful!',
            description: 'Smoked sweet corn kernels cut fresh from the cob, tossed in a creamy, tangy sauce with lime juice. Finished with crumbled cheese and chili powder.',
            image: 'assets/esquites.png',
            origin: 'Benito Juárez Airport'
        },
        {
            id: 'star-4',
            name: 'Huevos Aguachile',
            category: 'starter',
            diet: 'egg',
            price: 19,
            spice: '🌶️🌶️ Egg-stra Spicy',
            sealTag: 'STARTER',
            tagline: 'Egg-stra spicy, Egg-stra nice',
            description: 'A bold, high-protein Mexican dish featuring tender boiled eggs marinated in a zesty, citrusy, and spicy blend of fresh lime juice, serrano peppers, cilantro, and red onion.',
            image: 'assets/huevos_aguachile.png',
            origin: 'Benito Juárez Airport'
        },
        // MAINS
        {
            id: 'main-1',
            name: 'Arroz Rojo Mojo',
            category: 'main',
            diet: 'veg',
            price: 79,
            spice: '🌶️ Warm Mojo',
            sealTag: 'MAIN COURSE',
            tagline: 'A treasure chest of Mexican goodness',
            description: 'Fragrant rice cooked in a rich, house-made red mojo sauce featuring roasted red peppers, garlic, and a blend of warm spices. A savory side with garlic zest.',
            image: 'assets/arroz_rojo.png',
            origin: 'Benito Juárez Airport'
        },
        {
            id: 'main-2',
            name: 'Chick-In Biryani',
            category: 'main',
            diet: 'non-veg',
            price: 99,
            spice: '🌶️🌶️ Bold Spiced',
            sealTag: 'MAIN COURSE',
            tagline: 'Flavory, aromatic spiced biryani perfection',
            description: 'Tender chicken marinated in house spices and layered with long-grain basmati rice.',
            image: 'assets/biryani.png',
            origin: 'Namma Fusion Kitchen'
        },
        {
            id: 'main-3',
            name: 'Bisi Bae-le Bath',
            category: 'main',
            diet: 'veg',
            price: 79,
            spice: '🌶️ Desi Warmth',
            sealTag: 'MAIN COURSE',
            tagline: 'Karnataka\'s heartthrob meets Mexican warmth',
            description: 'Spiced lentil rice cooked with vegetables and ghee, infused with warm aromatic spices.',
            image: 'assets/bisi_bele_bath.png',
            origin: 'Namma Fusion Kitchen'
        },
        {
            id: 'main-4',
            name: 'Methi / Pala-King Paratha',
            category: 'main',
            diet: 'veg',
            price: 49,
            spice: '🌿 Buttery Herb',
            sealTag: 'MAIN COURSE',
            tagline: 'King of Parathas!',
            description: 'Fresh fenugreek or spinach layered flatbread grilled golden with butter.',
            image: 'assets/paratha.png',
            origin: 'Namma Fusion Kitchen'
        },
        {
            id: 'main-5',
            name: 'Santhosh\'s Desi Chicken',
            category: 'main',
            diet: 'non-veg',
            price: 89,
            spice: '🌶️🌶️ Rustic Spicy',
            sealTag: 'MAIN COURSE',
            tagline: 'Rustic desi chicken curry with bold spices',
            description: 'Slow-cooked chicken in a rich, onion-tomato gravy packed with authentic local spices.',
            image: 'assets/desi_chicken.png',
            origin: 'Namma Fusion Kitchen'
        },
        // DESSERTS
        {
            id: 'des-1',
            name: 'Flan-tastic Ginnu',
            category: 'dessert',
            diet: 'egg',
            price: 59,
            spice: '🍯 Sweet Caramel',
            sealTag: 'DESSERT',
            tagline: 'Born in India, trained in Mexico',
            description: 'Velvety, dense custard infused with premium vanilla bean extract, inverted to release a deeply caramelized, sweet syrup coating.',
            image: 'assets/flan_ginnu.png',
            origin: 'Benito Juárez Airport'
        },
        {
            id: 'des-2',
            name: 'Arroz Con Leche',
            category: 'dessert',
            diet: 'veg',
            price: 59,
            spice: '🍂 Cinnamon Kiss',
            sealTag: 'DESSERT',
            tagline: 'Rice to Romance, Cinnamon kiss in every bite',
            description: 'A comforting, traditional Mexican-style rice pudding infused with cinnamon sticks and finished with a dusting of ground cinnamon.',
            image: 'assets/arroz_con_leche.png',
            origin: 'Benito Juárez Airport'
        }
    ];

    const comboOffers = [
        {
            id: 'combo-1',
            name: 'Bisi Bae Combo',
            price: 185,
            items: ['Bisi Bae-le Bath', 'Melon Felon', 'Any Dessert'],
            tagline: 'Comforting & Sweet Fusion'
        },
        {
            id: 'combo-2',
            name: 'Sweet & Smoked Combo',
            price: 149,
            items: ['Arroz Con Leche', 'Esquites', 'Any Dessert'],
            tagline: 'Sweet Corn & Cinnamon Fiesta'
        },
        {
            id: 'combo-3',
            name: 'Santhosh\'s Feast Combo',
            price: 199,
            items: ['Chick-In Biryani', 'Santhosh\'s Desi Chicken', 'H. Aguachile'],
            tagline: 'High-Protein Mexican & Desi Power Combo'
        },
        {
            id: 'combo-4',
            name: 'Paratha Power Combo',
            price: 125,
            items: ['Methi / Pala-King Paratha', 'H. Aguachile', 'Any Dessert'],
            tagline: 'Vegetable & Egg Paratha Treat'
        }
    ];

    const gamePrizes = [
        { title: "🎁 Free Dessert Voucher!", desc: "Lucky Winner #1: You won a complimentary Flan-tastic Ginnu or Arroz Con Leche!" },
        { title: "🍹 Welcome Drink Refill!", desc: "Lucky Winner #2: Enjoy a second round of Mango meets Mirchi on us!" },
        { title: "🌮 Free Nacho Guac Portion!", desc: "Lucky Winner #3: Bonus side of crispy tortilla chips & fresh guacamole!" },
        { title: "🎟️ VIP Cantina Boarding Upgrade!", desc: "Lucky Winner #4: Priority seating & chef's special table treat at venue!" },
        { title: "🌶️ Mexican Spice Goodie Bag!", desc: "Lucky Winner #5: Exclusive spice blend sample to take home!" }
    ];

    // State Variables
    let currentCategory = 'all';
    let currentDiet = 'all';
    let tray = [];
    let claimedWinnersCount = parseInt(localStorage.getItem('cantina_winners_count') || '0', 10);
    const MAX_LUCKY_WINNERS = 12;

    const UPI_ID = '8792404157@ybl';

    // DOM Elements
    const beverageGrid = document.getElementById('beverageGrid');
    const startersGrid = document.getElementById('startersGrid');
    const mainsGrid = document.getElementById('mainsGrid');
    const dessertsGrid = document.getElementById('dessertsGrid');
    const comboGrid = document.getElementById('comboGrid');

    const categoryTabs = document.querySelectorAll('.cat-tab');
    const dietBtns = document.querySelectorAll('.diet-btn');

    const openTrayBtn = document.getElementById('openTrayBtn');
    const closeTrayBtn = document.getElementById('closeTrayBtn');
    const trayDrawer = document.getElementById('trayDrawer');
    const trayOverlay = document.getElementById('trayOverlay');
    const trayItemsList = document.getElementById('trayItemsList');
    const emptyTrayMsg = document.getElementById('emptyTrayMsg');
    const trayTotalAmount = document.getElementById('trayTotalAmount');
    const trayCountBadge = document.getElementById('trayCountBadge');
    const progressBarFill = document.getElementById('progressBarFill');
    const progressStatusText = document.getElementById('progressStatusText');
    const progressTip = document.getElementById('progressTip');
    const checkoutPreorderBtn = document.getElementById('checkoutPreorderBtn');

    const qrModalOverlay = document.getElementById('qrModalOverlay');
    const closeQrModalBtn = document.getElementById('closeQrModalBtn');
    const modalQrOutput = document.getElementById('modalQrOutput');
    const modalPassDetails = document.getElementById('modalPassDetails');
    const generateQrBtn = document.getElementById('generateQrBtn');

    const custNameInput = document.getElementById('custNameInput');
    const custEmailInput = document.getElementById('custEmailInput');
    const gpayDeepLink = document.getElementById('gpayDeepLink');
    const copyUpiBtn = document.getElementById('copyUpiBtn');
    const confirmPaymentBtn = document.getElementById('confirmPaymentBtn');

    // Game Simulator Modal Elements (Optional on customer page)
    const playGameSimBtn = document.getElementById('playGameSimBtn');
    const gameModalOverlay = document.getElementById('gameModalOverlay');
    const closeGameModalBtn = document.getElementById('closeGameModalBtn');
    const heartsGrid = document.getElementById('heartsGrid');
    const gameResultBox = document.getElementById('gameResultBox');
    const prizeTitle = document.getElementById('prizeTitle');
    const prizeDesc = document.getElementById('prizeDesc');
    const resetGameSimBtn = document.getElementById('resetGameSimBtn');
    const closeGameDoneBtn = document.getElementById('closeGameDoneBtn');

    // ----------------------------------------------------------------------
    // RENDER FUNCTIONS
    // ----------------------------------------------------------------------
    function getDietIcon(diet) {
        if (diet === 'veg') return '<span class="diet-icon veg-icon" title="Vegetarian"></span>';
        if (diet === 'egg') return '<span class="diet-icon egg-icon" title="Contains Egg"></span>';
        if (diet === 'non-veg') return '<span class="diet-icon nonveg-icon" title="Non-Vegetarian"></span>';
        return '';
    }

    function getItemTrayQty(id) {
        const found = tray.find(t => t.id === id);
        return found ? found.qty : 0;
    }

    function createDishCardHTML(item) {
        const qty = getItemTrayQty(item.id);

        return `
            <div class="dish-card" data-id="${item.id}" data-category="${item.category}" data-diet="${item.diet}">
                <div class="card-image-wrap">
                    <img src="${item.image}" alt="${item.name}" class="dish-img">
                    <div class="card-image-overlay"></div>
                    <span class="wax-seal-badge"><i class="fa-solid fa-stamp"></i> ${item.sealTag}</span>
                    <span class="dish-diet-badge">${getDietIcon(item.diet)}</span>
                    <span class="spice-meter">${item.spice}</span>
                </div>
                <div class="dish-content">
                    <div class="dish-header-row">
                        <h4 class="dish-title">${item.name}</h4>
                        <span class="dish-price">₹${item.price}</span>
                    </div>
                    <div class="dish-tagline">"${item.tagline}"</div>
                    <p class="dish-description">${item.description}</p>
                    <div class="dish-action-row">
                        <span class="origin-tag"><i class="fa-solid fa-plane"></i> ${item.origin}</span>
                        ${qty > 0 ? `
                            <div class="qty-controls">
                                <button class="qty-btn" onclick="changeTrayQty('${item.id}', -1)">-</button>
                                <span>${qty}</span>
                                <button class="qty-btn" onclick="changeTrayQty('${item.id}', 1)">+</button>
                            </div>
                        ` : `
                            <button class="add-tray-btn" onclick="addToTray('${item.id}')">
                                <i class="fa-solid fa-plus"></i> Add to Tray
                            </button>
                        `}
                    </div>
                </div>
            </div>
        `;
    }

    function createComboCardHTML(combo) {
        const qty = getItemTrayQty(combo.id);

        return `
            <div class="combo-card">
                <div class="wax-seal-graphic">
                    <i class="fa-solid fa-certificate"></i>
                </div>
                <h4 class="combo-title">${combo.name}</h4>
                <ul class="combo-items-list">
                    ${combo.items.map(it => `<li><i class="fa-solid fa-check" style="color: var(--gold-primary); font-size:0.75rem;"></i> ${it}</li>`).join('')}
                </ul>
                <div class="combo-price-tag">Rs.${combo.price}</div>
                ${qty > 0 ? `
                    <div class="qty-controls" style="width:100%; justify-content:center;">
                        <button class="qty-btn" onclick="changeTrayQty('${combo.id}', -1)">-</button>
                        <span style="padding: 0 0.5rem;">${qty} Combo In Tray</span>
                        <button class="qty-btn" onclick="changeTrayQty('${combo.id}', 1)">+</button>
                    </div>
                ` : `
                    <button class="add-tray-btn" onclick="addComboToTray('${combo.id}')" style="width: 100%; justify-content: center;">
                        <i class="fa-solid fa-plus"></i> Add Combo to Tray
                    </button>
                `}
            </div>
        `;
    }

    function renderMenu() {
        if (!beverageGrid || !startersGrid || !mainsGrid || !dessertsGrid) return;

        const filtered = menuItems.filter(item => {
            const matchesCategory = currentCategory === 'all' || item.category === currentCategory || (currentCategory === 'combo');
            const matchesDiet = currentDiet === 'all' || item.diet === currentDiet;
            return matchesCategory && matchesDiet;
        });

        const beverages = filtered.filter(i => i.category === 'beverage');
        const starters = filtered.filter(i => i.category === 'starter');
        const mains = filtered.filter(i => i.category === 'main');
        const desserts = filtered.filter(i => i.category === 'dessert');

        beverageGrid.innerHTML = beverages.map(createDishCardHTML).join('');
        startersGrid.innerHTML = starters.map(createDishCardHTML).join('');
        mainsGrid.innerHTML = mains.map(createDishCardHTML).join('');
        dessertsGrid.innerHTML = desserts.map(createDishCardHTML).join('');

        const combosSection = document.getElementById('combosSection');
        if (combosSection) {
            if (currentCategory === 'all' || currentCategory === 'combo') {
                comboGrid.innerHTML = comboOffers.map(createComboCardHTML).join('');
                combosSection.style.display = 'block';
            } else {
                combosSection.style.display = 'none';
            }
        }
    }

    // TRAY BASKET & CALCULATION LOGIC
    window.addToTray = function(itemId) {
        const item = menuItems.find(i => i.id === itemId);
        if (!item) return;

        const existing = tray.find(t => t.id === item.id);
        if (existing) { existing.qty += 1; }
        else { tray.push({ id: item.id, name: item.name, price: item.price, qty: 1 }); }
        updateTrayUI();
        renderMenu();
    };

    window.addComboToTray = function(comboId) {
        const combo = comboOffers.find(c => c.id === comboId);
        if (!combo) return;

        const existing = tray.find(t => t.id === combo.id);
        if (existing) { existing.qty += 1; }
        else { tray.push({ id: combo.id, name: combo.name, price: combo.price, qty: 1 }); }
        updateTrayUI();
        renderMenu();
    };

    window.changeTrayQty = function(id, delta) {
        const index = tray.findIndex(t => t.id === id);
        if (index === -1) return;

        tray[index].qty += delta;
        if (tray[index].qty <= 0) { tray.splice(index, 1); }
        updateTrayUI();
        renderMenu();
    };

    function updateTrayUI() {
        if (!trayCountBadge || !trayTotalAmount) return;

        const totalItemsCount = tray.reduce((sum, i) => sum + i.qty, 0);
        const totalPrice = tray.reduce((sum, i) => sum + (i.price * i.qty), 0);

        trayCountBadge.textContent = totalItemsCount;
        trayTotalAmount.textContent = `₹${totalPrice}`;

        const goal = 150;
        const percent = Math.min(100, Math.round((totalPrice / goal) * 100));
        if (progressBarFill) progressBarFill.style.width = `${percent}%`;
        if (progressStatusText) progressStatusText.textContent = `₹${totalPrice} / ₹${goal}`;

        if (progressTip) {
            if (totalPrice >= goal) {
                if (claimedWinnersCount < MAX_LUCKY_WINNERS) {
                    progressTip.innerHTML = `<span style="color: var(--veg-color); font-weight: bold;"><i class="fa-solid fa-circle-check"></i> You are Lucky Winner #${claimedWinnersCount + 1} of 12! Game Pass Unlocked!</span>`;
                } else {
                    progressTip.innerHTML = '<span style="color: var(--gold-primary); font-weight: bold;"><i class="fa-solid fa-heart-crack"></i> 12 Lucky Winners Claimed! Better Luck Next Time!</span>';
                }
            } else {
                progressTip.textContent = `Add ₹${goal - totalPrice} more to enter 12 Lucky Winners game!`;
            }
        }

        if (tray.length === 0) {
            if (emptyTrayMsg) emptyTrayMsg.style.display = 'block';
            if (trayItemsList) trayItemsList.innerHTML = '';
        } else {
            if (emptyTrayMsg) emptyTrayMsg.style.display = 'none';
            if (trayItemsList) {
                trayItemsList.innerHTML = tray.map(item => `
                    <div class="tray-item-row">
                        <div class="tray-item-info">
                            <h4>${item.name}</h4>
                            <span>₹${item.price * item.qty} (₹${item.price} each)</span>
                        </div>
                        <div class="qty-controls">
                            <button class="qty-btn" onclick="changeTrayQty('${item.id}', -1)">-</button>
                            <span>${item.qty}</span>
                            <button class="qty-btn" onclick="changeTrayQty('${item.id}', 1)">+</button>
                        </div>
                    </div>
                `).join('');
            }
        }
    }

    function openTrayDrawer() {
        if (trayDrawer) trayDrawer.classList.add('active');
        if (trayOverlay) trayOverlay.classList.add('active');
    }

    function closeTrayDrawer() {
        if (trayDrawer) trayDrawer.classList.remove('active');
        if (trayOverlay) trayOverlay.classList.remove('active');
    }

    if (openTrayBtn) openTrayBtn.addEventListener('click', openTrayDrawer);
    if (closeTrayBtn) closeTrayBtn.addEventListener('click', closeTrayDrawer);
    if (trayOverlay) trayOverlay.addEventListener('click', closeTrayDrawer);

    // ----------------------------------------------------------------------
    // BREAK MY HEART MINI-GAME SIMULATOR (SAFE NULL CHECKS)
    // ----------------------------------------------------------------------
    function renderInteractiveHearts() {
        if (!heartsGrid) return;
        heartsGrid.innerHTML = '';
        if (gameResultBox) gameResultBox.style.display = 'none';

        for (let i = 1; i <= 12; i++) {
            const heartBtn = document.createElement('button');
            heartBtn.className = 'glass-heart-btn';
            heartBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
            heartBtn.setAttribute('title', 'Click to smash heart!');

            heartBtn.addEventListener('click', () => {
                if (heartBtn.classList.contains('smashed')) return;

                heartBtn.classList.add('smashed');
                heartBtn.innerHTML = '<i class="fa-solid fa-heart-crack"></i>';

                if (claimedWinnersCount < MAX_LUCKY_WINNERS) {
                    claimedWinnersCount++;
                    localStorage.setItem('cantina_winners_count', claimedWinnersCount.toString());

                    const randomPrize = gamePrizes[Math.floor(Math.random() * gamePrizes.length)];
                    if (prizeTitle) prizeTitle.innerHTML = `<span style="color: var(--gold-primary);">Lucky Winner #${claimedWinnersCount} of 12! 🎉</span><br>${randomPrize.title}`;
                    if (prizeDesc) prizeDesc.textContent = randomPrize.desc;
                } else {
                    if (prizeTitle) prizeTitle.innerHTML = '<span style="color: var(--mexican-red);">Better Luck Next Time! 🍀</span>';
                    if (prizeDesc) prizeDesc.textContent = 'All 12 lucky surprise chits have been claimed for today!';
                }
                if (gameResultBox) gameResultBox.style.display = 'block';
                updateTrayUI();
            });

            heartsGrid.appendChild(heartBtn);
        }
    }

    if (playGameSimBtn) {
        playGameSimBtn.addEventListener('click', () => {
            renderInteractiveHearts();
            if (gameModalOverlay) gameModalOverlay.classList.add('active');
        });
    }

    if (closeGameModalBtn) closeGameModalBtn.addEventListener('click', () => { if (gameModalOverlay) gameModalOverlay.classList.remove('active'); });
    if (closeGameDoneBtn) closeGameDoneBtn.addEventListener('click', () => { if (gameModalOverlay) gameModalOverlay.classList.remove('active'); });
    if (resetGameSimBtn) resetGameSimBtn.addEventListener('click', renderInteractiveHearts);

    // ----------------------------------------------------------------------
    // PRE-ORDER & INSTANT UPI PAYMENT MODAL
    // ----------------------------------------------------------------------
    const orderChannel = window.BroadcastChannel ? new BroadcastChannel('cantina_orders_channel') : null;

    function generatePreorderPass() {
        if (!modalQrOutput) return;
        modalQrOutput.innerHTML = '';
        const totalPrice = tray.reduce((sum, i) => sum + (i.price * i.qty), 0);
        const orderId = `#GC-${Math.floor(1000 + Math.random() * 9000)}`;
        const gameUnlocked = totalPrice >= 150 && claimedWinnersCount < MAX_LUCKY_WINNERS;

        const upiUri = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=The+Grey+Cantina&am=${totalPrice || 49}&cu=INR&tn=${encodeURIComponent('PreOrder ' + orderId)}`;

        if (gpayDeepLink) {
            gpayDeepLink.setAttribute('href', upiUri);
        }

        if (window.QRCode) {
            new QRCode(modalQrOutput, {
                text: upiUri,
                width: 170,
                height: 170,
                colorDark : "#0f1117",
                colorLight : "#ffffff",
                correctLevel : QRCode.CorrectLevel.H
            });
        } else {
            modalQrOutput.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=170x170&data=${encodeURIComponent(upiUri)}" alt="UPI Payment QR">`;
        }

        if (modalPassDetails) {
            modalPassDetails.innerHTML = `
                <div style="font-weight: 800; margin-bottom: 0.25rem;">Flight Ticket ID: ${orderId}</div>
                <div>Amount Payable via UPI: <strong style="color: var(--gold-primary); font-size:1.1rem;">₹${totalPrice}</strong></div>
                ${gameUnlocked ? `<div style="color: #2a9d8f; font-weight: bold; margin-top: 0.25rem;"><i class="fa-solid fa-gift"></i> Lucky Winner #${claimedWinnersCount + 1} of 12! Game Reward Unlocked!</div>` : '<div style="color: var(--text-muted); font-size:0.8rem; margin-top: 0.25rem;">Better Luck Next Time for Break My Heart Game!</div>'}
            `;
        }

        if (qrModalOverlay) qrModalOverlay.classList.add('active');
    }

    if (confirmPaymentBtn) {
        confirmPaymentBtn.addEventListener('click', () => {
            const name = (custNameInput && custNameInput.value.trim()) || 'Guest Customer';
            const email = (custEmailInput && custEmailInput.value.trim()) || 'swapnithagowda@gmail.com';

            const totalPrice = tray.reduce((sum, i) => sum + (i.price * i.qty), 0);
            const orderId = `#GC-${Math.floor(1000 + Math.random() * 9000)}`;
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const gameUnlocked = totalPrice >= 150 && claimedWinnersCount < MAX_LUCKY_WINNERS;

            if (gameUnlocked) {
                claimedWinnersCount++;
                localStorage.setItem('cantina_winners_count', claimedWinnersCount.toString());
            }

            const orderData = {
                id: orderId,
                timestamp: timestamp,
                customerName: name,
                customerEmail: email,
                passType: 'VIP Cantina Pass',
                items: tray.length > 0 ? [...tray] : [{ id: 'bev-welcome', name: 'Welcome Drink (Complimentary)', price: 0, qty: 1 }],
                total: totalPrice,
                gameUnlocked: gameUnlocked,
                status: 'Pending',
                isNew: true
            };

            try {
                const existingOrders = JSON.parse(localStorage.getItem('cantina_orders') || '[]');
                existingOrders.unshift(orderData);
                localStorage.setItem('cantina_orders', JSON.stringify(existingOrders));
            } catch (e) {
                console.error('LocalStorage error:', e);
            }

            fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            }).then(res => res.json()).then(data => {
                console.log('Order synced to server:', data);
            }).catch(err => {
                console.warn('Server offline, fallback to local storage');
            });

            if (orderChannel) {
                orderChannel.postMessage({ type: 'NEW_ORDER', order: orderData });
            }

            alert(`🎉 Payment & Order Confirmed!\n\nTicket ID: ${orderId}\nTotal: ₹${totalPrice}\n\nYour order has been sent to the Admin Control Tower!`);
            if (qrModalOverlay) qrModalOverlay.classList.remove('active');
            tray = [];
            updateTrayUI();
            renderMenu();
        });
    }

    if (copyUpiBtn) {
        copyUpiBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(UPI_ID).then(() => {
                copyUpiBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                setTimeout(() => { copyUpiBtn.innerHTML = '<i class="fa-solid fa-copy"></i> Copy'; }, 2000);
            });
        });
    }

    if (generateQrBtn) generateQrBtn.addEventListener('click', generatePreorderPass);
    if (checkoutPreorderBtn) {
        checkoutPreorderBtn.addEventListener('click', () => {
            closeTrayDrawer();
            generatePreorderPass();
        });
    }

    if (closeQrModalBtn) {
        closeQrModalBtn.addEventListener('click', () => {
            if (qrModalOverlay) qrModalOverlay.classList.remove('active');
        });
    }

    // Filter Listeners
    categoryTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            categoryTabs.forEach(t => t.classList.remove('active'));
            const target = e.currentTarget;
            target.classList.add('active');
            currentCategory = target.getAttribute('data-category');
            renderMenu();
        });
    });

    dietBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            dietBtns.forEach(b => b.classList.remove('active'));
            const target = e.currentTarget;
            target.classList.add('active');
            currentDiet = target.getAttribute('data-diet');
            renderMenu();
        });
    });

    // Initial Execution
    renderMenu();
    updateTrayUI();
});
