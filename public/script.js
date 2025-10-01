document.addEventListener('DOMContentLoaded', async () => {
    
    // --- Authentication State ---
    let currentUser = null;

    // --- UI Elements ---
    const authLinks = document.getElementById('auth-links');
    const userInfo = document.getElementById('user-info');
    const usernameDisplay = document.getElementById('username-display');
    const logoutButton = document.getElementById('logout-button');
    const cartCountElement = document.getElementById('cart-count');
    const addToCartButtons = document.querySelectorAll('.add-to-cart');

    // --- Functions ---

    // Updates the UI based on login status
    const updateUI = (user) => {
        if (user) {
            currentUser = user;
            authLinks.style.display = 'none';
            userInfo.style.display = 'flex';
            usernameDisplay.textContent = `Hi, ${user.username}`;
        } else {
            currentUser = null;
            authLinks.style.display = 'flex';
            userInfo.style.display = 'none';
        }
    };

    // Checks login status with the server
    const checkAuthStatus = async () => {
        try {
            const response = await fetch('/api/check-auth');
            const data = await response.json();
            if (data.loggedIn) {
                updateUI(data.user);
            } else {
                updateUI(null);
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            updateUI(null);
        }
    };

    // --- Cart Logic ---
    let cart = JSON.parse(localStorage.getItem('herablesCart')) || [];

    const updateCartCount = () => {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountElement.textContent = totalItems;
    };

    const saveCart = () => {
        localStorage.setItem('herablesCart', JSON.stringify(cart));
        updateCartCount();
    };

    // --- Event Listeners ---

    // Add to Cart Buttons
    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            // *** REQUIRE LOGIN TO ADD TO CART ***
            if (!currentUser) {
                alert('Please log in to add items to your cart.');
                window.location.href = '/login.html';
                return;
            }

            const productId = e.target.dataset.id;
            const productName = e.target.dataset.name;
            const productPrice = parseFloat(e.target.dataset.price);
            const productImage = e.target.dataset.image;

            const existingItem = cart.find(item => item.id === productId);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({ id: productId, name: productName, price: productPrice, image: productImage, quantity: 1 });
            }
            saveCart();
            // A subtle confirmation instead of an alert
            button.textContent = 'Added!';
            setTimeout(() => { button.textContent = 'Add to Cart'; }, 1500);
        });
    });

    // Logout Button
    if (logoutButton) {
        logoutButton.addEventListener('click', async () => {
            await fetch('/api/logout');
            updateUI(null);
            // Optional: Clear cart on logout
            cart = [];
            saveCart();
            window.location.href = '/';
        });
    }


    // --- Cart Page Specific Logic ---
    const cartItemsContainer = document.getElementById('cart-items-container');
    const totalPriceElement = document.getElementById('total-price');

    const renderCartItems = () => {
        if (!cartItemsContainer) return; 

        cartItemsContainer.innerHTML = '';
        let totalPrice = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
        } else {
            cart.forEach(item => {
                totalPrice += item.price * item.quantity;
                cartItemsContainer.innerHTML += `
                    <div class="cart-item" data-id="${item.id}">
                        <img src="${item.image}" alt="${item.name}">
                        <div class="item-details"><h3>${item.name}</h3><p>$${item.price.toFixed(2)}</p></div>
                        <div class="quantity-controls"><button class="decrease-quantity">-</button><span>${item.quantity}</span><button class="increase-quantity">+</button></div>
                        <button class="remove-item">Remove</button>
                    </div>`;
            });
        }
        
        if (totalPriceElement) {
           totalPriceElement.textContent = totalPrice.toFixed(2);
        }
    };
    
    if (cartItemsContainer) {
        cartItemsContainer.addEventListener('click', e => {
            const cartItemElement = e.target.closest('.cart-item');
            if (!cartItemElement) return;
            const productId = cartItemElement.dataset.id;
            const item = cart.find(i => i.id === productId);

            if (e.target.classList.contains('increase-quantity')) item.quantity++;
            if (e.target.classList.contains('decrease-quantity') && item.quantity > 1) item.quantity--;
            if (e.target.classList.contains('remove-item')) cart = cart.filter(i => i.id !== productId);

            saveCart();
            renderCartItems();
        });
    }

    // --- Initial Load ---
    await checkAuthStatus();
    updateCartCount();
    renderCartItems();
});

