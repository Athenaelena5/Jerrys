// Category Navigation Functionality
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing menu functionality...');
    
    const categoryButtons = document.querySelectorAll('.category-btn');
    const menuCategories = document.querySelectorAll('.menu-category');

    console.log('Found category buttons:', categoryButtons.length);
    console.log('Found menu categories:', menuCategories.length);

    // Add click event listeners to category buttons
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            console.log('Category button clicked:', this.getAttribute('data-category'));
            
            const targetCategory = this.getAttribute('data-category');
            
            // Remove active class from all buttons and categories
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            menuCategories.forEach(category => category.classList.remove('active'));
            
            // Add active class to clicked button and target category
            this.classList.add('active');
            const targetElement = document.getElementById(targetCategory);
            
            if (targetElement) {
                targetElement.classList.add('active');
                console.log('Activated category:', targetCategory);
            } else {
                console.error('Target category not found:', targetCategory);
            }
        });
    });

    // Cart functionality
    const cartIcon = document.getElementById('cart-icon');
    const cartContent = document.getElementById('cart-content');
    const cartBadge = document.getElementById('cart-badge');
    const cartClose = document.getElementById('cart-close');
    const cartClear = document.getElementById('cart-clear');
    const cartCheckout = document.getElementById('cart-checkout');
    const cartEmpty = document.getElementById('cart-empty');
    const addButtons = document.querySelectorAll('.add-item-button');
    const cartList = document.getElementById('cart-list');
    const totalPrice = document.getElementById('total-price');
    
    let cart = [];
    let total = 0;

    // Initialize cart display
    console.log('Initializing cart display...');
    console.log('Initial cart state:', cart);
    console.log('Cart elements found:', { cartList, totalPrice, cartBadge, cartEmpty });
    updateCartDisplay();

    // Toggle cart visibility
    if (cartIcon) {
        cartIcon.addEventListener('click', function(e) {
            e.stopPropagation();
            console.log('Cart icon clicked');
            console.log('Cart content element:', cartContent);
            console.log('Cart empty element:', cartEmpty);
            console.log('Cart list element:', cartList);
            cartContent.classList.toggle('show');
            console.log('Cart content classes after toggle:', cartContent.className);
        });
    }

    // Close cart with close button
    if (cartClose) {
        cartClose.addEventListener('click', function(e) {
            e.stopPropagation();
            cartContent.classList.remove('show');
        });
    }

    // Clear cart functionality
    if (cartClear) {
        cartClear.addEventListener('click', function() {
            if (cart.length > 0) {
                if (confirm('Er du sikker på, at du vil rydde din kurv?')) {
                    cart = [];
                    total = 0;
                    updateCartDisplay();
                    showCartFeedback('Kurv ryddet!');
                }
            }
        });
    }

    // Checkout functionality
    if (cartCheckout) {
        cartCheckout.addEventListener('click', function() {
            if (cart.length > 0) {
                // Check if terms are accepted in overlay
                const termsCheckbox = document.getElementById('terms-checkbox');
                if (termsCheckbox && termsCheckbox.checked) {
                    showCheckoutModal();
                } else {
                    // Show overlay first to accept terms
                    showProductAddedOverlay('', '');
                    // Update cart count
                    const cartCountElement = document.getElementById('overlay-cart-count');
                    if (cartCountElement) {
                        cartCountElement.textContent = cart.length;
                    }
                }
            } else {
                showCartFeedback('Din kurv er tom!');
            }
        });
    }

    // Close cart when clicking outside
    document.addEventListener('click', function(event) {
        if (cartIcon && cartContent && !cartIcon.contains(event.target) && !cartContent.contains(event.target)) {
            cartContent.classList.remove('show');
        }
    });

    // Add items to cart using the new add-to-cart buttons
    document.addEventListener('click', function(event) {
        if (event.target.classList.contains('add-to-cart-btn')) {
            const button = event.target;
            const itemName = button.getAttribute('data-name');
            const itemSize = button.getAttribute('data-size');
            const itemPrice = parseInt(button.getAttribute('data-price'));
            
            // Check if it's a burger menu that needs dips selection
            if (itemSize.includes('Komplet Menu') || itemSize.includes('Komplet menu')) {
                showDipsSelectionModal(itemName, itemSize, itemPrice);
            } else if (/(26x26|29x29|40x40)/.test(itemSize)) {
                // Pizzas: show extras modal
                showPizzaExtrasModal(itemName, itemSize, itemPrice, button.closest('.menu-item'));
            } else {
                // Add to cart directly
                addItemToCart(itemName, itemPrice, itemSize);
                showAddToCartFeedback(button.closest('.menu-item'));
            }
        }
    });

    function showPizzaExtrasModal(itemName, itemSize, itemPrice, menuItemEl) {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease-out;
        `;

        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: white;
            border-radius: 20px;
            padding: 24px;
            max-width: 560px;
            width: 92%;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
            font-family: 'Poppins', sans-serif;
        `;

        const extras = [
            { name: 'Ost', price: 8 },
            { name: 'Ananas', price: 5 },
            { name: 'Artiskok', price: 5 },
            { name: 'Asparges', price: 5 },
            { name: 'Champignon', price: 5 },
            { name: 'Dressing', price: 5 },
            { name: 'Jalapeños', price: 5 },
            { name: 'Kapers', price: 5 },
            { name: 'Løg', price: 5 },
            { name: 'Majs', price: 5 },
            { name: 'Oliven', price: 5 },
            { name: 'Peberfrugt', price: 5 },
            { name: 'Peperoni', price: 5 },
            { name: 'Bacon', price: 5 },
            { name: 'Skinke', price: 5 },
            { name: 'Kebab', price: 5 }
        ];

        let optionsHTML = `
            <h3 style="color:#333; margin-bottom: 8px;">Ekstra</h3>
            <p style="color:#666; margin-bottom: 16px;">Vælg op til 10 ekstra tilbehør</p>
            <div id="extras-list" style="margin-bottom: 16px;">
        `;

        extras.forEach((ex, idx) => {
            optionsHTML += `
                <label style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; border:1px solid #eee; border-radius:10px; margin-bottom:8px; cursor:pointer;">
                    <span style="display:flex; align-items:center; gap:10px;">
                        <input type="checkbox" class="extra-checkbox" data-name="${ex.name}" data-price="${ex.price}" style="width:18px; height:18px;">
                        <span style="color:#333;">${ex.name}</span>
                    </span>
                    <span style="color:#999; font-weight:600;">+DKK ${ex.price}.00</span>
                </label>
            `;
        });

        optionsHTML += `</div>`;

        optionsHTML += `
            <div style="display:flex; align-items:center; justify-content:space-between; margin-top: 8px;">
                <div style="color:#333; font-weight:700;">Pris: <span id="extras-total">DKK ${itemPrice}.00</span></div>
                <div style="color:#666; font-size:12px;">Valgt: <span id="extras-count">0</span>/10</div>
            </div>
            <div style="display:flex; gap:10px; margin-top:16px;">
                <button id="cancel-extras" style="flex:1; padding:12px; border:1px solid #ddd; background:#fff; color:#666; border-radius:8px; cursor:pointer;">Annuller</button>
                <button id="confirm-extras" style="flex:1; padding:12px; border:none; background:#ff6b35; color:#fff; border-radius:8px; cursor:pointer; font-weight:600;">Tilføj til kurv</button>
            </div>
        `;

        modalContent.innerHTML = optionsHTML;
        modal.appendChild(modalContent);
        document.body.appendChild(modal);

        const checkboxes = modal.querySelectorAll('.extra-checkbox');
        const totalEl = modal.querySelector('#extras-total');
        const countEl = modal.querySelector('#extras-count');

        const updateTotals = () => {
            const selected = Array.from(checkboxes).filter(cb => cb.checked);
            if (selected.length > 10) {
                // Prevent selecting more than 10
                const last = selected[selected.length - 1];
                last.checked = false;
            }
            const chosen = Array.from(checkboxes).filter(cb => cb.checked);
            const extrasSum = chosen.reduce((sum, cb) => sum + parseInt(cb.getAttribute('data-price')), 0);
            totalEl.textContent = `DKK ${itemPrice + extrasSum}.00`;
            countEl.textContent = `${chosen.length}`;
        };

        checkboxes.forEach(cb => cb.addEventListener('change', updateTotals));

        modal.querySelector('#cancel-extras').addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });

        modal.querySelector('#confirm-extras').addEventListener('click', () => {
            const chosen = Array.from(checkboxes).filter(cb => cb.checked).map(cb => ({
                name: cb.getAttribute('data-name'),
                price: parseInt(cb.getAttribute('data-price'))
            }));
            const extrasTotal = chosen.reduce((sum, ex) => sum + ex.price, 0);
            addItemToCart(itemName, itemPrice + extrasTotal, itemSize, null, chosen);
            modal.remove();
            if (menuItemEl) {
                showAddToCartFeedback(menuItemEl);
            }
        });
    }

    function showDipsSelectionModal(itemName, itemSize, itemPrice) {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease-out;
        `;
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: white;
            border-radius: 20px;
            padding: 30px;
            max-width: 500px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
        `;
        
        const dipsOptions = [
            'Chili Mayo',
            'Hvidløgssauce',
            'BBQ Sauce',
            'Karry Mayo',
            'Remoulade',
            'Ingen dips'
        ];
        
        let dipsHTML = `
            <h3 style="color: #333; margin-bottom: 20px; font-family: 'Poppins', sans-serif;">Vælg dine dips til ${itemName}</h3>
            <p style="color: #666; margin-bottom: 20px; font-family: 'Poppins', sans-serif;">Vælg op til 2 dips (inkluderet i prisen)</p>
            <div style="margin-bottom: 25px;">
        `;
        
        dipsOptions.forEach((dip, index) => {
            dipsHTML += `
                <label style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; cursor: pointer; padding: 8px; border-radius: 8px; transition: background-color 0.2s;">
                    <input type="checkbox" name="dips" value="${dip}" style="width: 18px; height: 18px;">
                    <span style="font-family: 'Poppins', sans-serif; color: #333;">${dip}</span>
                </label>
            `;
        });
        
        dipsHTML += `
            </div>
            <div style="display: flex; gap: 10px;">
                <button id="cancel-dips" style="flex: 1; padding: 12px; border: 1px solid #ddd; background: white; color: #666; border-radius: 8px; cursor: pointer; font-family: 'Poppins', sans-serif;">Annuller</button>
                <button id="confirm-dips" style="flex: 1; padding: 12px; border: none; background: #ff6b35; color: white; border-radius: 8px; cursor: pointer; font-family: 'Poppins', sans-serif; font-weight: 600;">Tilføj til kurv</button>
            </div>
        `;
        
        modalContent.innerHTML = dipsHTML;
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        // Add event listeners
        document.getElementById('cancel-dips').addEventListener('click', () => {
            modal.remove();
        });
        
        document.getElementById('confirm-dips').addEventListener('click', () => {
            const selectedDips = Array.from(document.querySelectorAll('input[name="dips"]:checked')).map(input => input.value);
            
            // Limit to 2 dips
            if (selectedDips.length > 2) {
                alert('Du kan kun vælge op til 2 dips.');
                return;
            }
            
            // Add to cart with dips
            addItemToCart(itemName, itemPrice, itemSize, selectedDips);
            modal.remove();
            
            // Show feedback
            showAddToCartFeedback(document.querySelector('.menu-item'));
        });
        
        // Close modal when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    function addItemToCart(itemName, itemPrice, itemSize, dips = null, extras = null) {
        cart.push({
            name: itemName,
            price: itemPrice,
            size: itemSize,
            quantity: 1,
            dips: dips,
            extras: extras
        });
        
        total += itemPrice;
        updateCartDisplay();
    }

    // Remove the old size button and dip button functionality since we're not using overlays anymore
    // const sizeButtons = document.querySelectorAll('.size-btn');
    // const dipButtons = document.querySelectorAll('.dip-btn');

    function updateCartDisplay() {
        if (!cartList || !totalPrice || !cartBadge || !cartEmpty) {
            console.log('Cart elements not found:', { cartList, totalPrice, cartBadge, cartEmpty });
            return;
        }
        
        console.log('Updating cart display, cart items:', cart.length);
        console.log('Cart empty element display style:', cartEmpty.style.display);
        console.log('Cart list element display style:', cartList.style.display);
        
        // Update cart badge
        if (cart.length > 0) {
            cartBadge.style.display = 'flex';
            cartBadge.textContent = cart.length;
        } else {
            cartBadge.style.display = 'none';
        }
        
        // Update overlay cart count if overlay is visible
        updateOverlayCartCount();
        
        // Show/hide empty state
        if (cart.length === 0) {
            cartEmpty.style.display = 'block';
            cartList.style.display = 'none';
            console.log('Showing empty cart state');
        } else {
            cartEmpty.style.display = 'none';
            cartList.style.display = 'block';
            console.log('Showing cart items');
        }
        
        // Clear current cart list
        cartList.innerHTML = '';
        
        // Add items to cart list
        cart.forEach((item, index) => {
            const li = document.createElement('li');
            const quantity = item.quantity || 1;
            const itemTotal = item.price * quantity;
            
            li.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-details">${item.size}</div>
                    <div class="cart-item-controls">
                        <div class="cart-quantity-controls">
                            <button class="quantity-btn" data-action="decrease" data-index="${index}" ${quantity <= 1 ? 'disabled' : ''}>-</button>
                            <span class="quantity-display">${quantity}</span>
                            <button class="quantity-btn" data-action="increase" data-index="${index}">+</button>
                        </div>
                        <div class="cart-item-actions">
                            <button class="edit-item-btn" data-index="${index}">Rediger</button>
                            <button class="remove-item-btn" data-index="${index}">Fjern</button>
                        </div>
                    </div>
                    ${item.dips ? `<div class="cart-item-dips">Dips: ${item.dips.join(', ')}</div>` : ''}
                    ${item.extras && item.extras.length ? `<div class="cart-item-extras">Ekstra: ${item.extras.map(ex => ex.name).join(', ')}</div>` : ''}
                </div>
                <div class="cart-item-price">${itemTotal} DKK</div>
            `;
            
            cartList.appendChild(li);
        });
        
        // Add event listeners for quantity controls
        document.querySelectorAll('.quantity-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const action = this.getAttribute('data-action');
                const index = parseInt(this.getAttribute('data-index'));
                console.log('Quantity button clicked:', action, index);
                updateItemQuantity(index, action);
            });
        });
        
        // Add event listeners for edit buttons
        document.querySelectorAll('.edit-item-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const index = parseInt(this.getAttribute('data-index'));
                console.log('Edit button clicked:', index);
                showEditModal(index);
            });
        });
        
        // Add event listeners for remove buttons
        document.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const index = parseInt(this.getAttribute('data-index'));
                console.log('Remove button clicked:', index);
                removeFromCart(index);
            });
        });
        
        // Update total
        totalPrice.textContent = `${total} DKK`;
        console.log('Cart display updated, total:', total);
    }

    function updateOverlayCartCount() {
        const overlayCartCount = document.getElementById('overlay-cart-count');
        if (overlayCartCount) {
            overlayCartCount.textContent = cart.length;
        }
    }

    function updateItemQuantity(index, action) {
        if (!cart[index]) return;
        
        if (!cart[index].quantity) {
            cart[index].quantity = 1;
        }
        
        if (action === 'increase') {
            cart[index].quantity++;
        } else if (action === 'decrease' && cart[index].quantity > 1) {
            cart[index].quantity--;
        }
        
        // Recalculate total
        total = cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
        
        updateCartDisplay();
        showCartFeedback('Antal opdateret!');
    }

    function showEditModal(index) {
        const item = cart[index];
        if (!item) return;
        
        // Create edit modal
        const modal = document.createElement('div');
        modal.className = 'edit-modal';
        
        const modalContent = document.createElement('div');
        modalContent.className = 'edit-modal-content';
        
        // Determine if it's a burger, pita, pizza, or single-item based on the item
        const isBurger = item.size.includes('Enkelt') || item.size.includes('Komplet Menu');
        const isPita = item.size.includes('pita');
        const isPizza = item.size.includes('26x26') || item.size.includes('29x29') || item.size.includes('40x40');
        const isSingleItem = !isBurger && !isPita && !isPizza;
        
        let optionsHTML = '';
        
        if (isBurger || isPita) {
            // Burger/Pita options
            const singlePrice = getBasePrice(item.name, 'single');
            const menuPrice = getBasePrice(item.name, 'menu');
            
            optionsHTML = `
                <div class="edit-option-group">
                    <h4>Størrelse</h4>
                    <div class="edit-option-buttons">
                        <button class="edit-option-btn size-option" data-size="single" data-price="${singlePrice}">Enkelt</button>
                        <button class="edit-option-btn size-option" data-size="menu" data-price="${menuPrice}">Komplet Menu</button>
                    </div>
                </div>
            `;
            
            // Add dips selection for burger menus
            if (item.size.includes('Komplet Menu') || item.size.includes('Komplet menu')) {
                const dipsOptions = [
                    'Chili Mayo',
                    'Hvidløgssauce',
                    'BBQ Sauce',
                    'Karry Mayo',
                    'Remoulade',
                    'Ingen dips'
                ];
                
                let dipsHTML = `
                    <div class="edit-option-group">
                        <h4>Dips</h4>
                        <div class="edit-option-buttons">
                `;
                
                dipsOptions.forEach(dip => {
                    const isSelected = item.dips && item.dips.includes(dip);
                    dipsHTML += `
                        <button class="edit-option-btn dip-option ${isSelected ? 'selected' : ''}" data-dip="${dip}">${dip}</button>
                    `;
                });
                
                dipsHTML += `
                        </div>
                    </div>
                `;
                
                optionsHTML += dipsHTML;
            }
        } else if (isPizza) {
            // Pizza options
            const smallPrice = getBasePrice(item.name, 'small');
            const mediumPrice = getBasePrice(item.name, 'medium');
            const largePrice = getBasePrice(item.name, 'large');
            
            optionsHTML = `
                <div class="edit-option-group">
                    <h4>Størrelse</h4>
                    <div class="edit-option-buttons">
                        <button class="edit-option-btn size-option" data-size="small" data-price="${smallPrice}">Lille 26x26</button>
                        <button class="edit-option-btn size-option" data-size="medium" data-price="${mediumPrice}">Mellem 29x29</button>
                        <button class="edit-option-btn size-option" data-size="large" data-price="${largePrice}">Stor 40x40</button>
                    </div>
                </div>
            `;
        } else if (isSingleItem) {
            // Single items (children's pizzas, grill items, snacks, drinks)
            const singlePrice = getBasePrice(item.name, 'single');
            
            optionsHTML = `
                <div class="edit-option-group">
                    <h4>Antal</h4>
                    <div class="edit-option-buttons">
                        <button class="edit-option-btn quantity-option" data-quantity="1" data-price="${singlePrice}">1 stk</button>
                        <button class="edit-option-btn quantity-option" data-quantity="2" data-price="${singlePrice}">2 stk</button>
                        <button class="edit-option-btn quantity-option" data-quantity="3" data-price="${singlePrice}">3 stk</button>
                    </div>
                </div>
            `;
        }
        
        modalContent.innerHTML = `
            <div class="edit-modal-header">
                <h3>Rediger ${item.name}</h3>
                <button class="edit-modal-close">×</button>
            </div>
            <div class="edit-options">
                ${optionsHTML}
            </div>
            <div class="edit-modal-actions">
                <button class="edit-modal-btn edit-cancel-btn">Annuller</button>
                <button class="edit-modal-btn edit-save-btn">Gem Ændringer</button>
            </div>
        `;
        
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        // Set current selections
        setCurrentSelections(modal, item);
        
        // Add event listeners
        modal.querySelector('.edit-modal-close').addEventListener('click', () => modal.remove());
        modal.querySelector('.edit-cancel-btn').addEventListener('click', () => modal.remove());
        
        // Size option listeners
        modal.querySelectorAll('.size-option').forEach(btn => {
            btn.addEventListener('click', function() {
                modal.querySelectorAll('.size-option').forEach(b => b.classList.remove('selected'));
                this.classList.add('selected');
            });
        });
        
        // Quantity option listeners
        modal.querySelectorAll('.quantity-option').forEach(btn => {
            btn.addEventListener('click', function() {
                modal.querySelectorAll('.quantity-option').forEach(b => b.classList.remove('selected'));
                this.classList.add('selected');
            });
        });
        
        // Dip option listeners
        modal.querySelectorAll('.dip-option').forEach(btn => {
            btn.addEventListener('click', function() {
                if (this.textContent === 'Ingen dips') {
                    // If "Ingen dips" is selected, unselect all others
                    modal.querySelectorAll('.dip-option').forEach(b => b.classList.remove('selected'));
                    this.classList.add('selected');
                } else {
                    // If other dip is selected, unselect "Ingen dips"
                    const ingenDipsBtn = modal.querySelector('[data-dip="Ingen dips"]');
                    if (ingenDipsBtn) ingenDipsBtn.classList.remove('selected');
                    
                    // Toggle current selection
                    this.classList.toggle('selected');
                    
                    // Check if we have more than 2 dips selected
                    const selectedDips = modal.querySelectorAll('.dip-option.selected');
                    if (selectedDips.length > 2) {
                        this.classList.remove('selected');
                        alert('Du kan kun vælge op til 2 dips.');
                    }
                }
            });
        });
        
        // Save button listener
        modal.querySelector('.edit-save-btn').addEventListener('click', () => {
            saveItemChanges(modal, index);
            modal.remove();
        });
        
        // Close modal when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    function setCurrentSelections(modal, item) {
        // Set size selection based on current item size
        if (item.size.includes('Enkelt')) {
            const singleBtn = modal.querySelector('[data-size="single"]');
            if (singleBtn) singleBtn.classList.add('selected');
        } else if (item.size.includes('Komplet Menu') || item.size.includes('Komplet menu')) {
            const menuBtn = modal.querySelector('[data-size="menu"]');
            if (menuBtn) menuBtn.classList.add('selected');
        } else if (item.size.includes('Lille')) {
            const smallBtn = modal.querySelector('[data-size="small"]');
            if (smallBtn) smallBtn.classList.add('selected');
        } else if (item.size.includes('Mellem')) {
            const mediumBtn = modal.querySelector('[data-size="medium"]');
            if (mediumBtn) mediumBtn.classList.add('selected');
        } else if (item.size.includes('Stor')) {
            const largeBtn = modal.querySelector('[data-size="large"]');
            if (largeBtn) largeBtn.classList.add('selected');
        }
        
        // Set quantity selection for single items
        if (item.quantity) {
            const quantityBtn = modal.querySelector(`[data-quantity="${item.quantity}"]`);
            if (quantityBtn) quantityBtn.classList.add('selected');
        } else {
            // Default to 1 if no quantity set
            const quantityBtn = modal.querySelector('[data-quantity="1"]');
            if (quantityBtn) quantityBtn.classList.add('selected');
        }

        // Set dips selection for burger menus
        if (item.dips) {
            modal.querySelectorAll('.dip-option').forEach(btn => {
                if (item.dips.includes(btn.textContent)) {
                    btn.classList.add('selected');
                }
            });
        }
    }

    function saveItemChanges(modal, index) {
        const item = cart[index];
        if (!item) return;
        
        // Get selected size or quantity
        const selectedSize = modal.querySelector('.size-option.selected');
        const selectedQuantity = modal.querySelector('.quantity-option.selected');
        
        if (selectedSize) {
            const newSize = selectedSize.getAttribute('data-size');
            const newPrice = parseInt(selectedSize.getAttribute('data-price'));
            
            // Update item base price and re-add extras cost if any
            item.price = newPrice;
            if (item.extras && Array.isArray(item.extras) && item.extras.length > 0) {
                const extrasTotal = item.extras.reduce((sum, ex) => sum + (parseInt(ex.price) || 0), 0);
                item.price += extrasTotal;
            }
            
            // Update size label
            let sizeLabel = '';
            switch(newSize) {
                case 'single':
                    sizeLabel = 'Enkelt';
                    break;
                case 'menu':
                    sizeLabel = 'Komplet Menu';
                    break;
                case 'small':
                    sizeLabel = 'Lille 26x26';
                    break;
                case 'medium':
                    sizeLabel = 'Mellem 29x29';
                    break;
                case 'large':
                    sizeLabel = 'Stor 40x40';
                    break;
            }
            
            // Handle special cases for pita items
            if (item.name.includes('pita')) {
                if (newSize === 'single') {
                    sizeLabel = 'Enkelt pita';
                } else if (newSize === 'menu') {
                    sizeLabel = 'Komplet menu';
                }
            }
            
            item.size = sizeLabel;
            
            // Handle dips for burger menus
            if (newSize === 'menu') {
                const selectedDips = Array.from(modal.querySelectorAll('.dip-option.selected')).map(btn => btn.getAttribute('data-dip'));
                if (selectedDips.length > 0 && !selectedDips.includes('Ingen dips')) {
                    item.dips = selectedDips;
                } else {
                    item.dips = null;
                }
            } else {
                // Remove dips if changing to single size
                item.dips = null;
            }
        } else if (selectedQuantity) {
            // Handle quantity changes for single items
            const newQuantity = parseInt(selectedQuantity.getAttribute('data-quantity'));
            const basePrice = parseInt(selectedQuantity.getAttribute('data-price'));
            
            item.quantity = newQuantity;
            item.price = basePrice; // Keep the base price, total will be calculated in updateCartDisplay
        }
        
        // Recalculate total
        total = cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
        
        updateCartDisplay();
        showCartFeedback('Vare opdateret!');
    }

    function getBasePrice(itemName, size) {
        // This function should return the base price for items
        // You can expand this based on your menu pricing
        const prices = {
            // Burgers
            'Jerrys favorit burger': { single: 65, menu: 95 },
            'Mexican burger': { single: 55, menu: 85 },
            'Grande Bacon Cheese Burger': { single: 60, menu: 90 },
            'Cheese Burger': { single: 85, menu: 115 },
            'Sandwich med kylling og bacon': { single: 75, menu: 105 },
            
            // Pitas
            'Kylling pita': { single: 45, menu: 75 },
            'Kebab pita': { single: 50, menu: 80 },
            'Falafel pita': { single: 40, menu: 70 },
            
            // Pizzas
            'Margherita': { small: 69, medium: 89, large: 109 },
            'Margherita Pizza': { small: 59, medium: 79, large: 99 },
            'Hawaiian Pizza': { small: 75, medium: 95, large: 115 },
            'Veggie Pizza': { small: 65, medium: 85, large: 105 },
            'BBQ Chicken Pizza': { small: 79, medium: 99, large: 119 },
            'Supreme Pizza': { small: 85, medium: 105, large: 125 },
            
            // Calzones
            'Calzone Pepperoni': { small: 75, large: 115 },
            'Calzone Skinke': { small: 79, large: 119 },
            'Calzone Veggie': { small: 72, large: 112 },
            
            // Children's Pizzas (single size)
            'Børnepizza Pepperoni': { single: 45 },
            'Børnepizza Ost': { single: 40 },
            'Børnepizza Skinke': { single: 42 },
            'Børnepizza Kylling': { single: 44 },
            
            // Grill Items (single size)
            'Grillet kylling': { single: 65 },
            'Grillet lammekød': { single: 85 },
            'Mixed grill': { single: 95 },
            
            // Snacks & Dips (single size)
            'Pommes Frites': { single: 25 },
            'Chili Mayo': { single: 8 },
            'Hvidløgssauce': { single: 8 },
            'Løgringe': { single: 20 },
            'Kyllingevinger': { single: 45 },
            'Caesar Salat': { single: 35 },
            
            // Drinks (single size)
            'Coca Cola': { single: 15 },
            'Sprite': { single: 15 },
            'Vand': { single: 15 },
            'Tuborg Grøn': { single: 30 },
            'Kaffe': { single: 18 },
            'Milkshake': { single: 25 }
        };
        
        return prices[itemName]?.[size] || 0;
    }

    function removeFromCart(index) {
        if (confirm('Vil du fjerne dette element fra din kurv?')) {
            const item = cart[index];
            const itemTotal = item.price * (item.quantity || 1);
            total -= itemTotal;
            cart.splice(index, 1);
            updateCartDisplay();
            showCartFeedback('Element fjernet fra kurv!');
        }
    }

    function showCartFeedback(message) {
        // Create feedback element
        const feedback = document.createElement('div');
        feedback.textContent = message;
        feedback.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ff6b35;
            color: white;
            padding: 15px 25px;
            border-radius: 25px;
            font-family: 'Poppins', sans-serif;
            font-size: 14px;
            font-weight: 600;
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
            box-shadow: 0 4px 15px rgba(255, 107, 53, 0.3);
        `;
        
        // Add animation styles
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(100%);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
        `;
        document.head.appendChild(style);
        
        // Add feedback to body
        document.body.appendChild(feedback);
        
        // Remove feedback after 3 seconds
        setTimeout(() => {
            feedback.remove();
        }, 3000);
    }

    function showCheckoutModal() {
        // Create checkout modal
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease-out;
        `;
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: white;
            border-radius: 20px;
            padding: 30px;
            max-width: 600px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
        `;
        
        // Create order summary
        let orderSummary = '<h3 style="color: #333; margin-bottom: 20px; font-family: \'Poppins\', sans-serif;">Ordre Oversigt</h3>';
        orderSummary += '<div style="margin-bottom: 20px;">';
        
        cart.forEach(item => {
            const quantity = item.quantity || 1;
            const itemTotal = item.price * quantity;
            orderSummary += `
                <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f0f0f0;">
                    <div>
                        <div style="font-weight: 600; color: #333;">${item.name} x${quantity}</div>
                        <div style="font-size: 12px; color: #666;">${item.size}</div>
                        ${item.dips ? `<div style=\"font-size: 12px; color: #666;\">Dips: ${item.dips.join(', ')}</div>` : ''}
                        ${item.extras && item.extras.length ? `<div style=\"font-size: 12px; color: #666;\">Ekstra: ${item.extras.map(ex => ex.name).join(', ')}</div>` : ''}
                    </div>
                    <div style="font-weight: 700; color: #ff6b35;">${itemTotal} DKK</div>
                </div>
            `;
        });
        
        orderSummary += `
            <div style="display: flex; justify-content: space-between; padding: 15px 0; border-top: 2px solid #ff6b35; font-weight: 700; font-size: 18px;">
                <span>Total:</span>
                <span style="color: #ff6b35;">${total} DKK</span>
            </div>
        `;
        orderSummary += '</div>';
        
        // Add delivery/pickup options
        const deliveryOptions = `
            <h4 style="color: #333; margin-bottom: 15px; font-family: \'Poppins\', sans-serif;">Levering eller Afhenting</h4>
            <div style="margin-bottom: 20px;">
                <div style="display: flex; gap: 15px; margin-bottom: 15px;">
                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                        <input type="radio" name="delivery-type" value="pickup" checked style="width: 18px; height: 18px;">
                        <span>Afhenting i restaurant</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                        <input type="radio" name="delivery-type" value="delivery" style="width: 18px; height: 18px;">
                        <span>Levering til døren</span>
                    </label>
                </div>
                <div id="delivery-address-section" style="display: none;">
                    <textarea id="delivery-address" placeholder="Indtast din leveringsadresse" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-family: \'Poppins\', sans-serif; height: 80px; resize: vertical; margin-top: 10px;"></textarea>
                </div>
            </div>
        `;
        
        // Add contact form
        const contactForm = `
            <h4 style="color: #333; margin-bottom: 15px; font-family: \'Poppins\', sans-serif;">Kontakt Information</h4>
            <div style="margin-bottom: 15px;">
                <input type="text" id="customer-name" placeholder="Dit navn" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-family: \'Poppins\', sans-serif; margin-bottom: 10px;">
                <input type="tel" id="customer-phone" placeholder="Telefon nummer" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-family: \'Poppins\', sans-serif; margin-bottom: 10px;">
                <input type="email" id="customer-email" placeholder="Email (valgfrit)" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-family: \'Poppins\', sans-serif; margin-bottom: 10px;">
            </div>
        `;
        
        // Add buttons
        const buttons = `
            <div style="display: flex; gap: 10px; margin-top: 20px;">
                <button id="cancel-order" style="flex: 1; padding: 12px; border: 1px solid #ddd; background: white; color: #666; border-radius: 8px; cursor: pointer; font-family: \'Poppins\', sans-serif;">Annuller</button>
                <button id="confirm-order" style="flex: 1; padding: 12px; border: none; background: #ff6b35; color: white; border-radius: 8px; cursor: pointer; font-family: \'Poppins\', sans-serif; font-weight: 600;">Bekræft Bestilling</button>
            </div>
        `;
        
        modalContent.innerHTML = orderSummary + deliveryOptions + contactForm + buttons;
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        // Add event listeners
        document.getElementById('cancel-order').addEventListener('click', function() {
            modal.remove();
        });
        
        // Handle delivery type change
        const deliveryTypeInputs = document.querySelectorAll('input[name="delivery-type"]');
        const deliveryAddressSection = document.getElementById('delivery-address-section');
        
        deliveryTypeInputs.forEach(input => {
            input.addEventListener('change', function() {
                if (this.value === 'delivery') {
                    deliveryAddressSection.style.display = 'block';
                } else {
                    deliveryAddressSection.style.display = 'none';
                }
            });
        });
        
        document.getElementById('confirm-order').addEventListener('click', function() {
            const name = document.getElementById('customer-name').value.trim();
            const phone = document.getElementById('customer-phone').value.trim();
            const email = document.getElementById('customer-email').value.trim();
            const deliveryType = document.querySelector('input[name="delivery-type"]:checked').value;
            const deliveryAddress = document.getElementById('delivery-address').value.trim();
            
            if (!name || !phone) {
                alert('Venligst udfyld navn og telefon nummer.');
                return;
            }
            
            if (deliveryType === 'delivery' && !deliveryAddress) {
                alert('Venligst indtast leveringsadresse.');
                return;
            }
            
            // Here you would typically send the order to your backend
            const orderType = deliveryType === 'delivery' ? 'Levering' : 'Afhenting';
            alert(`Tak for din bestilling! Ordre type: ${orderType}. Vi kontakter dig snart.`);
            cart = [];
            total = 0;
            updateCartDisplay();
            cartContent.classList.remove('show');
            modal.remove();
        });
        
        // Close modal when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    function showAddToCartFeedback(menuItem) {
        // Get product information
        const productName = menuItem.querySelector('h3').textContent;
        const productImage = menuItem.querySelector('.menu-image').src;
        
        // Show the overlay
        showProductAddedOverlay(productName, productImage);
    }

    function showProductAddedOverlay(productName, productImage) {
        const overlay = document.getElementById('product-added-overlay');
        const productImageElement = document.getElementById('overlay-product-image');
        const productNameElement = document.getElementById('overlay-product-name');
        const cartCountElement = document.getElementById('overlay-cart-count');
        const productImageContainer = productImageElement.parentElement;
        
        // Set overlay content
        if (productImage && productImage !== '') {
            productImageElement.src = productImage;
            productImageContainer.classList.remove('hidden');
        } else {
            // Hide the image section
            productImageContainer.classList.add('hidden');
        }
        
        if (productName && productName !== '') {
            productNameElement.textContent = productName;
        } else {
            productNameElement.textContent = 'Produkt tilføjet til kurv';
        }
        
        // Show dips information if available
        const lastAddedItem = cart[cart.length - 1];
        if (lastAddedItem && lastAddedItem.dips && lastAddedItem.dips.length > 0) {
            const dipsInfo = document.createElement('div');
            dipsInfo.className = 'overlay-dips-info';
            dipsInfo.textContent = `Dips: ${lastAddedItem.dips.join(', ')}`;
            productNameElement.appendChild(dipsInfo);
        }
        // Show extras information if available
        if (lastAddedItem && lastAddedItem.extras && lastAddedItem.extras.length > 0) {
            const extrasInfo = document.createElement('div');
            extrasInfo.className = 'overlay-dips-info';
            extrasInfo.textContent = `Ekstra: ${lastAddedItem.extras.map(ex => ex.name).join(', ')}`;
            productNameElement.appendChild(extrasInfo);
        }
        
        cartCountElement.textContent = cart.length;
        
        // Show overlay
        overlay.style.display = 'flex';
        overlay.style.background = 'transparent';
        
        // Add event listeners for overlay buttons
        setupOverlayEventListeners();
    }

    function setupOverlayEventListeners() {
        const overlay = document.getElementById('product-added-overlay');
        const overlayClose = document.getElementById('overlay-close');
        const viewCartBtn = document.getElementById('view-cart-btn');
        const checkoutBtn = document.getElementById('overlay-checkout-btn');
        const continueShopping = document.getElementById('continue-shopping');
        const termsCheckbox = document.getElementById('terms-checkbox');
        
        // Close overlay
        if (overlayClose) {
            overlayClose.addEventListener('click', () => {
                overlay.style.display = 'none';
            });
        }
        
        // View cart button
        if (viewCartBtn) {
            viewCartBtn.addEventListener('click', () => {
                overlay.style.display = 'none';
                cartContent.classList.add('show');
            });
        }
        
        // Checkout button
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                if (termsCheckbox.checked) {
                    overlay.style.display = 'none';
                    showCheckoutModal();
                } else {
                    alert('Du skal acceptere handelsbetingelserne for at fortsætte.');
                }
            });
        }
        
        // Continue shopping
        if (continueShopping) {
            continueShopping.addEventListener('click', (e) => {
                e.preventDefault();
                overlay.style.display = 'none';
            });
        }
        
        // Close overlay when clicking outside
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.style.display = 'none';
            }
        });
        
        // Close overlay with ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && overlay.style.display === 'flex') {
                overlay.style.display = 'none';
            }
        });
    }

    // Hamburger menu functionality
    const hamMenu = document.querySelector('.ham-menu');
    const offScreenMenu = document.querySelector('.off-screen-menu');

    if (hamMenu && offScreenMenu) {
        hamMenu.addEventListener('click', function() {
            this.classList.toggle('active');
            offScreenMenu.classList.toggle('active');
        });
    }

    // Close off-screen menu when clicking on a link
    const offScreenLinks = document.querySelectorAll('.off-screen-menu a');
    offScreenLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (hamMenu && offScreenMenu) {
                hamMenu.classList.remove('active');
                offScreenMenu.classList.remove('active');
            }
        });
    });

    // View full menu button functionality
    const viewMenuBtn = document.querySelector('.view-menu-btn');
    if (viewMenuBtn) {
        viewMenuBtn.addEventListener('click', function() {
            // Scroll to the top of the menu section
            const menuSection = document.querySelector('.menu-section');
            if (menuSection) {
                menuSection.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    }

    // Smooth scrolling for category navigation
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetCategory = this.getAttribute('data-category');
            const targetElement = document.getElementById(targetCategory);
            
            // Smooth scroll to category
            if (targetElement) {
                setTimeout(() => {
                    targetElement.scrollIntoView({ 
                        behavior: 'smooth',
                        block: 'start'
                    });
                }, 300); // Small delay to allow for category switch animation
            }
        });
    });

    // Initialize the first category as active
    if (categoryButtons.length > 0) {
        const firstButton = categoryButtons[0];
        const firstCategory = firstButton.getAttribute('data-category');
        const firstCategoryElement = document.getElementById(firstCategory);
        
        if (firstCategoryElement) {
            firstButton.classList.add('active');
            firstCategoryElement.classList.add('active');
            console.log('Initialized first category:', firstCategory);
        }
    }

    // Test function to add a sample item to cart for testing
    function addTestItem() {
        const testItem = {
            name: 'Test Burger',
            price: 65,
            size: 'Enkelt',
            quantity: 1
        };
        cart.push(testItem);
        total += testItem.price;
        updateCartDisplay();
        console.log('Test item added to cart');
    }

    // Uncomment the line below to add a test item when page loads
    // addTestItem();
});

const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');

addToCartButtons.forEach(button => {
    button.addEventListener('click', function() {
        const itemName = this.getAttribute('data-name');
        const itemSize = this.getAttribute('data-size');
        const itemPrice = parseFloat(this.getAttribute('data-price'));
        addItemToCart(itemName, itemPrice, itemSize);
        console.log(`Added to cart: ${itemName}, ${itemSize}, ${itemPrice} DKK`);
    });
});



