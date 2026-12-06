
/* =========================================
   MR. ANDREW'S COOKIES
   MAIN JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS

    const productGrid = document.getElementById("product-grid");
    const productTotal = document.getElementById("product-total");
    const filterButtons = document.getElementById("filter-buttons");
    const searchInput = document.getElementById("product-search");
    const sortSelect = document.getElementById("product-sort");
    const noProducts = document.getElementById("no-products");

    const cartDrawer = document.getElementById("cart-drawer");
    const cartOverlay = document.getElementById("cart-overlay");
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const drawerCount = document.getElementById("drawer-count");
    const cartSubtotal = document.getElementById("cart-subtotal");
    const cartFooter = document.getElementById("cart-footer");
    const emptyCart = document.getElementById("empty-cart");

    const checkoutModal = document.getElementById("checkout-modal");
    const checkoutForm = document.getElementById("checkout-form");

    // STATE

    let activeFilter = "All";
    let cart = loadCart();


    // HELPERS

    function money(amount) {
        return "$" + amount.toFixed(2);
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function getProduct(id) {
        return products.find(product => product.id === id);
    }

    function getImage(product) {
        return typeof product.image === "string"
            ? product.image.trim()
            : "";
    }

    function placeholder(icon = "♡") {
        return `
            <div class="image-placeholder">
                <span>${icon}</span>
                <small>MADE WITH LOVE</small>
            </div>
        `;
    }

    function loadCart() {
        try {
            const saved = JSON.parse(localStorage.getItem("mrAndrewsCart"));

            if (!Array.isArray(saved)) return [];

            return saved.filter(item => {
                return getProduct(item.id) &&
                    Number.isSafeInteger(item.qty) &&
                    item.qty > 0;
            });

        } catch {
            return [];
        }
    }

    function saveCart() {
        try {
            localStorage.setItem("mrAndrewsCart", JSON.stringify(cart));
        } catch {
            showToast("Your cart could not be saved.");
        }
    }

    function getCartQuantity() {
        return cart.reduce((total, item) => total + item.qty, 0);
    }


    // PRICING ENGINE

    /*
        Finds the cheapest exact combination of packs.

        Example:
        1 = $3.99
        3 = $9.99
        6 = $18.99

        4 items = 3 pack + 1 individual
        6 items = 6 pack
        7 items = 6 pack + 1 individual

        Uses integer cents to avoid floating-point
        rounding problems.
    */

    function calculatePrice(product, quantity) {

        if (!product || quantity <= 0) return 0;

        const tiers = product.priceTiers
            .map(tier => ({
                qty: Number(tier.qty),
                cents: Math.round(Number(tier.price) * 100)
            }))
            .filter(tier =>
                Number.isSafeInteger(tier.qty) &&
                tier.qty > 0 &&
                Number.isSafeInteger(tier.cents) &&
                tier.cents >= 0 &&
                tier.qty <= quantity
            );

        if (!tiers.some(tier => tier.qty === 1)) {
            throw new Error("Every product must have an individual price tier.");
        }

        // Dynamic programming: cheapest exact price for each quantity.

        const dp = new Array(quantity + 1).fill(Infinity);
        dp[0] = 0;

        for (let i = 1; i <= quantity; i++) {
            for (const tier of tiers) {
                if (tier.qty <= i) {
                    dp[i] = Math.min(
                        dp[i],
                        dp[i - tier.qty] + tier.cents
                    );
                }
            }
        }

        return dp[quantity] / 100;
    }


    function getStartingPrice(product) {
        const single = product.priceTiers.find(t => t.qty === 1);
        return single ? single.price : 0;
    }


    // TOAST NOTIFICATIONS

    function showToast(message) {

        const container = document.getElementById("toast-container");

        const toast = document.createElement("div");
        toast.className = "toast";
        toast.textContent = message;

        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add("removing");

            setTimeout(() => toast.remove(), 250);

        }, 2500);
    }


    // IMAGE HANDLING

    function setupImage(img, imageURL, icon = "♡") {

        const wrapper = img.parentElement;

        if (!imageURL) {
            img.remove();
            wrapper.insertAdjacentHTML("afterbegin", placeholder(icon));
            return;
        }

        img.src = imageURL;

        img.addEventListener("error", () => {
            if (img.dataset.failed) return;

            img.dataset.failed = "true";
            img.remove();
            wrapper.insertAdjacentHTML("afterbegin", placeholder(icon));

        }, { once: true });
    }


function setupStaticImages() {

    const heroImage = document.querySelector('[data-placeholder="hero"]');
    const aboutImage = document.querySelector('[data-placeholder="about"]');

    // Hero image
    if (heroImage) {
        setupImage(
            heroImage,
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHYNtBGnt8XxycPSo6AYHekVHW4VV5o5KHXaVmCuKapg&s=10"
        );
    }

    // About image — YOUR CUSTOM IMAGE
    if (aboutImage) {
        setupImage(
            aboutImage,
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4-BtrSMfzAab9a-LnzD-gPNfEs5ey8N8i6OmMKjw6aQ&s",
            "♡"
        );
    }
}


    // PRODUCT DISPLAY

    function renderProducts() {

        let filtered = products.filter(product => {

            const matchesCategory =
                activeFilter === "All" ||
                product.category === activeFilter;

            const query = searchInput.value.toLowerCase().trim();

            const matchesSearch =
                product.name.toLowerCase().includes(query) ||
                product.description.toLowerCase().includes(query) ||
                product.category.toLowerCase().includes(query);

            return matchesCategory && matchesSearch;
        });


        // SORTING

        const sorting = sortSelect.value;

        if (sorting === "price-low") {
            filtered.sort((a, b) =>
                getStartingPrice(a) - getStartingPrice(b)
            );
        }

        if (sorting === "price-high") {
            filtered.sort((a, b) =>
                getStartingPrice(b) - getStartingPrice(a)
            );
        }

        if (sorting === "name") {
            filtered.sort((a, b) =>
                a.name.localeCompare(b.name)
            );
        }

        if (sorting === "featured") {
            filtered.sort((a, b) =>
                Number(b.featured) - Number(a.featured)
            );
        }


        productTotal.textContent =
            `${filtered.length} ${filtered.length === 1 ? "TREAT" : "TREATS"}`;

        noProducts.classList.toggle("hidden", filtered.length !== 0);

        productGrid.classList.toggle("hidden", filtered.length === 0);


        productGrid.innerHTML = filtered.map((product, index) => {

            const image = getImage(product);
            const startingPrice = getStartingPrice(product);

            const safeName = escapeHTML(product.name);
            const safeDescription = escapeHTML(product.description);
            const safeCategory = escapeHTML(product.category);
            const safeBadge = escapeHTML(product.badge || "");

            return `
                <article class="product-card" style="animation-delay:${index * 70}ms">

                    <div class="product-image">

                        ${image
                            ? `<img src="${escapeHTML(image)}" alt="${safeName}" loading="lazy">`
                            : placeholder("♡")
                        }

                        ${product.badge
                            ? `<span class="product-badge">${safeBadge}</span>`
                            : ""
                        }

                    </div>

                    <div class="product-info">

                        <span class="product-category">${safeCategory}</span>

                        <h3>${safeName}</h3>

                        <p class="product-description">${safeDescription}</p>

                        <div class="product-price">
                            <span>Starting at</span>
                            <strong>${money(startingPrice)}</strong>
                        </div>

                        <div class="product-card-actions">

                            <select
                                class="quantity-select"
                                data-quantity="${product.id}"
                                aria-label="Quantity for ${safeName}"
                            >
                                ${[1, 2, 3, 4, 6, 12].map(qty =>
                                    `<option value="${qty}">${qty} ${qty === 1 ? "item" : "items"}</option>`
                                ).join("")}
                            </select>

                            <button
                                class="add-button"
                                data-add="${product.id}"
                            >
                                + Add to Cart
                            </button>

                        </div>

                    </div>

                </article>
            `;

        }).join("");


        // Handle broken product images.

        productGrid.querySelectorAll(".product-image img").forEach(img => {

            img.addEventListener("error", () => {

                if (img.dataset.failed) return;

                img.dataset.failed = "true";
                img.remove();

                const wrapper = productGrid.querySelector(
                    `[data-placeholder="${img.dataset.product}"]`
                );

                if (wrapper) wrapper.innerHTML = placeholder();

            }, { once: true });

        });
    }


    // FILTERS

    filterButtons.addEventListener("click", event => {

        const button = event.target.closest("[data-filter]");

        if (!button) return;

        activeFilter = button.dataset.filter;

        filterButtons.querySelectorAll(".filter-button").forEach(btn => {
            btn.classList.toggle("active", btn === button);
        });

        renderProducts();
    });


    searchInput.addEventListener("input", renderProducts);
    sortSelect.addEventListener("change", renderProducts);


    document.getElementById("reset-filters").addEventListener("click", () => {

        activeFilter = "All";
        searchInput.value = "";
        sortSelect.value = "featured";

        filterButtons.querySelectorAll(".filter-button").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.filter === "All");
        });

        renderProducts();
    });


    // ADD TO CART

    productGrid.addEventListener("click", event => {

        const button = event.target.closest("[data-add]");

        if (!button) return;

        const id = button.dataset.add;
        const product = getProduct(id);

        const quantitySelect = productGrid.querySelector(
            `[data-quantity="${id}"]`
        );

        const quantity = Number(quantitySelect.value);

        if (!product || !Number.isSafeInteger(quantity) || quantity < 1) {
            return;
        }

        const existing = cart.find(item => item.id === id);

        if (existing) {
            existing.qty += quantity;
        } else {
            cart.push({
                id: id,
                qty: quantity
            });
        }

        saveCart();
        renderCart();

        showToast(`${quantity} × ${product.name} added to your cart!`);

        const originalText = button.textContent;

        button.textContent = "✓ Added!";
        button.style.background = "var(--green)";

        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = "";
        }, 1000);

    });


    // CART MANAGEMENT

    function renderCart() {

        const totalQuantity = getCartQuantity();

        const totalPrice = cart.reduce((total, item) => {

            const product = getProduct(item.id);

            return total + calculatePrice(product, item.qty);

        }, 0);

        cartCount.textContent = totalQuantity;
        drawerCount.textContent = `(${totalQuantity})`;
        cartSubtotal.textContent = money(totalPrice);

        const isEmpty = cart.length === 0;

        emptyCart.classList.toggle("hidden", !isEmpty);
        cartFooter.classList.toggle("hidden", isEmpty);
        cartItems.classList.toggle("hidden", isEmpty);


        cartItems.innerHTML = cart.map(item => {

            const product = getProduct(item.id);

            if (!product) return "";

            const image = getImage(product);

            return `
                <div class="cart-item">

                    <div class="cart-item-image">
                        ${image
                            ? `<img src="${escapeHTML(image)}" alt="${escapeHTML(product.name)}">`
                            : placeholder("♡")
                        }
                    </div>

                    <div class="cart-item-info">

                        <h3>${escapeHTML(product.name)}</h3>

                        <span>${escapeHTML(product.category)}</span>

                        <div class="cart-item-bottom">

                            <div class="cart-quantity">

                                <button
                                    data-decrease="${item.id}"
                                    aria-label="Decrease quantity"
                                >−</button>

                                <span>${item.qty}</span>

                                <button
                                    data-increase="${item.id}"
                                    aria-label="Increase quantity"
                                >+</button>

                            </div>

                            <strong>${money(calculatePrice(product, item.qty))}</strong>

                        </div>

                        <button class="remove-item" data-remove="${item.id}">
                            Remove
                        </button>

                    </div>

                </div>
            `;

        }).join("");


        // Broken cart images.

        cartItems.querySelectorAll(".cart-item-image img").forEach(img => {
            img.addEventListener("error", () => {
                img.remove();
                img.parentElement.innerHTML = placeholder();
            }, { once: true });
        });
    }


    cartItems.addEventListener("click", event => {

        const decrease = event.target.closest("[data-decrease]");
        const increase = event.target.closest("[data-increase]");
        const remove = event.target.closest("[data-remove]");

        if (decrease) {
            const item = cart.find(i => i.id === decrease.dataset.decrease);

            if (item) {
                item.qty--;

                if (item.qty <= 0) {
                    cart = cart.filter(i => i.id !== item.id);
                }
            }
        }

        if (increase) {
            const item = cart.find(i => i.id === increase.dataset.increase);

            if (item && item.qty < 999) {
                item.qty++;
            }
        }

        if (remove) {
            cart = cart.filter(i => i.id !== remove.dataset.remove);
        }

        saveCart();
        renderCart();

    });


    // CART DRAWER

    function openCart() {
        cartDrawer.classList.add("active");
        cartOverlay.classList.add("active");

        cartDrawer.setAttribute("aria-hidden", "false");

        document.body.classList.add("no-scroll");
    }

    function closeCart() {
        cartDrawer.classList.remove("active");
        cartOverlay.classList.remove("active");

        cartDrawer.setAttribute("aria-hidden", "true");

        document.body.classList.remove("no-scroll");
    }

    document.getElementById("open-cart").addEventListener("click", openCart);
    document.getElementById("close-cart").addEventListener("click", closeCart);
    cartOverlay.addEventListener("click", closeCart);

    document.getElementById("continue-shopping").addEventListener("click", closeCart);
    document.getElementById("continue-shopping-bottom").addEventListener("click", closeCart);


    // CHECKOUT

    function openCheckout() {

        if (cart.length === 0) {
            showToast("Your cart is empty!");
            return;
        }

        closeCart();

        const total = cart.reduce((sum, item) => {
            return sum + calculatePrice(getProduct(item.id), item.qty);
        }, 0);

        document.getElementById("checkout-total").textContent = money(total);

        document.getElementById("checkout-items").innerHTML =
            cart.map(item => {

                const product = getProduct(item.id);

                return `
                    <p>
                        ${item.qty} × ${escapeHTML(product.name)}
                        — ${money(calculatePrice(product, item.qty))}
                    </p>
                `;

            }).join("");


        document.getElementById("checkout-content").classList.remove("hidden");
        document.getElementById("order-success").classList.add("hidden");

        checkoutModal.classList.add("active");
        checkoutModal.setAttribute("aria-hidden", "false");

        document.body.classList.add("no-scroll");
    }


    function closeCheckout() {

        checkoutModal.classList.remove("active");
        checkoutModal.setAttribute("aria-hidden", "true");

        document.body.classList.remove("no-scroll");
    }


    document.getElementById("checkout-button").addEventListener("click", openCheckout);

    document.getElementById("close-checkout").addEventListener("click", closeCheckout);

    checkoutModal.addEventListener("click", event => {
        if (event.target === checkoutModal) {
            closeCheckout();
        }
    });


    // PLACE SHOWCASE ORDER

    checkoutForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!checkoutForm.reportValidity()) return;

        if (cart.length === 0) {
            closeCheckout();
            showToast("Your cart is empty!");
            return;
        }

        const formData = new FormData(checkoutForm);

        const firstName = formData.get("firstName");
        const lastName = formData.get("lastName");
        const email = formData.get("email");
        const orderType = formData.get("orderType");
        const notes = formData.get("notes");

        const orderNumber = "MAC-" + Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

        const total = cart.reduce((sum, item) => {
            return sum + calculatePrice(getProduct(item.id), item.qty);
        }, 0);

        const orderItems = cart.map(item => {

            const product = getProduct(item.id);

            return {
                name: product.name,
                quantity: item.qty,
                price: calculatePrice(product, item.qty)
            };

        });

        const order = {
            orderNumber,
            firstName,
            lastName,
            email,
            orderType,
            notes,
            total,
            items: orderItems,
            createdAt: new Date().toISOString()
        };

        // Showcase only. No real submission or payment.

        console.log("SHOWCASE ORDER:", order);


        document.getElementById("checkout-content").classList.add("hidden");

        const success = document.getElementById("order-success");

        success.classList.remove("hidden");

        document.getElementById("success-details").innerHTML = `
            <p><strong>Order:</strong> ${escapeHTML(orderNumber)}</p>
            <p><strong>Name:</strong> ${escapeHTML(firstName)} ${escapeHTML(lastName)}</p>
            <p><strong>Order Type:</strong> ${escapeHTML(orderType)}</p>
            <p><strong>Email:</strong> ${escapeHTML(email)}</p>
            <p><strong>Total:</strong> ${money(total)}</p>
            <p><strong>Items:</strong> ${orderItems.length} different products</p>
        `;

        cart = [];

        saveCart();
        renderCart();

        checkoutForm.reset();

    });


    // FINISH ORDER

    document.getElementById("finish-order").addEventListener("click", () => {

        closeCheckout();

        document.getElementById("checkout-content").classList.remove("hidden");
        document.getElementById("order-success").classList.add("hidden");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        showToast("Thanks for visiting Mr. Andrew's Cookies!");

    });


    // MOBILE NAVIGATION

    const mobileButton = document.getElementById("mobile-menu-button");
    const mobileMenu = document.getElementById("mobile-menu");

    mobileButton.addEventListener("click", () => {

        const isOpen = mobileMenu.classList.toggle("active");

        mobileButton.setAttribute("aria-expanded", String(isOpen));

    });

    mobileMenu.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            mobileMenu.classList.remove("active");
            mobileButton.setAttribute("aria-expanded", "false");
        });

    });


    // KEYBOARD CONTROLS

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closeCart();
            closeCheckout();

            mobileMenu.classList.remove("active");
            mobileButton.setAttribute("aria-expanded", "false");

        }

    });


    // FOOTER YEAR

    document.getElementById("year").textContent =
        new Date().getFullYear();


    // INITIALIZE

    setupStaticImages();
    renderProducts();
    renderCart();

});
