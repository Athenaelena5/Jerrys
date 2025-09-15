// Shopping Cart JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize cart
    loadCart();
    updateTotals();
    
    // Event listeners for delivery options
    const deliveryRadios = document.querySelectorAll('input[name="delivery"]');
    deliveryRadios.forEach(radio => {
        radio.addEventListener('change', updateTotals);
    });
    
    // Event listener for checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            // Handle checkout - you can redirect to a checkout page or show a modal
            alert('Checkout functionality will be implemented here');
        });
    }
});

// Load cart items from localStorage
function loadCart() {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const cartContainer = document.getElementById('cart-items');
    const emptyCart = document.getElementById('empty-cart');
    
    if (!cartContainer || !emptyCart) {
        console.error('Cart container elements not found');
        return;
    }
    
    if (cartItems.length === 0) {
        emptyCart.style.display = 'block';
        return;
    }
    
    emptyCart.style.display = 'none';
    
    // Clear existing items
    const existingItems = cartContainer.querySelectorAll('.cart-item');
    existingItems.forEach(item => item.remove());
    
    // Add cart items
    cartItems.forEach(item => {
        const cartItemElement = createCartItemElement(item);
        cartContainer.appendChild(cartItemElement);
    });
}

// Create cart item element
function createCartItemElement(item) {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.dataset.itemId = item.id;
    
    cartItem.innerHTML = `
        <div class="cart-item-image">
            <img src="${item.image || 'images/pepperonii.jpg'}" alt="${item.name}">
        </div>
        <div class="cart-item-details">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-description">${item.description || 'Lækker mad fra Jerry\'s Restaurant'}</div>
            <div class="cart-item-info">
                <span>Størrelse: ${item.size}</span>
                <span>Antal: ${item.quantity}</span>
            </div>
            <div class="cart-item-actions">
                <button class="cart-item-action" onclick="editItem('${item.id}')">Rediger</button>
                <button class="cart-item-action" onclick="removeItem('${item.id}')">Fjern</button>
            </div>
        </div>
        <div class="cart-item-price">
            <div class="price">${item.price} DKK</div>
            <div class="cart-item-quantity">
                <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                <span class="quantity-display">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
            </div>
            <button class="delete-btn" onclick="removeItem('${item.id}')" title="Fjern fra kurv">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" fill="currentColor"/>
                </svg>
            </button>
        </div>
    `;
    
    return cartItem;
}

// Update item quantity
function updateQuantity(itemId, change) {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const itemIndex = cartItems.findIndex(item => item.id === itemId);
    
    if (itemIndex !== -1) {
        cartItems[itemIndex].quantity += change;
        
        if (cartItems[itemIndex].quantity <= 0) {
            cartItems.splice(itemIndex, 1);
        }
        
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        loadCart();
        updateTotals();
    }
}

// Remove item from cart
function removeItem(itemId) {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const updatedItems = cartItems.filter(item => item.id !== itemId);
    
    localStorage.setItem('cartItems', JSON.stringify(updatedItems));
    loadCart();
    updateTotals();
}

// Edit item (placeholder function)
function editItem(itemId) {
    // Redirect to menu to edit the item
    window.location.href = 'menukort.html';
}

// Update totals based on cart items and delivery option
function updateTotals() {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const deliveryRadio = document.querySelector('input[name="delivery"]:checked');
    const deliveryOption = deliveryRadio ? deliveryRadio.value : 'delivery';
    
    // Calculate subtotal
    const subtotal = cartItems.reduce((total, item) => {
        return total + (parseInt(item.price) * item.quantity);
    }, 0);
    
    // Calculate delivery fee
    const deliveryFee = deliveryOption === 'delivery' ? 30 : 0;
    
    // Calculate total
    const total = subtotal + deliveryFee;
    
    // Update display elements safely
    const subtotalElement = document.getElementById('subtotal');
    const deliveryFeeElement = document.getElementById('delivery-fee');
    const totalElement = document.getElementById('total');
    const itemCountElement = document.getElementById('item-count');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    if (subtotalElement) subtotalElement.textContent = `${subtotal} DKK`;
    if (deliveryFeeElement) deliveryFeeElement.textContent = `${deliveryFee} DKK`;
    if (totalElement) totalElement.textContent = `${total} DKK`;
    
    // Update item count
    const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);
    if (itemCountElement) itemCountElement.textContent = itemCount;
    
    // Enable/disable checkout button
    if (checkoutBtn) {
        if (cartItems.length > 0) {
            checkoutBtn.disabled = false;
            checkoutBtn.textContent = 'Gå til Checkout';
        } else {
            checkoutBtn.disabled = true;
            checkoutBtn.textContent = 'Kurv er tom';
        }
    }
    
    // Update delivery fee visibility and address field
    const deliveryFeeRow = document.querySelector('.delivery-fee');
    const addressField = document.querySelector('.delivery-address');
    
    if (deliveryOption === 'pickup') {
        if (deliveryFeeRow) deliveryFeeRow.style.display = 'none';
        if (addressField) addressField.classList.remove('show');
    } else {
        if (deliveryFeeRow) deliveryFeeRow.style.display = 'flex';
        if (addressField) addressField.classList.add('show');
    }
}

// Add sample items for testing (remove in production)
function addSampleItems() {
    const sampleItems = [
        {
            id: '1',
            name: 'Margherita Pizza',
            size: 'Mellem 29x29',
            price: 89,
            quantity: 1,
            image: 'images/margarita.jpg',
            description: 'Klassisk Margherita med ost & tomatsauce'
        },
        {
            id: '2',
            name: 'Pepperoni Pizza',
            size: 'Stor 40x40',
            price: 109,
            quantity: 2,
            image: 'images/pepperonii.jpg',
            description: 'Pepperoni, skinke, løg, peberfrugt og oliven'
        },
        {
            id: '3',
            name: 'BBQ Chicken Pizza',
            size: 'Lille 26x26',
            price: 79,
            quantity: 1,
            image: 'images/pepperonii.jpg',
            description: 'Grillet kylling med BBQ sauce og løg'
        }
    ];
    
    localStorage.setItem('cartItems', JSON.stringify(sampleItems));
    loadCart();
    updateTotals();
}

// Uncomment the line below to add sample items for testing
// addSampleItems();
