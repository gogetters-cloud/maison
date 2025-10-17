// ========================================
// THE MAISON - Luxury Fashion JavaScript
// Inspired by Louis Vuitton Premium Experience
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // State Management
    let favorites = [];
    let cart = [];

    // Load state from localStorage
    loadState();

    // ========================================
    // SIDEBAR MENU
    // ========================================
    const menuBtn = document.getElementById('menuBtn');
    const menuClose = document.getElementById('menuClose');
    const sidebarMenu = document.getElementById('sidebarMenu');
    const menuOverlay = document.getElementById('menuOverlay');

    function openMenu() {
        sidebarMenu.classList.add('active');
        menuOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        sidebarMenu.classList.remove('active');
        menuOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (menuBtn) menuBtn.addEventListener('click', openMenu);
    if (menuClose) menuClose.addEventListener('click', closeMenu);
    if (menuOverlay) menuOverlay.addEventListener('click', closeMenu);

    // Toggle "О нас" section in menu
    const menuAboutLink = document.querySelector('.menu-about');
    const aboutSection = document.getElementById('aboutSection');

    if (menuAboutLink && aboutSection) {
        menuAboutLink.addEventListener('click', (e) => {
            e.preventDefault();
            aboutSection.classList.toggle('active');
        });
    }

    // ========================================
    // FAVORITES SYSTEM
    // ========================================
    const favoriteBtns = document.querySelectorAll('.favorite-btn');

    favoriteBtns.forEach(btn => {
        const productId = btn.dataset.id;

        // Set initial state
        if (favorites.includes(productId)) {
            btn.classList.add('active');
        }

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(productId, btn);
        });
    });

    function toggleFavorite(id, btn) {
        const index = favorites.indexOf(id);

        if (index > -1) {
            favorites.splice(index, 1);
            btn.classList.remove('active');
        } else {
            favorites.push(id);
            btn.classList.add('active');
        }

        saveState();
    }

    // ========================================
    // CART SYSTEM
    // ========================================
    const cartBtn = document.getElementById('cartBtn');
    const cartClose = document.getElementById('cartClose');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartFooter = document.getElementById('cartFooter');

    function openCart() {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (cartBtn) cartBtn.addEventListener('click', openCart);
    if (cartClose) cartClose.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    function updateCartUI() {
        if (cart.length === 0) {
            cartItems.innerHTML = '<p class="empty-cart">Корзина пуста</p>';
            cartFooter.style.display = 'none';
            cartCount.textContent = '0';
        } else {
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;

            let total = 0;
            cartItems.innerHTML = '';

            cart.forEach(item => {
                total += item.price * item.quantity;

                const cartItemDiv = document.createElement('div');
                cartItemDiv.className = 'cart-item';
                cartItemDiv.innerHTML = `
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-info">
                        <h4 class="cart-item-name">${item.name}</h4>
                        <p class="cart-item-price">${item.price.toLocaleString('ru-RU')} ₽</p>
                        <div class="cart-item-quantity">
                            <button class="quantity-btn" data-id="${item.id}" data-action="decrease">−</button>
                            <span class="quantity-value">${item.quantity}</span>
                            <button class="quantity-btn" data-id="${item.id}" data-action="increase">+</button>
                        </div>
                        <button class="remove-item-btn" data-id="${item.id}">Удалить</button>
                    </div>
                `;
                cartItems.appendChild(cartItemDiv);
            });

            // Add event listeners to quantity buttons
            document.querySelectorAll('.quantity-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.dataset.id;
                    const action = btn.dataset.action;
                    updateQuantity(id, action === 'increase' ? 1 : -1);
                });
            });

            // Add event listeners to remove buttons
            document.querySelectorAll('.remove-item-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    removeFromCart(btn.dataset.id);
                });
            });

            cartTotal.textContent = `${total.toLocaleString('ru-RU')} ₽`;
            cartFooter.style.display = 'block';
        }

        saveState();
    }

    function addToCart(id, name, price, image) {
        const existingItem = cart.find(item => item.id === id);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ id, name, price, image, quantity: 1 });
        }

        updateCartUI();
        openCart();
    }

    function updateQuantity(id, change) {
        const item = cart.find(item => item.id === id);

        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                removeFromCart(id);
            } else {
                updateCartUI();
            }
        }
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        updateCartUI();
    }

    // ========================================
    // AI STYLIST CHAT
    // ========================================
    const supportBtn = document.getElementById('supportBtn');
    const chatWidget = document.getElementById('chatWidget');
    const chatOverlay = document.getElementById('chatOverlay');
    const chatClose = document.getElementById('chatClose');
    const chatInput = document.getElementById('chatInput');
    const chatSend = document.getElementById('chatSend');
    const chatMessages = document.getElementById('chatMessages');
    const chatLoading = document.getElementById('chatLoading');

    let conversationHistory = [];

    function openChat() {
        chatWidget.classList.add('active');
        chatOverlay.classList.add('active');
        closeMenu();
    }

    function closeChat() {
        chatWidget.classList.remove('active');
        chatOverlay.classList.remove('active');
    }

    if (supportBtn) supportBtn.addEventListener('click', openChat);
    if (chatClose) chatClose.addEventListener('click', closeChat);

    chatOverlay.addEventListener('click', (e) => {
        if (e.target === chatOverlay) {
            closeChat();
        }
    });

    async function callAI(userMessage) {
        try {
            const response = await fetch('https://api.llm7.io/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: 'gpt-5-chat',
                    messages: [
                        {
                            role: 'system',
                            content: 'Ты - персональный AI-стилист для luxury fashion платформы THE MAISON. Ты эксперт в моде, стиле и трендах. Помогаешь клиентам подбирать образы, советуешь что купить, рассказываешь о трендах. Говори элегантно, профессионально, но дружелюбно. Отвечай на русском языке. Используй эмодзи умеренно для акцентов. Будь кратким - не более 3-4 предложений. НЕ используй markdown форматирование (**, *, `, #). Пиши обычным текстом без специальных символов форматирования.'
                        },
                        ...conversationHistory,
                        {
                            role: 'user',
                            content: userMessage
                        }
                    ],
                    temperature: 0.8,
                    max_tokens: 300
                })
            });

            if (!response.ok) {
                throw new Error('API request failed');
            }

            const data = await response.json();
            // Remove any markdown formatting that might slip through
            let text = data.choices[0].message.content;
            text = text.replace(/\*\*/g, '').replace(/\*/g, '').replace(/`/g, '');
            return text;
        } catch (error) {
            console.error('AI Error:', error);
            return 'Извините, произошла ошибка. Попробуйте позже или свяжитесь с нашей поддержкой.';
        }
    }

    async function sendMessage() {
        const message = chatInput.value.trim();

        if (message && message.length > 0 && message.length <= 500) {
            // Add user message
            const userMessage = document.createElement('div');
            userMessage.className = 'chat-message chat-user';
            userMessage.innerHTML = `<p>${escapeHtml(message)}</p>`;
            chatMessages.appendChild(userMessage);

            // Save to history
            conversationHistory.push({
                role: 'user',
                content: message
            });

            chatInput.value = '';
            chatInput.disabled = true;
            chatSend.disabled = true;
            chatMessages.scrollTop = chatMessages.scrollHeight;

            // Show loading
            chatLoading.style.display = 'block';

            // Get AI response
            const aiResponse = await callAI(message);

            // Hide loading
            chatLoading.style.display = 'none';

            // Add AI message
            const botMessage = document.createElement('div');
            botMessage.className = 'chat-message chat-bot';
            botMessage.innerHTML = `<p>${escapeHtml(aiResponse)}</p>`;
            chatMessages.appendChild(botMessage);

            // Save to history
            conversationHistory.push({
                role: 'assistant',
                content: aiResponse
            });

            // Keep only last 6 messages in history
            if (conversationHistory.length > 6) {
                conversationHistory = conversationHistory.slice(-6);
            }

            chatInput.disabled = false;
            chatSend.disabled = false;
            chatMessages.scrollTop = chatMessages.scrollHeight;
            chatInput.focus();
        } else if (message.length > 500) {
            alert('Сообщение слишком длинное (максимум 500 символов)');
        }
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    if (chatSend) chatSend.addEventListener('click', sendMessage);
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !chatInput.disabled) {
                sendMessage();
            }
        });
    }

    // ========================================
    // COLLECTION CARDS HOVER EFFECT
    // ========================================
    const collectionCards = document.querySelectorAll('.collection-card');

    collectionCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.classList.add('hovered');
        });

        card.addEventListener('mouseleave', () => {
            card.classList.remove('hovered');
        });
    });

    // ========================================
    // PRODUCT CARDS HOVER EFFECT
    // ========================================
    const productCards = document.querySelectorAll('.luxury-product-card');

    productCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.classList.add('hovered');
        });

        card.addEventListener('mouseleave', () => {
            card.classList.remove('hovered');
        });
    });

    // ========================================
    // CONTACT BUTTON DEMO
    // ========================================
    const contactBtn = document.querySelector('.contact-btn');
    if (contactBtn) {
        contactBtn.addEventListener('click', () => {
            alert('Демо-версия\n\nВ полной версии здесь будет форма обратной связи или откроется чат с поддержкой.');
        });
    }

    // ========================================
    // PROFILE BUTTON DEMO
    // ========================================
    const profileBtns = document.querySelectorAll('.icon-btn[title="Профиль"]');
    profileBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            alert('Демо-версия: Личный кабинет\n\n✓ Ваш профиль\n✓ История заказов\n✓ Сохраненные адреса\n✓ Настройки аккаунта\n\nВ полной версии здесь будет полноценный личный кабинет.');
        });
    });

    // ========================================
    // FAVORITES BUTTON IN HEADER DEMO
    // ========================================
    const favoritesHeaderBtn = document.querySelectorAll('.icon-btn[title="Избранное"]');
    favoritesHeaderBtn.forEach(btn => {
        btn.addEventListener('click', () => {
            const count = favorites.length;
            if (count === 0) {
                alert('Избранное пустое\n\nДобавьте товары в избранное, нажав на ❤️ на карточках товаров.');
            } else {
                alert(`В избранном: ${count} ${count === 1 ? 'товар' : 'товара(ов)'}\n\nВ полной версии здесь откроется список всех избранных товаров.`);
            }
        });
    });

    // ========================================
    // SMOOTH SCROLL FOR ANCHOR LINKS
    // ========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');

            // Don't prevent default for actual ID links
            if (href !== '#' && document.querySelector(href)) {
                e.preventDefault();

                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // ========================================
    // LOCAL STORAGE
    // ========================================
    function saveState() {
        try {
            localStorage.setItem('maisonFavorites', JSON.stringify(favorites));
            localStorage.setItem('maisonCart', JSON.stringify(cart));
        } catch (e) {
            console.error('Error saving to localStorage:', e);
        }
    }

    function loadState() {
        try {
            const savedFavorites = localStorage.getItem('maisonFavorites');
            const savedCart = localStorage.getItem('maisonCart');

            if (savedFavorites) {
                const parsed = JSON.parse(savedFavorites);
                if (Array.isArray(parsed)) {
                    favorites = parsed;
                }
            }

            if (savedCart) {
                const parsed = JSON.parse(savedCart);
                if (Array.isArray(parsed)) {
                    cart = parsed.filter(item =>
                        item &&
                        typeof item.id === 'string' &&
                        typeof item.name === 'string' &&
                        typeof item.price === 'number' &&
                        typeof item.quantity === 'number' &&
                        item.quantity > 0
                    );
                }
            }
        } catch (e) {
            console.error('Error loading from localStorage:', e);
            favorites = [];
            cart = [];
        }
    }

    // ========================================
    // INITIALIZE
    // ========================================
    updateCartUI();

    // Add subtle parallax effect to background blobs
    let ticking = false;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrolled = window.pageYOffset;
                const blobs = document.querySelectorAll('.bg-blob');

                blobs.forEach((blob, index) => {
                    const speed = index === 0 ? 0.3 : 0.5;
                    const yPos = -(scrolled * speed);
                    blob.style.transform = `translateY(${yPos}px)`;
                });

                ticking = false;
            });

            ticking = true;
        }
    });

    // Add entrance animation for collections on page load
    setTimeout(() => {
        const cards = document.querySelectorAll('.collection-card, .luxury-product-card');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';

                requestAnimationFrame(() => {
                    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                });
            }, index * 50);
        });
    }, 100);

    // ========================================
    // CHAT NOTIFICATION POPUP
    // ========================================
    const chatNotification = document.getElementById('chatNotification');
    const notificationClose = document.getElementById('notificationClose');

    // Show notification after 3 seconds
    setTimeout(() => {
        const hasSeenNotification = sessionStorage.getItem('chatNotificationSeen');
        if (!hasSeenNotification) {
            chatNotification.classList.add('show');
        }
    }, 3000);

    // Hide notification after 10 seconds
    setTimeout(() => {
        chatNotification.classList.remove('show');
    }, 13000);

    // Click on notification opens chat
    if (chatNotification) {
        chatNotification.addEventListener('click', (e) => {
            if (e.target !== notificationClose) {
                openChat();
                chatNotification.classList.remove('show');
                sessionStorage.setItem('chatNotificationSeen', 'true');
            }
        });
    }

    // Close button
    if (notificationClose) {
        notificationClose.addEventListener('click', (e) => {
            e.stopPropagation();
            chatNotification.classList.remove('show');
            sessionStorage.setItem('chatNotificationSeen', 'true');
        });
    }

    // ========================================
    // AI STYLIST - SHORT INSIGHTS ON CLICK
    // ========================================
    const aiStylistBtns = document.querySelectorAll('.ai-stylist-btn');

    async function generateQuickInsights(capsuleId) {
        // Find the capsule section
        const capsuleSection = document.querySelector(`[data-capsule="${capsuleId}"]`);
        if (!capsuleSection) return null;

        // Get capsule title
        const capsuleTitle = capsuleSection.querySelector('.capsule-main-title')?.textContent || 'Коллекция';

        // Get all products in the capsule
        const products = [];
        const productCards = capsuleSection.querySelectorAll('.luxury-product-card');

        productCards.forEach(card => {
            const name = card.querySelector('.product-name')?.textContent || '';
            const price = card.querySelector('.product-price')?.textContent || '';
            if (name && price) {
                products.push({ name, price });
            }
        });

        if (products.length === 0) return null;

        // Build prompt for AI - request short, valuable text
        const productList = products.map((p, i) => `${i + 1}. ${p.name}`).join('\n');
        const prompt = `Ты эксперт по моде и роскоши. Проанализируй коллекцию "${capsuleTitle}" с товарами:

${productList}

Напиши КОРОТКОЕ описание капсулы в 4-5 предложениях. Дай главное:
- Для кого эта коллекция и какой образ
- Ключевые предметы
- С чем носить
- Главную фишку капсулы

ВАЖНО:
- МАКСИМУМ 4-5 предложений - коротко и по делу
- БЕЗ эмодзи
- БЕЗ заголовков и разделений
- БЕЗ markdown форматирования
- НЕ задавай вопросов в конце
- НЕ упоминай цены
- Называй конкретные товары из списка
- Элегантный, профессиональный, но лаконичный тон`;

        try {
            const response = await fetch('https://api.llm7.io/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: 'gpt-5-chat',
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 250
                })
            });

            if (!response.ok) {
                throw new Error('AI request failed');
            }

            const data = await response.json();
            let text = data.choices[0].message.content;

            // Clean up any markdown that might slip through
            text = text.replace(/\*\*/g, '').replace(/\*/g, '').replace(/`/g, '').replace(/#/g, '');

            return text;
        } catch (error) {
            console.error('AI Error:', error);
            return null;
        }
    }

    // Handle button clicks
    aiStylistBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
            const capsuleId = btn.dataset.capsuleId;
            const insightsContainer = document.querySelector(`[data-capsule-insights="${capsuleId}"]`);
            const loadingEl = insightsContainer.querySelector('.insights-loading');
            const gridEl = insightsContainer.querySelector('.insights-grid');

            // If already open, close it
            if (insightsContainer.classList.contains('active')) {
                insightsContainer.classList.remove('active');
                loadingEl.classList.remove('active');
                gridEl.innerHTML = '';
                btn.querySelector('.ai-btn-text').textContent = 'Получить рекомендации';
                return;
            }

            // Open and show loading
            insightsContainer.classList.add('active');
            loadingEl.classList.add('active');
            btn.querySelector('.ai-btn-text').textContent = 'Скрыть рекомендации';

            // Smooth scroll
            setTimeout(() => {
                insightsContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 300);

            // Generate insights
            const insightsText = await generateQuickInsights(capsuleId);

            loadingEl.classList.remove('active');

            if (insightsText) {
                // Display as plain text paragraphs
                const paragraphs = insightsText.split('\n\n').filter(p => p.trim());
                gridEl.innerHTML = paragraphs.map(p => `<p>${p.trim()}</p>`).join('');
            } else {
                gridEl.innerHTML = '<p style="text-align: center; color: var(--gray-600);">Не удалось загрузить рекомендации</p>';
            }
        });
    });

    // ========================================
    // AI WARDROBE
    // ========================================
    const wardrobeBtn = document.getElementById('wardrobeBtn');
    const wardrobeOverlay = document.getElementById('wardrobeOverlay');
    const wardrobeModal = document.getElementById('wardrobeModal');
    const wardrobeClose = document.getElementById('wardrobeClose');
    const itemDescription = document.getElementById('itemDescription');
    const wardrobeSubmit = document.getElementById('wardrobeSubmit');
    const wardrobeLoading = document.getElementById('wardrobeLoading');
    const wardrobeRecommendations = document.getElementById('wardrobeRecommendations');
    const recommendationsGrid = document.getElementById('recommendationsGrid');

    function openWardrobe() {
        wardrobeModal.classList.add('active');
        wardrobeOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeWardrobe() {
        wardrobeModal.classList.remove('active');
        wardrobeOverlay.classList.remove('active');
        document.body.style.overflow = '';
        // Reset form
        itemDescription.value = '';
        wardrobeRecommendations.style.display = 'none';
        recommendationsGrid.innerHTML = '';
    }

    if (wardrobeBtn) wardrobeBtn.addEventListener('click', openWardrobe);
    if (wardrobeClose) wardrobeClose.addEventListener('click', closeWardrobe);
    if (wardrobeOverlay) wardrobeOverlay.addEventListener('click', closeWardrobe);

    // Collect all products from the page
    function getAllProducts() {
        const products = [];
        const productCards = document.querySelectorAll('.luxury-product-card');

        productCards.forEach((card, index) => {
            const name = card.querySelector('.product-name')?.textContent?.trim() || '';
            const price = card.querySelector('.product-price')?.textContent?.trim() || '';
            const image = card.querySelector('.product-image')?.src || '';
            const link = card.href || '';

            if (name) {
                products.push({
                    id: index + 1,
                    name,
                    price,
                    image,
                    link
                });
            }
        });

        return products;
    }

    // Submit wardrobe request
    if (wardrobeSubmit) {
        wardrobeSubmit.addEventListener('click', async () => {
            const description = itemDescription.value.trim();

            // Validate input
            if (!description) {
                alert('Опишите вашу вещь');
                return;
            }

            // Show loading
            wardrobeLoading.style.display = 'block';
            wardrobeSubmit.disabled = true;
            wardrobeRecommendations.style.display = 'none';
            recommendationsGrid.innerHTML = '';

            try {
                // Get all products
                const allProducts = getAllProducts();
                const productList = allProducts.map((p, i) => `${i + 1}. ${p.name}`).join('\n');

                // Build message
                const messages = [{
                    role: 'user',
                    content: `Описание вещи клиента: "${description}"\n\nВот наш каталог товаров:\n\n${productList}\n\nПодбери 2-3 товара из каталога, которые отлично сочетаются с описанной вещью. Верни ТОЛЬКО JSON массив в формате:\n[{"id": номер, "reason": "краткое объяснение почему подходит (1 предложение)"}]\n\nНЕ пиши ничего кроме JSON. Обязательно используй только товары из списка выше.`
                }];

                // Call API
                const response = await fetch('https://api.llm7.io/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        model: 'gemini-2.5-flash-lite',
                        messages: messages,
                        temperature: 0.7,
                        max_tokens: 500
                    })
                });

                if (!response.ok) {
                    throw new Error('API request failed');
                }

                const data = await response.json();
                let responseText = data.choices[0].message.content.trim();

                // Try to parse JSON
                let recommendations = [];
                try {
                    // Clean up response - extract JSON if wrapped in markdown
                    responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
                    recommendations = JSON.parse(responseText);
                } catch (e) {
                    console.error('Failed to parse JSON:', responseText);
                    throw new Error('Не удалось получить рекомендации');
                }

                // Hide loading
                wardrobeLoading.style.display = 'none';
                wardrobeSubmit.disabled = false;

                // Show recommendations
                if (recommendations && recommendations.length > 0) {
                    wardrobeRecommendations.style.display = 'block';
                    recommendationsGrid.innerHTML = '';

                    recommendations.forEach(rec => {
                        const product = allProducts.find(p => p.id === rec.id);
                        if (product) {
                            const card = document.createElement('a');
                            card.className = 'recommendation-card';
                            card.href = product.link;
                            card.target = '_blank';
                            card.rel = 'noopener noreferrer';
                            card.innerHTML = `
                                <img src="${product.image}" alt="${product.name}" class="recommendation-image">
                                <div class="recommendation-info">
                                    <div class="recommendation-name">${product.name}</div>
                                    <div class="recommendation-reason">${rec.reason}</div>
                                    <div class="recommendation-price">${product.price}</div>
                                </div>
                            `;
                            recommendationsGrid.appendChild(card);
                        }
                    });
                } else {
                    wardrobeRecommendations.style.display = 'block';
                    recommendationsGrid.innerHTML = '<p style="text-align: center; color: var(--gray-600);">Не удалось подобрать рекомендации. Попробуйте описать вещь более детально.</p>';
                }

            } catch (error) {
                console.error('Wardrobe AI Error:', error);
                wardrobeLoading.style.display = 'none';
                wardrobeSubmit.disabled = false;
                alert('Произошла ошибка при подборе рекомендаций. Попробуйте еще раз.');
            }
        });
    }

    console.log('%c✨ THE MAISON - Fine Selection', 'color: #d4a054; font-size: 18px; font-weight: bold; font-family: "Bodoni Moda", serif;');
    console.log('%cPowered by elegant design and smooth interactions', 'color: #78716c; font-size: 12px;');
});
