
/* =========================================================
   TOO GOOD BITES & GRILL — MENU & ORDER INTERACTIONS
   Dish Search | Order Bag | Favourites | Menu | WhatsApp
========================================================= */

const BUSINESS_WHATSAPP = "233595856187";

const MENU_CATEGORIES = [
  {
    slug: "salads",
    name: "Salads",
    image: "./images/Salads.jpg",
    imageAlt: "Fresh salad and coleslaw",
    description: "Fresh, crisp salads and light sides.",
    matches: product => product.category === "Salads"
  },
  {
    slug: "rice",
    name: "Rice",
    image: "./images/Fried Rice2.jpg",
    imageAlt: "Ghanaian jollof rice",
    description: "Jollof, fried rice, waakye and hearty rice bowls.",
    matches: product => product.category === "Rice"
  },
  {
    slug: "banku",
    name: "Fries",
    image: "./images/French Fries.jpg",
    imageAlt: "Crispy golden fries",
    description: "Classic fries and loaded fries from our sides menu.",
    matches: product => product.category === "Sides" && /fries/i.test(product.name)
  },
  {
    slug: "grilled",
    name: "Grilled Foods",
    image: "./images/Tilapia1.jpg",
    imageAlt: "Charcoal-grilled meats",
    description: "Smoky charcoal-grilled meats, wings and skewers.",
    matches: product => product.category === "Grills" && product.id !== "p17"
  },
  {
    slug: "drinks",
    name: "Drinks",
    image: "./images/Coke1.jpg",
    imageAlt: "Chilled local drinks",
    description: "Sobolo, fresh coolers, smoothies and shakes.",
    matches: product => ["Milkshakes", "Soft Drinks", "Fresh Smoothies", "Natural Juices"].includes(product.category)
  },
  {
    slug: "pizza",
    name: "Pizza",
    image: "./images/Pizza.jpg",
    imageAlt: "Pizza",
    description: "Pizza selections will appear here when available.",
    matches: product => product.category === "Pizza"
  },
  {
    slug: "burgers",
    name: "Burgers",
    image: "./images/Burger.jpg",
    imageAlt: "Beef burger with fresh toppings",
    description: "Burgers, wraps and toasted favourites.",
    matches: product => product.category === "Burgers"
  },
  {
    slug: "platters",
    name: "Sharing Platters",
    image: "./images/Sharing Plater.jpg",
    imageAlt: "Sharing platter with grilled food and rice",
    description: "Generous grill platters and meal packs to share.",
    matches: product => product.category === "Platters"
  }
];

/* =========================================================
   WALMART-STYLE GH₵DI PRICE FORMAT
========================================================= */

function money(value) {
  return `GH₵ ${Number(value).toLocaleString("en-GH", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })}`;
}

/* =========================================================
   STRIP CATEGORY NAME FROM PRODUCT TITLE
========================================================= */

function stripCategoryFromTitle(productName, categoryName) {
  if (!productName || !categoryName) return productName;
  
  // Create regex to match category name at the end (case insensitive)
  const regex = new RegExp(`\\s+${categoryName}$`, 'i');
  
  // Remove category name if found at the end
  const stripped = productName.replace(regex, '').trim();
  
  // Return stripped name, or original if nothing changed
  return stripped || productName;
}

/* =========================================================
   GLOBAL VARIABLES
========================================================= */

let products = [];
const isCategoryPage = document.body.dataset.page === "category";
const requestedCategory = new URLSearchParams(window.location.search).get("category");
const currentMenuCategory = isCategoryPage
  ? MENU_CATEGORIES.find(category => category.slug === requestedCategory)
  : null;
let activeCategory = isCategoryPage
  ? currentMenuCategory?.slug || "__unknown__"
  : "All";
let searchTerm = "";
const PRODUCTS_PER_PAGE = 8;
let currentProductPage = 1;
let categoryPriceBounds = { min: 0, max: 1 };

let cart = JSON.parse(
  localStorage.getItem("bites-cart") || "{}"
);

let wishlist = JSON.parse(
  localStorage.getItem("bites-wishlist") || "[]"
);

const $ = selector => document.querySelector(selector);

const grid = $("#productGrid");
const categoryGrid = $("#categoryGrid");
const toast = $("#toast");

let toastTimer;

if (isCategoryPage) {
  const title = $("#categoryTitle");
  const description = $("#categoryDescription");
  const eyebrow = $("#categoryEyebrow");
  const eyebrowLabel = $("#categoryEyebrowLabel");
  const heroImage = $("#categoryHeroImage");

  if (title) title.textContent = currentMenuCategory?.name || "Category not found";
  if (description) {
    description.textContent = currentMenuCategory?.description ||
      "Choose a category from the menu to browse its products.";
  }
  if (eyebrow) eyebrow.textContent = currentMenuCategory?.name || "Menu category";
  if (eyebrowLabel) eyebrowLabel.textContent = currentMenuCategory?.name || "MENU CATEGORY";
  if (heroImage && currentMenuCategory) {
    heroImage.src = currentMenuCategory.image;
    heroImage.alt = currentMenuCategory.imageAlt;
  } else if (heroImage) {
    heroImage.parentElement.hidden = true;
    heroImage.closest(".category-page-hero").classList.add("category-page-hero-empty");
  }
  document.title = currentMenuCategory
    ? `${currentMenuCategory.name} | Too Good Bites & Grill`
    : "Category not found | Too Good Bites & Grill";
}

/* =========================================================
   NOTIFICATIONS
========================================================= */

function notify(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

/* =========================================================
   SHOPPING CART FUNCTIONS
========================================================= */

function saveCart() {
  localStorage.setItem(
    "bites-cart",
    JSON.stringify(cart)
  );

  renderCart();
}

function totalItems() {
  return Object.values(cart).reduce(
    (sum, item) => sum + item.qty,
    0
  );
}

function cartTotal() {
  return Object.values(cart).reduce(
    (sum, item) => sum + item.qty * item.price,
    0
  );
}

function addToCart(id, selectedOption = null) {
  const product = products.find(
    item => item.id === id
  );

  if (!product) return;

  const hasSelectedPrice =
    selectedOption &&
    Number.isFinite(selectedOption.price) &&
    selectedOption.price > 0 &&
    ["Small", "Medium", "Regular", "Large"].includes(selectedOption.size);
  const size = hasSelectedPrice ? selectedOption.size : "";
  const cartKey = size ? `${id}:${size.toLowerCase()}` : id;

  if (cart[cartKey]) {
    cart[cartKey].qty++;
  } else {
    cart[cartKey] = {
      ...product,
      price: hasSelectedPrice ? selectedOption.price : product.price,
      optionName: size,
      qty: 1
    };
  }

  saveCart();

  notify(`${product.name}${size ? ` (${size})` : ""} added to your order`);
  document.dispatchEvent(new CustomEvent("cart:item-added", {
    detail: { name: `${product.name}${size ? ` (${size})` : ""}` }
  }));
}

function setQty(id, delta) {
  if (!cart[id]) return;

  cart[id].qty += delta;

  if (cart[id].qty <= 0) {
    delete cart[id];
  }

  saveCart();
}

/* =========================================================
   RENDER SHOPPING CART
========================================================= */

function renderCart() {
  const count = totalItems();
  if ($("#cartCount")) $("#cartCount").textContent = count;
  if ($("#mobileCartCount")) $("#mobileCartCount").textContent = count;
  if ($("#drawerCount")) $("#drawerCount").textContent = count;
  if ($("#cartTotal")) $("#cartTotal").textContent = money(cartTotal());

  const cartItemsEl = $("#cartItems");
  if (!cartItemsEl) return;

  const entries = Object.entries(cart);

  cartItemsEl.innerHTML = entries.length

    ? entries.map(([cartKey, product]) => `

      <div class="cart-line">

        <img src="${product.image}" alt="">

        <div>

          <strong>${product.name}</strong>

          <small>${product.optionName ? `${product.optionName} · ` : ""}${money(product.price)} each</small>

          <div class="quantity">

            <button
              data-qty="${cartKey}"
              data-delta="-1"
              aria-label="Decrease quantity">
              −
            </button>

            <b>${product.qty}</b>

            <button
              data-qty="${cartKey}"
              data-delta="1"
              aria-label="Increase quantity">
              +
            </button>

          </div>

        </div>

        <div>

          <div class="line-price">
            ${money(product.price * product.qty)}
          </div>

          <button
            class="remove-line"
            data-remove="${cartKey}">
            Remove
          </button>

        </div>

      </div>

    `).join("")

    : `

      <div class="empty-cart">

        <h3>Your order is empty</h3>

        <p>
          Explore the menu and add your favourite products to your order.
        </p>

      </div>

    `;
}

/* =========================================================
   PRODUCT CATALOGUE
========================================================= */

function renderProductPagination(pageCount) {
  const controls = $("#productPaginationControls");
  if (!controls) return;

  controls.hidden = pageCount <= 1;

  if (pageCount <= 1) {
    controls.innerHTML = "";
    return;
  }

  let pageItems;

  if (pageCount <= 7) {
    pageItems = Array.from({ length: pageCount }, (_, index) => index + 1);
  } else if (currentProductPage <= 4) {
    pageItems = [1, 2, 3, 4, 5, null, pageCount];
  } else if (currentProductPage >= pageCount - 3) {
    pageItems = [1, null, pageCount - 4, pageCount - 3, pageCount - 2, pageCount - 1, pageCount];
  } else {
    pageItems = [1, null, currentProductPage - 1, currentProductPage, currentProductPage + 1, null, pageCount];
  }

  const pageButtons = pageItems.map(page => {
    if (page === null) {
      return '<span class="pagination-ellipsis" aria-hidden="true">…</span>';
    }

    if (page === currentProductPage) {
      return `<span class="pagination-button is-current" aria-current="page">${page}</span>`;
    }

    return `<button class="pagination-button" type="button" data-page="${page}" aria-label="Page ${page}">${page}</button>`;
  }).join("");

  controls.innerHTML = `
    <button
      class="pagination-button pagination-direction"
      type="button"
      data-page="${currentProductPage - 1}"
      aria-label="Previous page"
      ${currentProductPage === 1 ? "disabled" : ""}>
      Previous
    </button>
    ${pageButtons}
    <button
      class="pagination-button pagination-direction"
      type="button"
      data-page="${currentProductPage + 1}"
      aria-label="Next page"
      ${currentProductPage === pageCount ? "disabled" : ""}>
      Next
    </button>
  `;
}

function renderProducts() {
  if (!grid) return;

  const searchResults = searchTerm
    ? window.searchMenuProducts(products, searchTerm)
    : products;
  let list = searchResults.filter(product =>
    isCategoryPage
      ? currentMenuCategory?.matches(product)
      : activeCategory === "All" || product.category === activeCategory
  );

  if (isCategoryPage) {
    const minPrice = Number.parseFloat($("#categoryMinPrice")?.value);
    const maxPrice = Number.parseFloat($("#categoryMaxPrice")?.value);
    list = list.filter(product =>
      (!Number.isFinite(minPrice) || product.price >= minPrice) &&
      (!Number.isFinite(maxPrice) || product.price <= maxPrice)
    );
  }

  /* PRODUCT SORTING */

  const sort = $("#sortProducts")?.value;

  if (sort === "low") {
    list.sort((a, b) => a.price - b.price);
  }

  if (sort === "high") {
    list.sort((a, b) => b.price - a.price);
  }

  if (sort === "az") {
    list.sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  const pageCount = Math.ceil(list.length / PRODUCTS_PER_PAGE);
  currentProductPage = Math.min(currentProductPage, Math.max(pageCount, 1));
  const firstProductIndex = (currentProductPage - 1) * PRODUCTS_PER_PAGE;
  const visibleProducts = list.slice(
    firstProductIndex,
    firstProductIndex + PRODUCTS_PER_PAGE
  );
  const paginationStatus = $("#productPaginationStatus");
  renderProductPagination(pageCount);

  if (paginationStatus) {
    paginationStatus.textContent = list.length
      ? `Page ${currentProductPage} of ${pageCount} · Showing ${firstProductIndex + 1}-${firstProductIndex + visibleProducts.length} of ${list.length} products`
      : "";
  }

  /* RESULT COUNT */

  if ($("#resultCount")) {
    $("#resultCount").textContent =
      `${list.length} product${list.length === 1 ? "" : "s"} found`;
  }

  /* DISPLAY PRODUCTS */

  grid.innerHTML = visibleProducts.length

    ? visibleProducts.map(product => `

      <article class="product-card">

        <div class="product-image">

          <img
            src="${product.image}"
            alt="${product.alt || product.name}"
            loading="lazy">

        </div>

        <div class="product-info">

          <div class="product-type">
            ${(isCategoryPage ? currentMenuCategory.name : product.category).toUpperCase()}
          </div>

          ${isCategoryPage ? `
          <label class="rice-price-select">
            <select data-rice-price="${product.id}" aria-label="Select price for ${product.name}">
              <option value="${product.price - 20}" data-size="Small">Small — ${money(product.price - 20)}</option>
              <option value="${product.price - 10}" data-size="Medium">Medium — ${money(product.price - 10)}</option>
              <option value="${product.price}" data-size="Regular" selected>Regular — ${money(product.price)}</option>
              <option value="${product.price + 30}" data-size="Large">Large — ${money(product.price + 30)}</option>
            </select>
            <span class="rice-price-text" aria-label="Available sizes and prices">
              <span><b>Small</b><strong>${money(product.price - 20)}</strong></span>
              <span><b>Medium</b><strong>${money(product.price - 10)}</strong></span>
              <span><b>Regular</b><strong>${money(product.price)}</strong></span>
              <span><b>Large</b><strong>${money(product.price + 30)}</strong></span>
            </span>
          </label>
          ` : ""}

          <div class="product-bottom">

            <button
              class="add-btn"
              data-add="${product.id}"
              ${isCategoryPage ? `aria-label="Add ${product.name} to cart"` : ""}>
              <span class="add-btn-label">${isCategoryPage ? "Add to cart" : "Add to order"}</span>
              <span class="add-cart-icon" aria-hidden="true">🛒</span>
            </button>

            <div class="product-price">
              <span class="currency">GH₵</span>
              <span class="amount">
                ${Number(product.price).toLocaleString("en-GH", {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                })}
              </span>
            </div>

          </div>

          <h3 class="product-title">${stripCategoryFromTitle(product.shortName || product.name, product.category)}</h3>

          <p class="product-description">${product.description || ""}</p>

          <div class="product-rating" aria-label="5 out of 5 stars">
            <span class="star">★</span>
            <span class="star">★</span>
            <span class="star">★</span>
            <span class="star">★</span>
            <span class="star">★</span>
          </div>

        </div>

      </article>

    `).join("")

    : `

      <div class="empty-results">

        <b>${searchTerm ? "No matching products found." : "No products listed here yet."}</b>

        <p>
          ${searchTerm ? "Try another search or browse another menu category." : "Please check back soon or explore another category."}
        </p>

      </div>

    `;
}

function renderCategoryCards() {
  if (!categoryGrid) return;

  categoryGrid.innerHTML = MENU_CATEGORIES.map(category => {
    const count = products.filter(category.matches).length;
    const countLabel = count
      ? `${count} product${count === 1 ? "" : "s"}`
      : "Coming soon";

    return `
      <a
        class="category-card"
        href="category.html?category=${encodeURIComponent(category.slug)}"
        aria-label="Browse ${category.name}, ${countLabel}"
      >
        <div class="category-card-image">
          <img src="${category.image}" alt="${category.imageAlt}" loading="lazy">
        </div>
        <div class="category-card-content">
          <h3>${category.name}</h3>
          <div class="category-card-count">${countLabel}</div>
        </div>
      </a>
    `;
  }).join("");
}

function renderCategorySidebar() {
  const categoryFilterList = $("#categoryFilterList");
  if (!categoryFilterList) return;

  categoryFilterList.innerHTML = `
    <a class="category-filter-all" href="index.html#catalogue">All menu categories</a>
    ${MENU_CATEGORIES.map(category => {
      const count = products.filter(category.matches).length;
      const isCurrent = category.slug === currentMenuCategory?.slug;

      return `
        <a href="category.html?category=${encodeURIComponent(category.slug)}" ${
          isCurrent ? 'aria-current="page"' : ""
        }>
          <span>${category.name}</span>
          <small>${count}</small>
        </a>
      `;
    }).join("")}
  `;
}

function updateCategoryPriceSliderFill() {
  const slider = $("#categoryPriceSlider");
  const minRange = $("#categoryMinPriceRange");
  const maxRange = $("#categoryMaxPriceRange");
  if (!slider || !minRange || !maxRange) return;

  const span = categoryPriceBounds.max - categoryPriceBounds.min || 1;
  const start = ((Number(minRange.value) - categoryPriceBounds.min) / span) * 100;
  const end = ((Number(maxRange.value) - categoryPriceBounds.min) / span) * 100;
  slider.style.setProperty("--range-start", `${start}%`);
  slider.style.setProperty("--range-end", `${end}%`);
}

function validateCategoryPriceInputs() {
  const minInput = $("#categoryMinPrice");
  const maxInput = $("#categoryMaxPrice");
  const feedback = $("#categoryPriceFilterFeedback");
  if (!minInput || !maxInput) return true;

  const minValue = Number.parseFloat(minInput.value);
  const maxValue = Number.parseFloat(maxInput.value);
  let message = "";

  if ((Number.isFinite(minValue) && minValue < 0) || (Number.isFinite(maxValue) && maxValue < 0)) {
    message = "Prices must be GH₵ 0 or higher.";
  } else if (Number.isFinite(minValue) && Number.isFinite(maxValue) && minValue > maxValue) {
    message = "Minimum price must be less than or equal to maximum price.";
  }

  minInput.setCustomValidity(message);
  maxInput.setCustomValidity(message);
  if (feedback) {
    feedback.textContent = message || "Prices are in GH₵. Leave either field blank if you do not need that limit.";
    feedback.classList.toggle("has-error", Boolean(message));
  }
  return !message;
}

function syncCategoryPriceSliderFromFields() {
  const minInput = $("#categoryMinPrice");
  const maxInput = $("#categoryMaxPrice");
  const minRange = $("#categoryMinPriceRange");
  const maxRange = $("#categoryMaxPriceRange");
  if (!minInput || !maxInput || !minRange || !maxRange) return;

  let minValue = Number.parseFloat(minInput.value);
  let maxValue = Number.parseFloat(maxInput.value);
  minValue = Number.isFinite(minValue) ? minValue : categoryPriceBounds.min;
  maxValue = Number.isFinite(maxValue) ? maxValue : categoryPriceBounds.max;
  minValue = Math.min(Math.max(minValue, categoryPriceBounds.min), categoryPriceBounds.max);
  maxValue = Math.min(Math.max(maxValue, categoryPriceBounds.min), categoryPriceBounds.max);

  if (minValue > maxValue) [minValue, maxValue] = [maxValue, minValue];
  minRange.value = String(minValue);
  maxRange.value = String(maxValue);
  updateCategoryPriceSliderFill();
}

function setupCategoryPriceSlider() {
  const minInput = $("#categoryMinPrice");
  const maxInput = $("#categoryMaxPrice");
  const minRange = $("#categoryMinPriceRange");
  const maxRange = $("#categoryMaxPriceRange");
  if (!minInput || !maxInput || !minRange || !maxRange) return;

  const categoryProducts = products.filter(product => currentMenuCategory?.matches(product));
  const prices = categoryProducts.map(product => Number(product.price)).filter(Number.isFinite);
  const lower = prices.length ? Math.floor(Math.min(...prices)) : 0;
  const upperValue = prices.length ? Math.ceil(Math.max(...prices)) : 1;
  categoryPriceBounds = { min: lower, max: Math.max(upperValue, lower + 1) };

  for (const range of [minRange, maxRange]) {
    range.min = String(categoryPriceBounds.min);
    range.max = String(categoryPriceBounds.max);
    range.step = "1";
  }
  minRange.value = String(categoryPriceBounds.min);
  maxRange.value = String(categoryPriceBounds.max);
  const applySliderValues = activeRange => {
    let minValue = Number(minRange.value);
    let maxValue = Number(maxRange.value);
    if (minValue > maxValue) {
      if (activeRange === minRange) maxRange.value = String(minValue);
      else minRange.value = String(maxValue);
      minValue = Number(minRange.value);
      maxValue = Number(maxRange.value);
    }

    minInput.value = String(minValue);
    maxInput.value = String(maxValue);
    updateCategoryPriceSliderFill();
    validateCategoryPriceInputs();
    currentProductPage = 1;
    renderProducts();
  };

  minRange.addEventListener("input", () => applySliderValues(minRange));
  maxRange.addEventListener("input", () => applySliderValues(maxRange));
  minInput.addEventListener("input", () => {
    syncCategoryPriceSliderFromFields();
    validateCategoryPriceInputs();
  });
  maxInput.addEventListener("input", () => {
    syncCategoryPriceSliderFromFields();
    validateCategoryPriceInputs();
  });
  updateCategoryPriceSliderFill();
  validateCategoryPriceInputs();
}

$("#productPaginationControls")?.addEventListener("click", event => {
  const button = event.target.closest("button[data-page]");
  if (!button || button.disabled) return;

  const page = Number(button.dataset.page);
  if (!Number.isInteger(page) || page < 1) return;

  currentProductPage = page;
  renderProducts();

  grid.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

/* =========================================================
   CATEGORY FILTERS
========================================================= */

function setCategory(category) {
  activeCategory = category;
  currentProductPage = 1;

  document.querySelectorAll(".filter").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.filter === category
    );
  });

  renderProducts();
}

/* =========================================================
   TOO GOOD BITES & GRILL — LIVE DISH SEARCH
   Live autocomplete | Dish images | Backdrop
========================================================= */

const headerSearchForm = $("#headerSearchForm");
const headerSearchInput = $("#headerSearchInput");
const catalogueSearch = $("#productSearch");
const searchSuggestions = $("#searchSuggestions");
const searchWrap = $("#headerSearchWrap");

/* CREATE SEARCH BACKDROP */

const searchBackdrop = document.createElement("div");
searchBackdrop.className = "search-backdrop";
document.body.appendChild(searchBackdrop);

/* ESCAPE HTML TO PREVENT INVALID MARKUP */

function escapeSearchHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

/* OPEN AND CLOSE SEARCH DROPDOWN */

function openSearchSuggestions() {
  searchSuggestions?.classList.add("show");
  searchBackdrop.classList.add("show");
}

function closeSearchSuggestions() {
  searchSuggestions?.classList.remove("show");
  searchBackdrop.classList.remove("show");
}

/* SYNCHRONISE BOTH SEARCH INPUTS */

function updateProductSearch(value) {
  searchTerm = value.trim();
  currentProductPage = 1;

  if (headerSearchInput) {
    headerSearchInput.value = value;
  }

  if (catalogueSearch) {
    catalogueSearch.value = value;
  }

  renderProducts();
}

/* FIND AND DISPLAY MATCHING PRODUCTS */

function renderSearchSuggestions(value) {
  if (!searchSuggestions) return;

  const query = value.trim().toLowerCase();

  if (!query) {
    searchSuggestions.innerHTML = "";
    closeSearchSuggestions();
    return;
  }

  const matches = window.searchMenuProducts(products, query).slice(0, 8);

  /* NO MATCHING PRODUCTS */

  if (!matches.length) {
    searchSuggestions.innerHTML = `
      <div class="search-empty">
        <strong>No products found</strong>
        <p>Try another product name or category.</p>
      </div>
    `;

    openSearchSuggestions();
    return;
  }

  /* DISPLAY PRODUCT SUGGESTIONS */

  searchSuggestions.innerHTML = matches.map(product => `

    <a
      class="search-suggestion-item"
      href="product.html?id=${encodeURIComponent(product.id)}"
    >

      <img
        src="${escapeSearchHTML(product.image)}"
        alt="${escapeSearchHTML(product.name)}"
        loading="eager"
      >

      <span class="search-suggestion-info">

        <strong>
          ${escapeSearchHTML(product.name)}
        </strong>

        <small>
          ${escapeSearchHTML(product.category)}
        </small>

        <b>
          ${money(product.price)}
        </b>

      </span>

    </a>

  `).join("");

  openSearchSuggestions();
}

/* HEADER SEARCH — LIVE AUTOCOMPLETE */

headerSearchInput?.addEventListener("input", event => {
  const value = event.target.value;

  updateProductSearch(value);

  renderSearchSuggestions(value);
});

/* CATALOGUE SEARCH */

catalogueSearch?.addEventListener("input", event => {
  updateProductSearch(event.target.value);
});

/* SUBMIT SEARCH */

headerSearchForm?.addEventListener("submit", event => {
  event.preventDefault();

  if (!headerSearchInput) return;

  const query = headerSearchInput.value.trim();

  if (!query) return;

  const firstMatch = window.searchMenuProducts(products, query)[0];

  closeSearchSuggestions();

  if (firstMatch) {
    window.location.href =
      `product.html?id=${encodeURIComponent(firstMatch.id)}`;
  } else {
    $("#catalogue")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
});

/* CLOSE DROPDOWN WHEN BACKDROP IS CLICKED */

searchBackdrop.addEventListener("click", closeSearchSuggestions);

/* CLOSE DROPDOWN WHEN CLICKING OUTSIDE SEARCH */

document.addEventListener("click", event => {
  if (
    searchWrap &&
    !searchWrap.contains(event.target)
  ) {
    closeSearchSuggestions();
  }
});

/* CLOSE DROPDOWN WITH ESCAPE */

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeSearchSuggestions();
  }
});

/* SORT PRODUCTS */

$("#sortProducts")?.addEventListener("change", () => {
  currentProductPage = 1;
  renderProducts();
});

$("#categoryPriceFilterForm")?.addEventListener("submit", event => {
  event.preventDefault();
  if (!validateCategoryPriceInputs()) return;
  syncCategoryPriceSliderFromFields();
  currentProductPage = 1;
  renderProducts();
});

$("#clearCategoryPriceFilter")?.addEventListener("click", () => {
  $("#categoryMinPrice").value = "";
  $("#categoryMaxPrice").value = "";
  $("#categoryMinPriceRange").value = String(categoryPriceBounds.min);
  $("#categoryMaxPriceRange").value = String(categoryPriceBounds.max);
  updateCategoryPriceSliderFill();
  validateCategoryPriceInputs();
  currentProductPage = 1;
  renderProducts();
});

/* =========================================================
   CART DRAWER
========================================================= */

function openCart() {
  $("#cartDrawer")?.classList.add("open");

  $("#overlay")?.classList.add("open");

  $("#cartDrawer")?.setAttribute(
    "aria-hidden",
    "false"
  );
}

function closeCart() {
  $("#cartDrawer")?.classList.remove("open");

  $("#overlay")?.classList.remove("open");

  $("#cartDrawer")?.setAttribute(
    "aria-hidden",
    "true"
  );
}

/* =========================================================
   WHATSAPP FUNCTIONS
========================================================= */

function whatsapp(message) {
  return `https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

function checkout() {
  const items = Object.values(cart);

  if (!items.length) {
    notify("Your order bag is empty");
    return;
  }

  const lines = items.map(product =>
    `• ${product.name}${product.optionName ? ` (${product.optionName})` : ""} — ${product.qty} × ${money(product.price)} = ${money(product.price * product.qty)}`
  ).join("\n");

  const message = `

Hello Too Good Bites & Grill,
I would like to place this order:

${lines}

Estimated subtotal: ${money(cartTotal())}

Please confirm item availability, preparation time, pickup or delivery options,
any delivery fee, and the final total.

`;

  window.open(
    whatsapp(message),
    "_blank",
    "noopener"
  );

  cart = {};
  saveCart();
  closeCart();
}

/* =========================================================
   PRODUCT QUICK VIEW
========================================================= */

function showQuickView(id) {
  const product = products.find(
    item => item.id === id
  );

  if (!product) return;

  $("#quickViewContent").innerHTML = `

    <button
      class="close-btn"
      id="quickClose"
      aria-label="Close details">
      ×
    </button>

    <img
      src="${product.image}"
      alt="${product.alt || product.name}">

    <div>

      <div class="eyebrow">

        <span></span>

        ${product.category.toUpperCase()}

      </div>

      <h3>${product.name}</h3>

      <div class="product-price">
        <span class="currency">GH₵pan>
        <span class="amount">
          ${Number(product.price).toLocaleString("en-GH")}
        </span>
      </div>

      <p>${product.description}</p>

      <p>
        Prepared fresh to order over real charcoal.
        Contact our kitchen to customize spice levels,
        sides, or party platter portions.
      </p>

      <button
        class="button primary"
        id="quickAdd">

        Add to order ï¼‹

      </button>

    </div>

  `;

  $("#quickView").classList.add("open");

  $("#quickView").setAttribute(
    "aria-hidden",
    "false"
  );

  $("#quickClose").addEventListener("click", () => {
    $("#quickView").classList.remove("open");

    $("#quickView").setAttribute(
      "aria-hidden",
      "true"
    );
  });

  $("#quickAdd").addEventListener("click", () => {
    addToCart(id);

    $("#quickView").classList.remove("open");

    $("#quickView").setAttribute(
      "aria-hidden",
      "true"
    );
  });
}

/* =========================================================
   GLOBAL CLICK EVENTS
========================================================= */

document.addEventListener("click", event => {

  /* ADD TO CART */

  const add = event.target.closest("[data-add]");

  if (add) {
    const priceSelect = add.closest(".product-card")?.querySelector("[data-rice-price]");
    const selectedOption = priceSelect?.selectedOptions[0];
    addToCart(
      add.dataset.add,
      selectedOption
        ? {
            price: Number(selectedOption.value),
            size: selectedOption.dataset.size
          }
        : null
    );
  }

  /* WISHLIST - DISABLED (Star is decorative only) */

  /*
  const wish = event.target.closest("[data-wish]");

  if (wish) {
    const id = wish.dataset.wish;

    wishlist = wishlist.includes(id)
      ? wishlist.filter(item => item !== id)
      : [...wishlist, id];

    localStorage.setItem(
      "bites-wishlist",
      JSON.stringify(wishlist)
    );

    renderProducts();

    notify(
      wishlist.includes(id)
        ? "Saved to favourites"
        : "Removed from favourites"
    );
  }
  */

  /* QUICK VIEW */

  const view = event.target.closest("[data-view]");

  if (view) {
    showQuickView(view.dataset.view);
  }

  /* QUANTITY CONTROLS */

  const qty = event.target.closest("[data-qty]");

  if (qty) {
    setQty(
      qty.dataset.qty,
      Number(qty.dataset.delta)
    );
  }

  /* REMOVE CART ITEM */

  const remove = event.target.closest("[data-remove]");

  if (remove) {
    delete cart[remove.dataset.remove];

    saveCart();
  }

  /* CATEGORY FILTER */

  const filter = event.target.closest("[data-filter]");

  if (filter) {
    setCategory(filter.dataset.filter);
  }

});

/* =========================================================
   HEADER AND CART EVENTS
========================================================= */

$("#cartOpen")?.addEventListener(
  "click",
  openCart
);

$("#cartClose")?.addEventListener(
  "click",
  closeCart
);

$("#overlay")?.addEventListener(
  "click",
  closeCart
);

$("#checkout")?.addEventListener(
  "click",
  checkout
);

$("#searchClose")?.addEventListener("click", () => {
  $("#searchModal")?.classList.remove("open");
  $("#searchModal")?.setAttribute("aria-hidden", "true");
});

/* =========================================================
   MOBILE NAVIGATION — WORLD CLASS DRAWER
========================================================= */

const mobileMenu = $("#mobileMenu");
const mobileNavDrawer = $("#mobileNavDrawer");
const mobileNavBackdrop = $("#mobileNavBackdrop");
const mobileNavClose = $("#mobileNavClose");
const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");
const mobileCartOpen = $("#mobileCartOpen");
const mobileCartCount = $("#mobileCartCount");
const cartCount = $("#cartCount");

let drawerOpen = false;

function lockBodyScroll(lock) {
  document.body.style.overflow = lock ? "hidden" : "";
  document.body.style.paddingRight = lock ? `${window.innerWidth - document.documentElement.clientWidth}px` : "";
}

function openDrawer() {
  if (drawerOpen) return;
  drawerOpen = true;
  mobileNavDrawer.classList.add("open");
  mobileNavDrawer.setAttribute("aria-hidden", "false");
  mobileMenu.setAttribute("aria-expanded", "true");
  mobileMenu.setAttribute("aria-label", "Close navigation");
  lockBodyScroll(true);
  updateMobileCartCount();
}

function closeDrawer() {
  if (!drawerOpen) return;
  drawerOpen = false;
  mobileNavDrawer.classList.remove("open");
  mobileNavDrawer.setAttribute("aria-hidden", "true");
  mobileMenu.setAttribute("aria-expanded", "false");
  mobileMenu.setAttribute("aria-label", "Open navigation");
  lockBodyScroll(false);
}

function toggleDrawer() {
  drawerOpen ? closeDrawer() : openDrawer();
}

mobileMenu?.addEventListener("click", toggleDrawer);
mobileNavClose?.addEventListener("click", closeDrawer);
mobileNavBackdrop?.addEventListener("click", closeDrawer);

mobileNavLinks.forEach(link => {
  link.addEventListener("click", () => {
    closeDrawer();
  });
});

mobileCartOpen?.addEventListener("click", () => {
  closeDrawer();
  setTimeout(() => {
    $("#cartOpen")?.click();
  }, 350);
});

function updateMobileCartCount() {
  const total = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
  if (mobileCartCount) mobileCartCount.textContent = total;
  if (cartCount) cartCount.textContent = total;
}

/* Re-render cart count badge when cart changes */

const _saveCart = saveCart;
saveCart = function () {
  _saveCart();
  if (drawerOpen) updateMobileCartCount();
};

/* =========================================================
   SERVICE REQUEST FORM
========================================================= */

if ($("#bookingDate")) {
  $("#bookingDate").min =
    new Date().toISOString().split("T")[0];
}

$("#bookingForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const data = Object.fromEntries(
    new FormData(event.currentTarget).entries()
  );

  const message = `

Hello Too Good Bites & Grill, I would like to make a catering/booking enquiry.

Name: ${data.name}
Phone: ${data.phone}
Service: ${data.service}
Location: ${data.location}
Preferred date: ${data.date || "Flexible"}
Details: ${data.details || "Not provided"}

Please contact me to confirm availability and pricing.

`;

  window.open(
    whatsapp(message),
    "_blank",
    "noopener"
  );
});

/* =========================================================
   FOOTER AND CONTACT
========================================================= */

if ($("#whatsappLink")) {
  $("#whatsappLink").href = whatsapp(
    "Hello Too Good Bites & Grill, I would like to place an order."
  );
}

if ($("#year")) {
  $("#year").textContent = new Date().getFullYear();
}

/* =========================================================
   KEYBOARD CONTROLS
========================================================= */

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeDrawer();
    closeCart();

    $("#searchModal")?.classList.remove("open");

    $("#quickView")?.classList.remove("open");

    $("#quickView")?.setAttribute(
      "aria-hidden",
      "true"
    );
  }
});

/* =========================================================
   LOAD PRODUCTS
========================================================= */

fetch("products.json?v=5")

  .then(response => {
    if (!response.ok) {
      throw new Error(
        "Could not load catalogue"
      );
    }

    return response.json();
  })

  .then(data => {
    products = data;
    renderCategoryCards();
    renderCategorySidebar();
    setupCategoryPriceSlider();

    const urlSearch = new URLSearchParams(window.location.search).get("search");
    if (urlSearch) {
      updateProductSearch(urlSearch);
    } else {
      renderProducts();
    }

    if (headerSearchInput?.value.trim()) {
      renderSearchSuggestions(headerSearchInput.value);
    }

    renderCart();

    // Dispatch event for price range script
    window.dispatchEvent(new CustomEvent('productsLoaded', { detail: { products: data } }));
  })

  .catch(error => {
    console.error("Product loading error:", error);

    if (grid) {
      grid.innerHTML = `

        <div class="empty-results">

          The menu could not be loaded.

          Check that products.json is in the same folder.

        </div>

      `;
    }

    if (categoryGrid) {
      categoryGrid.innerHTML = `
        <div class="empty-results">
          <b>The menu could not be loaded.</b>
          <p>Check that products.json is available, then try again.</p>
        </div>
      `;
    }
  });

/* =========================================================
   INFINITE HERO IMAGE SLIDESHOW
========================================================= */

(() => {
  document.querySelectorAll(".hero-slideshow").forEach(slideshow => {
    const slides = slideshow.querySelectorAll(".hero-slide");
    const indicators = slideshow.querySelectorAll(
      ".hero-slide-indicators span"
    );

    if (slides.length < 2) return;

    let currentSlide = 0;

    function showNextSlide() {
      slides[currentSlide].classList.remove("active");
      indicators[currentSlide]?.classList.remove("active");

      currentSlide = (currentSlide + 1) % slides.length;

      slides[currentSlide].classList.add("active");
      indicators[currentSlide]?.classList.add("active");
    }

    setInterval(showNextSlide, 4000);
  });

})();



