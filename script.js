document.addEventListener("DOMContentLoaded", () => {

    /* =========================
       CONFIGURATION
    ========================= */

    const whatsappNumber = "628561422005";
    const storageKey = "maturedz-cart";

    /* =========================
       FORMAT RUPIAH
    ========================= */

    function formatRupiah(number) {
        return "IDR " + Number(number).toLocaleString("id-ID");
    }

    /* =========================
       SOUND SYSTEM
    ========================= */

    const bgSound = document.getElementById("bg-sound");
    const soundToggle = document.getElementById("sound-toggle");

    if (soundToggle && bgSound) {

        bgSound.volume = 0.4;

        function updateSoundButton() {
            soundToggle.textContent = bgSound.paused
                ? "SOUND: OFF"
                : "SOUND: ON";

            soundToggle.setAttribute(
                "aria-pressed",
                String(!bgSound.paused)
            );
        }

        soundToggle.addEventListener("click", async () => {

            if (bgSound.paused) {

                try {
                    await bgSound.play();
                } catch (error) {
                    showNotification("Audio unavailable", true);
                }

            } else {
                bgSound.pause();
            }

            updateSoundButton();

        });

        bgSound.addEventListener("play", updateSoundButton);
        bgSound.addEventListener("pause", updateSoundButton);

        updateSoundButton();

    }

    /* =========================
       LOCAL STORAGE
    ========================= */

    let cart = [];

    try {

        const savedCart = JSON.parse(
            localStorage.getItem(storageKey) || "[]"
        );

        if (Array.isArray(savedCart)) {

            cart = savedCart.filter(item =>
                item &&
                typeof item.product === "string" &&
                typeof item.size === "string" &&
                typeof item.color === "string" &&
                Number.isFinite(item.price) &&
                item.price > 0 &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            );

        }

    } catch (error) {

        cart = [];

    }

    function saveCart() {

        try {

            localStorage.setItem(
                storageKey,
                JSON.stringify(cart)
            );

        } catch (error) {

            console.warn("Cart storage unavailable");

        }

    }

    /* =========================
       CART ELEMENTS
    ========================= */

    const cartCount = document.getElementById("cart-count");

    const cartIcon = document.querySelector(".cart");

    const addButtons = document.querySelectorAll(
        ".add-to-cart-btn"
    );

    const checkoutBtn = document.getElementById(
        "checkout-btn"
    );

    /* =========================
       CART CALCULATION
    ========================= */

    function getTotalQuantity() {

        return cart.reduce((total, item) => {

            return total + item.quantity;

        }, 0);

    }

    function getTotalPrice() {

        return cart.reduce((total, item) => {

            return total + (item.price * item.quantity);

        }, 0);

    }

    function updateCart() {

        if (cartCount) {

            cartCount.textContent = getTotalQuantity();

        }

        saveCart();

        renderCart();

    }

    /* =========================
       NOTIFICATION SYSTEM
    ========================= */

    let notificationTimer;

    function showNotification(message, error = false) {

        const oldNotification = document.getElementById(
            "maturedz-notification"
        );

        if (oldNotification) {
            oldNotification.remove();
        }

        clearTimeout(notificationTimer);

        const notif = document.createElement("div");

        notif.id = "maturedz-notification";

        notif.textContent = message;

        notif.setAttribute(
            "role",
            error ? "alert" : "status"
        );

        Object.assign(notif.style, {

            position: "fixed",
            bottom: "20px",
            right: "20px",
            maxWidth: "calc(100vw - 40px)",
            boxSizing: "border-box",

            background: "#000000",
            color: error ? "#ff5555" : "#ffffff",

            border: error
                ? "1px solid #ff5555"
                : "1px solid #ffffff",

            padding: "15px 20px",

            fontSize: "12px",
            fontWeight: "700",

            zIndex: "99999",

            fontFamily: "Montserrat, sans-serif",

            textTransform: "uppercase"

        });

        document.body.appendChild(notif);

        notificationTimer = setTimeout(() => {

            notif.remove();

        }, 2500);

    }

    /* =========================
       ADD TO CART
    ========================= */

    addButtons.forEach(button => {

        button.addEventListener("click", () => {

            const product = button.dataset.product;
            const price = Number(button.dataset.price);

            const sizeElement = document.getElementById(
                button.dataset.size
            );

            const colorElement = document.getElementById(
                button.dataset.color
            );

            if (!sizeElement || !colorElement) {

                showNotification("Product unavailable", true);

                return;

            }

            const size = sizeElement.value;
            const color = colorElement.value;

            if (!size || !color) {

                showNotification("Select Size & Color", true);

                return;

            }

            if (!product || !Number.isFinite(price) || price <= 0) {

                showNotification("Invalid product price", true);

                return;

            }

            const existingProduct = cart.find(item =>

                item.product === product &&
                item.size === size &&
                item.color === color

            );

            if (existingProduct) {

                existingProduct.quantity += 1;

            } else {

                cart.push({

                    product,
                    size,
                    color,
                    price,
                    quantity: 1

                });

            }

            updateCart();

            showNotification(`${product} Added`);

            sizeElement.selectedIndex = 0;
            colorElement.selectedIndex = 0;

        });

    });

    /* =========================
       CREATE CART PANEL
    ========================= */

    const cartPanel = document.createElement("dialog");

    cartPanel.id = "cart-panel";

    cartPanel.setAttribute("aria-label", "Shopping cart");

    cartPanel.innerHTML = `

        <div class="cart-header">

            <h2>YOUR CART</h2>

            <button
                id="close-cart"
                type="button"
                aria-label="Close shopping cart">
                &times;
            </button>

        </div>

        <div id="cart-items"></div>

        <div class="cart-footer">

            <div class="cart-total">

                <span>SUBTOTAL</span>

                <strong id="cart-total-price">
                    IDR 0
                </strong>

            </div>

            <p class="cart-shipping">
                Shipping calculated via WhatsApp.
            </p>

            <button
                id="panel-checkout"
                type="button">

                CHECKOUT VIA WHATSAPP

            </button>

            <button
                id="clear-cart"
                type="button">

                CLEAR CART

            </button>

        </div>

    `;

    document.body.appendChild(cartPanel);

    const cartItems = document.getElementById("cart-items");

    const cartTotalPrice = document.getElementById(
        "cart-total-price"
    );

    const panelCheckout = document.getElementById(
        "panel-checkout"
    );

    const clearCart = document.getElementById(
        "clear-cart"
    );

    /* =========================
       CART PANEL STYLING
    ========================= */

    const cartStyle = document.createElement("style");

    cartStyle.textContent = `

        #cart-panel {

            position: fixed;
            inset: 0 0 0 auto;

            margin: 0;
            padding: 25px;

            width: 420px;
            max-width: 100vw;

            height: 100dvh;
            max-height: 100dvh;

            box-sizing: border-box;

            background: #0a0a0a;
            color: #ffffff;

            border: none;
            border-left: 1px solid #333;

            font-family: Montserrat, sans-serif;

            overflow-y: auto;

        }

        #cart-panel[open] {

            display: flex;
            flex-direction: column;

        }

        #cart-panel::backdrop {

            background: rgba(0, 0, 0, 0.75);

        }

        #cart-panel .cart-header {

            display: flex;
            justify-content: space-between;
            align-items: center;

            padding-bottom: 20px;
            border-bottom: 1px solid #333;

        }

        #cart-panel .cart-header h2 {

            margin: 0;
            font-size: 24px;
            font-weight: 900;

        }

        #close-cart {

            background: transparent;
            color: white;

            border: none;

            font-size: 32px;
            cursor: pointer;

        }

        #cart-items {

            flex: 1;
            padding: 20px 0;

        }

        #cart-panel .cart-item {

            padding: 20px 0;

            border-bottom: 1px solid #333;

        }

        #cart-panel .cart-item h3 {

            font-size: 15px;
            font-weight: 900;

            margin: 0 0 10px;

        }

        #cart-panel .cart-item p {

            color: #aaa;
            font-size: 12px;

            margin: 5px 0;

        }

        #cart-panel .cart-item-price {

            color: #fff;
            font-size: 13px;
            font-weight: 700;

            margin-top: 10px;

        }

        #cart-panel .quantity-control {

            display: flex;
            align-items: center;
            gap: 15px;

            margin-top: 15px;

        }

        #cart-panel .qty-btn {

            width: 32px;
            height: 32px;

            background: transparent;
            color: #fff;

            border: 1px solid #555;

            cursor: pointer;

        }

        #cart-panel .remove-btn {

            background: transparent;
            color: #aaa;

            border: none;

            font-size: 10px;
            text-decoration: underline;

            margin-left: auto;

            cursor: pointer;

        }

        #cart-panel .cart-footer {

            border-top: 1px solid #333;
            padding-top: 20px;

        }

        #cart-panel .cart-total {

            display: flex;
            justify-content: space-between;

            font-size: 16px;
            font-weight: 900;

            gap: 10px;

        }

        #cart-panel .cart-shipping {

            font-size: 10px;
            color: #aaa;

            margin: 12px 0;

        }

        #panel-checkout {

            width: 100%;
            padding: 15px;

            background: #fff;
            color: #000;

            border: none;

            font-family: Montserrat, sans-serif;
            font-weight: 900;

            cursor: pointer;

            margin-top: 15px;

        }

        #panel-checkout:hover {

            background: #cccccc;

        }

        #clear-cart {

            width: 100%;
            padding: 12px;

            background: transparent;
            color: #aaa;

            border: 1px solid #333;

            margin-top: 10px;

            cursor: pointer;

        }

        #cart-panel button:disabled {

            opacity: 0.4;
            cursor: not-allowed;

        }

        #cart-panel .empty-cart {

            padding: 40px 0;

            color: #777;

            text-align: center;

            font-size: 13px;
            font-weight: 700;

        }

        @media (max-width: 480px) {

            #cart-panel {

                width: 100%;
                padding: 20px;

            }

        }

    `;

    document.head.appendChild(cartStyle);

    /* =========================
       OPEN & CLOSE CART
    ========================= */

    function openCart() {

        renderCart();

        if (!cartPanel.open) {

            cartPanel.showModal();

        }

    }

    function closeCart() {

        cartPanel.close();

    }

    if (cartIcon) {

        cartIcon.style.cursor = "pointer";

        cartIcon.addEventListener("click", openCart);

        cartIcon.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                openCart();

            }

        });

    }

    document.getElementById("close-cart")
        .addEventListener("click", closeCart);

    cartPanel.addEventListener("click", event => {

        if (event.target === cartPanel) {

            const rect = cartPanel.getBoundingClientRect();

            if (

                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom

            ) {

                closeCart();

            }

        }

    });

    /* =========================
       RENDER CART
    ========================= */

    function renderCart() {

        cartItems.replaceChildren();

        if (cart.length === 0) {

            const empty = document.createElement("p");

            empty.className = "empty-cart";

            empty.textContent = "YOUR CART IS EMPTY.";

            cartItems.appendChild(empty);

        }

        cart.forEach((item, index) => {

            const cartItem = document.createElement("div");

            cartItem.className = "cart-item";

            cartItem.innerHTML = `

                <h3></h3>

                <p class="item-size"></p>

                <p class="item-color"></p>

                <div class="cart-item-price"></div>

                <div class="quantity-control">

                    <button
                        class="qty-btn"
                        type="button"
                        data-action="minus"
                        aria-label="Decrease quantity">
                        -
                    </button>

                    <span class="item-quantity"></span>

                    <button
                        class="qty-btn"
                        type="button"
                        data-action="plus"
                        aria-label="Increase quantity">
                        +
                    </button>

                    <button
                        class="remove-btn"
                        type="button"
                        data-action="remove">
                        REMOVE
                    </button>

                </div>

            `;

            cartItem.querySelector("h3").textContent =
                item.product;

            cartItem.querySelector(".item-size").textContent =
                `SIZE: ${item.size}`;

            cartItem.querySelector(".item-color").textContent =
                `COLOR: ${item.color}`;

            cartItem.querySelector(".cart-item-price").textContent =
                formatRupiah(item.price * item.quantity);

            cartItem.querySelector(".item-quantity").textContent =
                item.quantity;

            cartItem.querySelectorAll("[data-action]")
                .forEach(button => {

                    button.addEventListener("click", () => {

                        changeCart(
                            index,
                            button.dataset.action
                        );

                    });

                });

            cartItems.appendChild(cartItem);

        });

        cartTotalPrice.textContent = formatRupiah(
            getTotalPrice()
        );

        panelCheckout.disabled = cart.length === 0;

        clearCart.disabled = cart.length === 0;

    }

    /* =========================
       CHANGE QUANTITY
    ========================= */

    function changeCart(index, action) {

        if (!cart[index]) return;

        if (action === "plus") {

            cart[index].quantity++;

        }

        if (action === "minus") {

            cart[index].quantity--;

            if (cart[index].quantity <= 0) {

                cart.splice(index, 1);

            }

        }

        if (action === "remove") {

            cart.splice(index, 1);

            showNotification("Product Removed");

        }

        updateCart();

    }

    /* =========================
       CLEAR CART
    ========================= */

    clearCart.addEventListener("click", () => {

        if (cart.length === 0) return;

        const confirmed = window.confirm(
            "Remove all products from your cart?"
        );

        if (!confirmed) return;

        cart = [];

        updateCart();

        showNotification("Cart Cleared");

    });

    /* =========================
       CHECKOUT WHATSAPP
    ========================= */

    function checkoutWhatsApp() {

        if (cart.length === 0) {

            showNotification("Cart Empty", true);

            return;

        }

        let message = `Halo MATUREDZINTHOUGHT,

Saya ingin melakukan pemesanan:

*DROP 001 — ORDER DETAILS*

`;

        cart.forEach((item, index) => {

            message +=
`${index + 1}. *${item.product}*
Size: ${item.size}
Color: ${item.color}
Quantity: ${item.quantity}
Price: ${formatRupiah(item.price)}
Subtotal: ${formatRupiah(item.price * item.quantity)}

`;

        });

        message +=
`----------------------------
Total Item: ${getTotalQuantity()}
*TOTAL: ${formatRupiah(getTotalPrice())}*
----------------------------

Nama:
Alamat Pengiriman:

Mohon konfirmasi ketersediaan barang dan biaya pengiriman.

Terima kasih.

MATURE FOR FUTURE.`;

        const whatsappURL =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

        window.open(
            whatsappURL,
            "_blank",
            "noopener,noreferrer"
        );

    }

    if (checkoutBtn) {

        checkoutBtn.addEventListener(
            "click",
            checkoutWhatsApp
        );

    }

    panelCheckout.addEventListener(
        "click",
        checkoutWhatsApp
    );

    /* =========================
       INITIALIZATION
    ========================= */

    updateCart();

});