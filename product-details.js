
/* ==========================================
   TOO GOOD BITES & GRILL — DISH DETAILS PAGE
========================================== */

const BUSINESS_WHATSAPP = "233595856187";
const BUSINESS_PHONE = "+233595856187";

const CURRENCY = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
  minimumFractionDigits: 2
});

const money = value =>
  CURRENCY.format(Number(value) || 0).replace("GHS", "GH₵");

const productId = new URLSearchParams(
  window.location.search
).get("id");

const detailsContainer = document.querySelector("#productDetails");
const relatedContainer = document.querySelector("#relatedProducts");
const toast = document.querySelector("#productToast");

let products = [];
let currentProduct = null;
let selectedQuantity = 1;
let toastTimer;

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("bites-cart") || "{}");
  } catch {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem("bites-cart", JSON.stringify(cart));
  renderCart();
}

function renderCart() {
  const cart = getCart();
  const entries = Object.values(cart);
  const totalCount = entries.reduce((sum, item) => sum + item.qty, 0);
  const totalCost = entries.reduce((sum, item) => sum + item.qty * item.price, 0);

  const cartCountEl = document.querySelector("#cartCount");
  const mobileCartCountEl = document.querySelector("#mobileCartCount");
  const drawerCountEl = document.querySelector("#drawerCount");
  const cartTotalEl = document.querySelector("#cartTotal");
  const cartItemsEl = document.querySelector("#cartItems");

  if (cartCountEl) cartCountEl.textContent = totalCount;
  if (mobileCartCountEl) mobileCartCountEl.textContent = totalCount;
  if (drawerCountEl) drawerCountEl.textContent = totalCount;
  if (cartTotalEl) cartTotalEl.textContent = money(totalCost);

  if (!cartItemsEl) return;

  cartItemsEl.innerHTML = entries.length
    ? entries.map(item => `
      <div class="cart-line">
        <img src="${escapeHTML(item.image)}" alt="">
        <div>
          <strong>${escapeHTML(item.name)}</strong>
          <small>${money(item.price)} each</small>
          <div class="quantity">
            <button data-qty="${escapeHTML(item.id)}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <b>${item.qty}</b>
            <button data-qty="${escapeHTML(item.id)}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div>
          <div class="line-price">${money(item.price * item.qty)}</div>
          <button class="remove-line" data-remove="${escapeHTML(item.id)}">Remove</button>
        </div>
      </div>
    `).join("")
    : `
      <div class="empty-cart">
        <h3>Your order is empty</h3>
        <p>Explore the menu and add your favourite dishes to your order.</p>
      </div>
    `;
}

function setCartQty(id, delta) {
  const cart = getCart();
  if (!cart[id]) return;
  cart[id].qty += delta;
  if (cart[id].qty <= 0) delete cart[id];
  saveCart(cart);
}

function removeCartItem(id) {
  const cart = getCart();
  if (!cart[id]) return;
  delete cart[id];
  saveCart(cart);
}

function openCart() {
  document.querySelector("#cartDrawer")?.classList.add("open");
  document.querySelector("#overlay")?.classList.add("open");
  document.querySelector("#cartDrawer")?.setAttribute("aria-hidden", "false");
}

function closeCart() {
  document.querySelector("#cartDrawer")?.classList.remove("open");
  document.querySelector("#overlay")?.classList.remove("open");
  document.querySelector("#cartDrawer")?.setAttribute("aria-hidden", "true");
}

function addToCart(product, quantity = 1) {
  const cart = getCart();

  if (cart[product.id]) {
    cart[product.id].qty += quantity;
  } else {
    cart[product.id] = {
      ...product,
      qty: quantity
    };
  }

  saveCart(cart);
  notify(`${product.name} added to your order`);
  document.dispatchEvent(new CustomEvent("cart:item-added", {
    detail: { name: product.name }
  }));
}

function whatsappUrl(message) {
  return `https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

/* PRODUCT DETAILS */

function renderProduct(product) {
  currentProduct = product;

  document.title = `${product.name} | Too Good Bites & Grill`;

  document.querySelector('meta[name="description"]')
    ?.setAttribute(
      "content",
      `${product.name} from Too Good Bites & Grill. ${product.description}`
    );

  document.querySelector("#breadcrumbProduct").textContent =
    product.name;

  detailsContainer.innerHTML = `
    <div class="product-detail-layout">

      <div class="product-detail-image">
        <span class="detail-category">
          ${escapeHTML(product.label || product.category)}
        </span>

        <img
          src="${escapeHTML(product.image)}"
          alt="${escapeHTML(product.alt || product.name)}"
          onerror="this.onerror=null;this.src='images/product-placeholder.png';">

        <div class="image-caption">
          <span>✳</span>
          TOO GOOD BITES &amp; GRILL KITCHEN
        </div>
      </div>

      <div class="product-detail-content">

        <div class="eyebrow">
          <span></span>
          ${escapeHTML(product.category.toUpperCase())}
        </div>

        <h1>${escapeHTML(product.name)}</h1>

        <div class="detail-price">
          <span class="currency">GH₵</span>${Number(product.price).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>

        <p class="detail-description">
          ${escapeHTML(product.description)}
        </p>

        <div class="detail-status">
          <span class="status-dot"></span>
          Freshly prepared to order
        </div>

        <div class="detail-divider"></div>

        <div class="detail-information">
          <div>
            <span>Menu category</span>
            <strong>${escapeHTML(product.category)}</strong>
          </div>

          <div>
            <span>Dish reference</span>
            <strong>${escapeHTML(product.id.toUpperCase())}</strong>
          </div>

          <div>
            <span>Menu price</span>
            <strong>${money(product.price)}</strong>
          </div>
        </div>

        <div class="quantity-selector">
          <span>Quantity</span>

          <div class="detail-quantity">
            <button type="button" id="decreaseQuantity" aria-label="Decrease quantity">−</button>
            <strong id="selectedQuantity">1</strong>
            <button type="button" id="increaseQuantity" aria-label="Increase quantity">+</button>
          </div>
        </div>

        <div class="detail-total">
          <span>Estimated total</span>
          <strong id="detailTotal">${money(product.price)}</strong>
        </div>

        <div class="detail-actions">
          <button class="button primary detail-add-button" id="detailAddToCart">
            Add to order ＋
          </button>

          <a
            class="button detail-call-button"
            href="tel:${BUSINESS_PHONE}">
            ☎ Call to order
          </a>
        </div>

        <a
          class="detail-whatsapp-link"
          id="productWhatsApp"
          href="#"
          target="_blank"
          rel="noopener">
          Order or customize on WhatsApp ↗
        </a>

        <p class="detail-disclaimer">
          Prices are indicative. Let our kitchen know your preferred spice level,
          extra sides, or delivery location. No payment is collected on this page.
        </p>

      </div>

    </div>
  `;

  document.querySelector("#decreaseQuantity")
    .addEventListener("click", () => {
      selectedQuantity = Math.max(1, selectedQuantity - 1);
      updateQuantity();
    });

  document.querySelector("#increaseQuantity")
    .addEventListener("click", () => {
      selectedQuantity++;
      updateQuantity();
    });

  document.querySelector("#detailAddToCart")
    .addEventListener("click", () => {
      addToCart(product, selectedQuantity);
    });

  document.querySelector("#productWhatsApp").href =
    whatsappUrl(
      `Hello Too Good Bites & Grill, I would like to order this dish:\n\n` +
      `Dish: ${product.name}\n` +
      `Reference: ${product.id}\n` +
      `Menu price: ${money(product.price)}\n` +
      `Quantity: ${selectedQuantity}\n\n` +
      `Please confirm preparation time and delivery.`
    );
}

function updateQuantity() {
  document.querySelector("#selectedQuantity").textContent =
    selectedQuantity;

  document.querySelector("#detailTotal").textContent =
    money(currentProduct.price * selectedQuantity);

  document.querySelector("#productWhatsApp").href =
    whatsappUrl(
      `Hello Too Good Bites & Grill, I would like to order:\n\n` +
      `Dish: ${currentProduct.name}\n` +
      `Quantity: ${selectedQuantity}\n` +
      `Estimated total: ${money(currentProduct.price * selectedQuantity)}\n\n` +
      `Please confirm preparation time and final total.`
    );
}

/* RELATED PRODUCTS */

function renderRelatedProducts(product) {
  const related = products
    .filter(item =>
      item.category === product.category &&
      item.id !== product.id
    )
    .slice(0, 4);

  if (!related.length) {
    relatedContainer.innerHTML = `
      <p>No related dishes are available at the moment.</p>
    `;
    return;
  }

    relatedContainer.innerHTML = related.map(item => `
    <article class="related-product-card">
      <div class="related-product-image">
        <img
          src="${escapeHTML(item.image)}"
          alt="${escapeHTML(item.alt || item.name)}"
          loading="lazy">
      </div>

      <div class="related-product-info">
        <span>${escapeHTML(item.category.toUpperCase())}</span>
        <h3>${escapeHTML(item.name)}</h3>
        <p class="product-description">${escapeHTML(item.description || "")}</p>
        <div class="product-bottom">
          <div class="product-price">
            <span class="currency">GH₵</span>
            <span class="amount">${Number(item.price).toLocaleString("en-GH", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
          </div>
          <button type="button" data-related-add="${escapeHTML(item.id)}" class="add-btn">
            <span class="add-btn-label">Add to order</span>
            <span class="add-cart-icon">🛒</span>
          </button>
        </div>
        <a class="view-btn" href="product.html?id=${encodeURIComponent(item.id)}" aria-label="View ${escapeHTML(item.name)} details">↗</a>
      </div>
    </article>
  `).join("");
}

/* RELATED PRODUCT CART ACTION */

relatedContainer.addEventListener("click", event => {
  const button = event.target.closest("[data-related-add]");

  if (!button) return;

  const product = products.find(
    item => item.id === button.dataset.relatedAdd
  );

  if (product) addToCart(product);
});

/* LOAD CATALOGUE */

async function loadProduct() {
  try {
    if (!productId) {
      throw new Error("No dish was selected.");
    }

    const response = await fetch("products.json");

    if (!response.ok) {
      throw new Error("Could not load the menu.");
    }

    products = await response.json();

    const searchInput = document.querySelector("#headerSearchInput");
    if (searchInput?.value.trim()) {
      searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    }

    const product = products.find(
      item => item.id === productId
    );

    if (!product) {
      throw new Error("This dish could not be found.");
    }

    renderProduct(product);
    renderRelatedProducts(product);

  } catch (error) {
    detailsContainer.innerHTML = `
      <div class="product-not-found">
        <h2>Dish unavailable</h2>
        <p>${escapeHTML(error.message)}</p>
        <a class="button primary" href="index.html#catalogue">
          Return to menu
        </a>
      </div>
    `;
  }
}

document.querySelector("#year").textContent =
  new Date().getFullYear();

renderCart();
loadProduct();

/* CART DRAWER & CHECKOUT EVENTS */

document.querySelector("#cartOpen")?.addEventListener("click", openCart);
document.querySelector("#cartClose")?.addEventListener("click", closeCart);
document.querySelector("#overlay")?.addEventListener("click", closeCart);

document.querySelector("#cartItems")?.addEventListener("click", event => {
  const qtyBtn = event.target.closest("[data-qty]");
  if (qtyBtn) {
    setCartQty(qtyBtn.dataset.qty, Number(qtyBtn.dataset.delta));
    return;
  }
  const removeBtn = event.target.closest("[data-remove]");
  if (removeBtn) {
    removeCartItem(removeBtn.dataset.remove);
  }
});

document.querySelector("#checkout")?.addEventListener("click", () => {
  const items = Object.values(getCart());
  if (!items.length) {
    notify("Your order bag is empty");
    return;
  }
  const totalCost = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const lines = items.map(item =>
    `• ${item.name}${item.optionName ? ` (${item.optionName})` : ""} — ${item.qty} × ${money(item.price)} = ${money(item.price * item.qty)}`
  ).join("\n");
  const message =
    `Hello Too Good Bites & Grill,\nI would like to place this order:\n\n` +
    `${lines}\n\n` +
    `Estimated subtotal: ${money(totalCost)}\n\n` +
    `Please confirm item availability, preparation time, pickup or delivery options, any delivery fee, and the final total.`;
  window.open(whatsappUrl(message), "_blank", "noopener");
  saveCart({});
  closeCart();
});

/* MOBILE NAVIGATION DRAWER */

(() => {
  const mobileMenu = document.querySelector("#mobileMenu");
  const drawer = document.querySelector("#mobileNavDrawer");
  const backdrop = document.querySelector("#mobileNavBackdrop");
  const closeBtn = document.querySelector("#mobileNavClose");
  const mobileCartOpen = document.querySelector("#mobileCartOpen");
  let drawerOpen = false;

  function openDrawer() {
    if (!drawer || drawerOpen) return;
    drawerOpen = true;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    mobileMenu?.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    if (!drawer || !drawerOpen) return;
    drawerOpen = false;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    mobileMenu?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  mobileMenu?.addEventListener("click", () => (drawerOpen ? closeDrawer() : openDrawer()));
  closeBtn?.addEventListener("click", closeDrawer);
  backdrop?.addEventListener("click", closeDrawer);
  drawer?.querySelectorAll(".mobile-nav-link").forEach(link => {
    link.addEventListener("click", closeDrawer);
  });

  mobileCartOpen?.addEventListener("click", () => {
    closeDrawer();
    setTimeout(openCart, 300);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeDrawer();
      closeCart();
    }
  });
})();

/* HEADER & MOBILE SEARCH */

(() => {
  const form = document.querySelector("#headerSearchForm");
  const input = document.querySelector("#headerSearchInput");
  const suggestions = document.querySelector("#searchSuggestions");
  const wrap = document.querySelector("#headerSearchWrap");

  function closeSuggestions() {
    suggestions?.classList.remove("show");
  }

  input?.addEventListener("input", event => {
    const query = event.target.value.trim().toLowerCase();
    if (!query || !suggestions) {
      if (suggestions) suggestions.innerHTML = "";
      closeSuggestions();
      return;
    }

    const matches = window.searchMenuProducts(products, query).slice(0, 8);

    suggestions.innerHTML = matches.length
      ? matches.map(item => `
        <a class="search-suggestion-item" href="product.html?id=${encodeURIComponent(item.id)}">
          <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="eager">
          <span class="search-suggestion-info">
            <strong>${escapeHTML(item.name)}</strong>
            <small>${escapeHTML(item.category)}</small>
            <b>${money(item.price)}</b>
          </span>
        </a>
      `).join("")
      : `<div class="search-empty"><strong>No dishes found</strong><p>Try another dish name or category.</p></div>`;

    suggestions.classList.add("show");
  });

  function navigateToSearch(query) {
    const q = query.trim();
    if (!q) return;
    const firstMatch = window.searchMenuProducts(products, q)[0];
    window.location.href = firstMatch
      ? `product.html?id=${encodeURIComponent(firstMatch.id)}`
      : `index.html?search=${encodeURIComponent(q)}#catalogue`;
  }

  form?.addEventListener("submit", event => {
    event.preventDefault();
    closeSuggestions();
    navigateToSearch(input?.value || "");
  });

  document.querySelector(".mobile-search-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const mobileInput = event.currentTarget.querySelector('input[type="search"]');
    navigateToSearch(mobileInput?.value || "");
  });

  document.addEventListener("click", event => {
    if (wrap && !wrap.contains(event.target)) {
      closeSuggestions();
    }
  });
})();
