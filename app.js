const products = [
  {
    id: "chrome-veil",
    name: "Chrome Veil",
    price: 32,
    collection: "Chrome Collection",
    description: "Glossy chrome almond-shaped luxury press-on nails.",
    image: "products/chrome-veil.png",
    stock: 8,
  },
  {
    id: "silver-mirage",
    name: "Silver Mirage",
    price: 34,
    collection: "Chrome Collection",
    description: "Futuristic silver cat-eye nails with magnetic shimmer and a sleek editorial finish.",
    image: "products/silver-mirage.png",
    stock: 5,
  },
  {
    id: "velvet-plum",
    name: "Velvet Plum",
    price: 29,
    collection: "Signature Collection",
    description: "Deep plum glossy nails designed for elegant evening looks.",
    image: "products/velvet-plum.png",
    stock: 0,
  },
  {
    id: "crimson-aura",
    name: "Crimson Aura",
    price: 30,
    collection: "Statement Collection",
    description: "Bright red glossy luxury press-on nails designed for bold feminine elegance and high-fashion statement looks.",
    image: "products/crimson-aura.png",
    stock: 6,
  },
  {
    id: "electric-muse",
    name: "Electric Muse",
    price: 33,
    collection: "Statement Collection",
    description: "Lavender chrome nails with bold modern energy.",
    image: "products/electric-muse.png",
    stock: 3,
  },
  {
    id: "liquid-orchid",
    name: "Liquid Orchid",
    price: 31,
    collection: "Signature Collection",
    description: "Soft violet luxury press-on nails with flowing liquid silver chrome swirls and a futuristic editorial finish.",
    image: "products/liquid-orchid.png",
    stock: 4,
  },
  {
    id: "bone-silk",
    name: "Bone Silk",
    price: 27,
    collection: "Nude Collection",
    description: "Minimal bone-white nails with timeless elegance.",
    image: "products/bone-silk.png",
    stock: 9,
  },
  {
    id: "nude-eclat",
    name: "Nude Éclat",
    price: 28,
    collection: "Nude Collection",
    description: "Glossy nude luxury press-on nails with delicate rose-gold line art and gemstone accents for a refined editorial look.",
    image: "products/nude-eclat.png",
    stock: 7,
  },
  {
    id: "celestial-wave",
    name: "Celestial Wave",
    price: 42,
    collection: "Statement Collection",
    description: "Oceanic blue luxury press-on nails with silver liquid chrome waves and celestial gemstone detailing designed as a signature editorial statement piece.",
    image: "products/celestial-wave.png",
    stock: 2,
  },
];

const collections = [
  {
    name: "Chrome Collection",
    copy: "Reflective metallic press-on sets with a sleek editorial shine.",
    image: "products/chrome-veil.png",
  },
  {
    name: "Nude Collection",
    copy: "Soft bone, nude, and rose-gold nail sets for refined polish.",
    image: "products/nude-eclat.png",
  },
  {
    name: "Statement Collection",
    copy: "Bold luxury nails designed for expressive, high-fashion looks.",
    image: "products/celestial-wave.png",
  },
  {
    name: "Signature Collection",
    copy: "Vilera essentials with glossy plum, violet, and cinematic finishes.",
    image: "products/liquid-orchid.png",
  },
];

const featuredIds = ["nude-eclat", "chrome-veil", "liquid-orchid"];
const bestSellerIds = ["celestial-wave", "silver-mirage", "bone-silk"];
let activeFilter = "All";
let cart = JSON.parse(localStorage.getItem("vileraCart") || "{}");

const money = (value) => `$${value}`;
const byId = (id) => document.getElementById(id);
const productById = (id) => products.find((product) => product.id === id);
const TAX_RATE = 0.0825;
const CHECKOUT_ENDPOINT = ["127.0.0.1", "localhost"].includes(window.location.hostname) && window.location.port !== "4242"
  ? "http://127.0.0.1:4242/create-checkout-session"
  : "/create-checkout-session";
const DELIVERY_OPTIONS = {
  standard: { label: "Standard delivery", amount: 0 },
  express: { label: "Express delivery", amount: 8 },
};

function clampCart() {
  Object.entries(cart).forEach(([id, quantity]) => {
    const product = productById(id);
    if (!product || product.stock <= 0 || quantity <= 0) {
      delete cart[id];
      return;
    }
    cart[id] = Math.min(quantity, product.stock);
  });
  saveCart();
}

function saveCart() {
  localStorage.setItem("vileraCart", JSON.stringify(cart));
}

function stockText(product) {
  if (product.stock <= 0) return "Out of stock";
  if (product.stock <= 3) return `Only ${product.stock} left`;
  return "In stock";
}

function cartDelivery() {
  const selected = document.querySelector('input[name="delivery"]:checked')?.value || "standard";
  return DELIVERY_OPTIONS[selected] || DELIVERY_OPTIONS.standard;
}

function totals() {
  const subtotal = cartSubtotal();
  const shipping = subtotal > 0 ? cartDelivery().amount : 0;
  const tax = Math.round(subtotal * TAX_RATE);
  return {
    subtotal,
    shipping,
    tax,
    total: subtotal + shipping + tax,
  };
}

function productCard(product) {
  const isOut = product.stock <= 0;
  return `
    <article class="product-card reveal">
      <a href="#product/${product.id}" aria-label="View ${product.name}">
        <figure>
          <img src="${product.image}" alt="${product.name} luxury press-on nail set" loading="lazy">
        </figure>
      </a>
      <div class="product-card-body">
        <div class="product-topline">
          <h3>${product.name}</h3>
          <span class="price">${money(product.price)}</span>
        </div>
        <span class="stock-badge ${isOut ? "is-out" : ""}">${stockText(product)}</span>
        <p>${product.description}</p>
        <div class="quantity-selector" aria-label="Select quantity for ${product.name}">
          <button class="quantity-button" type="button" data-select-quantity="${product.id}" data-change="-1" ${isOut ? "disabled" : ""}>-</button>
          <input type="number" min="1" max="${Math.max(product.stock, 1)}" value="1" data-qty-for="${product.id}" ${isOut ? "disabled" : ""}>
          <button class="quantity-button" type="button" data-select-quantity="${product.id}" data-change="1" ${isOut ? "disabled" : ""}>+</button>
        </div>
        <div class="card-actions">
          <button class="button button-primary" type="button" data-add="${product.id}" ${isOut ? "disabled" : ""}>${isOut ? "Out of Stock" : "Add to Cart"}</button>
          <a class="text-button" href="#product/${product.id}">Details</a>
        </div>
      </div>
    </article>
  `;
}

function renderProducts(targetId, productList) {
  byId(targetId).innerHTML = productList.map(productCard).join("");
}

function renderFilters() {
  const filters = ["All", ...collections.map((collection) => collection.name)];
  byId("shopFilters").innerHTML = filters
    .map((filter) => `<button type="button" class="${filter === activeFilter ? "is-active" : ""}" data-filter="${filter}">${filter}</button>`)
    .join("");
}

function renderShop() {
  const visibleProducts = activeFilter === "All"
    ? products
    : products.filter((product) => product.collection === activeFilter);
  renderProducts("shopProducts", visibleProducts);
  observeReveals();
}

function renderCollections() {
  byId("collectionGrid").innerHTML = collections
    .map((collection) => `
      <a class="collection-card reveal" href="#shop" data-collection="${collection.name}">
        <img src="${collection.image}" alt="${collection.name} press-on nail aesthetic" loading="lazy">
        <div>
          <span>${collection.name.replace(" Collection", "")}</span>
          <h3>${collection.name}</h3>
          <p>${collection.copy}</p>
        </div>
      </a>
    `)
    .join("");
}

function cartCount() {
  return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
}

function cartSubtotal() {
  return Object.entries(cart).reduce((sum, [id, quantity]) => {
    const product = productById(id);
    return product ? sum + product.price * quantity : sum;
  }, 0);
}

function updateCartCount() {
  byId("cartCount").textContent = cartCount();
}

function selectedQuantity(id, scope) {
  const input = scope?.querySelector(`[data-qty-for="${id}"]`) || document.querySelector(`[data-qty-for="${id}"]`);
  const product = productById(id);
  const requested = Number(input?.value || 1);
  return Math.max(1, Math.min(requested, product?.stock || 1));
}

function addToCart(id, quantity = 1) {
  const product = productById(id);
  if (!product || product.stock <= 0) return;
  cart[id] = Math.min((cart[id] || 0) + quantity, product.stock);
  saveCart();
  updateCartCount();
  renderCart();
  renderCheckoutSummary();
}

function updateQuantity(id, quantity) {
  const product = productById(id);
  if (quantity <= 0) {
    delete cart[id];
  } else {
    cart[id] = Math.min(quantity, product?.stock || quantity);
  }
  saveCart();
  updateCartCount();
  renderCart();
  renderCheckoutSummary();
}

function renderCart() {
  const cartEntries = Object.entries(cart).filter(([id]) => productById(id));
  const cartItems = byId("cartItems");
  const currentTotals = totals();
  byId("cartSubtotal").textContent = money(currentTotals.subtotal);
  byId("cartShipping").textContent = money(currentTotals.shipping);
  byId("cartTax").textContent = money(currentTotals.tax);
  byId("cartTotal").textContent = money(currentTotals.total);

  if (!cartEntries.length) {
    cartItems.innerHTML = `
      <div class="empty-state">
        <h3>Your cart is waiting for nails.</h3>
        <p>Build a polished Vilera set wardrobe from the shop.</p>
        <a class="button button-primary" href="#shop">Shop Nail Sets</a>
      </div>
    `;
    return;
  }

  cartItems.innerHTML = cartEntries
    .map(([id, quantity]) => {
      const product = productById(id);
      return `
        <article class="cart-item">
          <img src="${product.image}" alt="${product.name} press-on nail set">
          <div>
            <h3>${product.name}</h3>
            <p>${product.collection} · ${stockText(product)}</p>
            <strong>${money(product.price * quantity)}</strong>
          </div>
          <div class="cart-controls" aria-label="Quantity controls for ${product.name}">
            <button class="quantity-button" type="button" data-quantity="${id}" data-change="-1">-</button>
            <span>${quantity}</span>
            <button class="quantity-button" type="button" data-quantity="${id}" data-change="1" ${quantity >= product.stock ? "disabled" : ""}>+</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderCheckoutSummary() {
  const checkoutItems = byId("checkoutItems");
  if (!checkoutItems) return;

  const cartEntries = Object.entries(cart).filter(([id]) => productById(id));
  const currentTotals = totals();
  byId("checkoutSubtotal").textContent = money(currentTotals.subtotal);
  byId("checkoutShipping").textContent = money(currentTotals.shipping);
  byId("checkoutTax").textContent = money(currentTotals.tax);
  byId("checkoutTotal").textContent = money(currentTotals.total);

  checkoutItems.innerHTML = cartEntries.length
    ? cartEntries.map(([id, quantity]) => {
        const product = productById(id);
        return `
          <div class="checkout-line">
            <span>${product.name} <small>x${quantity}</small></span>
            <strong>${money(product.price * quantity)}</strong>
          </div>
        `;
      }).join("")
    : `<p class="form-note">Your cart is empty. Add a nail set before checkout.</p>`;
}

function renderProductDetail(id) {
  const product = productById(id) || products[0];
  const isOut = product.stock <= 0;
  const related = products
    .filter((item) => item.collection === product.collection && item.id !== product.id)
    .concat(products.filter((item) => item.collection !== product.collection))
    .slice(0, 3);

  byId("productDetail").innerHTML = `
    <div class="detail-grid reveal">
      <div class="detail-gallery">
        <img src="${product.image}" alt="${product.name} luxury press-on nail set">
      </div>
      <div class="detail-content">
        <p class="eyebrow">${product.collection}</p>
        <h2>${product.name}</h2>
        <div class="detail-price">
          <span>Luxury press-on set</span>
          <strong>${money(product.price)}</strong>
        </div>
        <span class="stock-badge ${isOut ? "is-out" : ""}">${stockText(product)}</span>
        <p class="detail-description">${product.description}</p>
        <ul class="detail-list">
          <li>Reusable</li>
          <li>Salon-quality finish</li>
          <li>Easy application</li>
          <li>Luxury press-on set</li>
        </ul>
        <div class="quantity-selector detail-quantity" aria-label="Select quantity for ${product.name}">
          <button class="quantity-button" type="button" data-select-quantity="${product.id}" data-change="-1" ${isOut ? "disabled" : ""}>-</button>
          <input type="number" min="1" max="${Math.max(product.stock, 1)}" value="1" data-qty-for="${product.id}" ${isOut ? "disabled" : ""}>
          <button class="quantity-button" type="button" data-select-quantity="${product.id}" data-change="1" ${isOut ? "disabled" : ""}>+</button>
        </div>
        <button class="button button-primary full-width" type="button" data-add="${product.id}" ${isOut ? "disabled" : ""}>${isOut ? "Out of Stock" : "Add to Cart"}</button>
      </div>
    </div>
    <h3 class="related-title">Related nail sets</h3>
    <div class="product-grid">${related.map(productCard).join("")}</div>
  `;
  byId("product").hidden = false;
  observeReveals();
}

function handleRoute() {
  const hash = window.location.hash.replace("#", "");
  if (hash.startsWith("product/")) {
    renderProductDetail(hash.split("/")[1]);
    requestAnimationFrame(() => byId("product").scrollIntoView({ behavior: "smooth" }));
    return;
  }

  if (hash !== "product") {
    byId("product").hidden = true;
  }
}

function observeReveals() {
  const items = document.querySelectorAll(".reveal:not(.is-visible)");
  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach((item) => observer.observe(item));
}

document.addEventListener("click", (event) => {
  const backTop = event.target.closest("[data-back-top]");
  if (backTop) {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    history.replaceState(null, "", "#home");
    return;
  }

  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    const id = addButton.dataset.add;
    const scope = addButton.closest(".product-card, .detail-content");
    addToCart(id, selectedQuantity(id, scope));
  }

  const selectQuantityButton = event.target.closest("[data-select-quantity]");
  if (selectQuantityButton) {
    const id = selectQuantityButton.dataset.selectQuantity;
    const scope = selectQuantityButton.closest(".product-card, .detail-content");
    const input = scope?.querySelector(`[data-qty-for="${id}"]`);
    const product = productById(id);
    if (input && product) {
      const next = Number(input.value || 1) + Number(selectQuantityButton.dataset.change);
      input.value = Math.max(1, Math.min(next, product.stock));
    }
  }

  const filterButton = event.target.closest("[data-filter]");
  if (filterButton) {
    activeFilter = filterButton.dataset.filter;
    renderFilters();
    renderShop();
  }

  const collectionCard = event.target.closest("[data-collection]");
  if (collectionCard) {
    activeFilter = collectionCard.dataset.collection;
    renderFilters();
    renderShop();
  }

  const quantityButton = event.target.closest("[data-quantity]");
  if (quantityButton) {
    const id = quantityButton.dataset.quantity;
    const nextQuantity = (cart[id] || 0) + Number(quantityButton.dataset.change);
    updateQuantity(id, nextQuantity);
  }
});

document.addEventListener("change", (event) => {
  if (event.target.matches('input[name="delivery"]')) {
    renderCart();
    renderCheckoutSummary();
  }

  if (event.target.matches("[data-qty-for]")) {
    const product = productById(event.target.dataset.qtyFor);
    event.target.value = Math.max(1, Math.min(Number(event.target.value || 1), product?.stock || 1));
  }
});

byId("checkoutForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = byId("checkoutMessage");
  if (!cartCount()) {
    message.textContent = "Add at least one Vilera nail set before checkout.";
    return;
  }

  const formData = new FormData(event.currentTarget);
  const payload = {
    customer: Object.fromEntries(formData.entries()),
    delivery: cartDelivery(),
    items: Object.entries(cart).map(([id, quantity]) => {
      const product = productById(id);
      return {
        id,
        name: product.name,
        quantity,
        price: product.price,
        image: product.image,
      };
    }),
  };

  message.textContent = "Preparing secure Stripe Checkout...";

  try {
    const response = await fetch(CHECKOUT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Stripe Checkout could not be started.");
    window.location.href = data.url;
  } catch (error) {
    message.textContent = `${error.message} Start the included Node server with a Stripe test secret key to enable payment redirect.`;
  }
});

clampCart();
renderProducts("featuredProducts", featuredIds.map(productById));
renderProducts("bestSellers", bestSellerIds.map(productById));
renderFilters();
renderShop();
renderCollections();
renderCart();
renderCheckoutSummary();
updateCartCount();
observeReveals();
handleRoute();

window.addEventListener("hashchange", handleRoute);
