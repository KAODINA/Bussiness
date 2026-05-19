/* ============================================
   TYESO Cambodia - Simple JavaScript
   Change Telegram username below if needed!
============================================ */

// 👇 Change this to your Telegram username
const TELEGRAM_USERNAME = "Kao_Dina";

// ---- SHARED PRODUCT DATA (same key as admin.js) ----
const STORAGE_KEY = "tyeso_products";

const DEFAULT_PRODUCTS = [
  { id: 1, name: "TYESO Pastel",  price: 12, image: "images/product-pastel.jpg", desc: "Soft pastel tones with premium insulation.", bestSeller: false },
  { id: 2, name: "TYESO Pro",     price: 16, image: "images/product-pro.jpg",    desc: "Best-in-class performance bottle.",         bestSeller: true  },
  { id: 3, name: "TYESO Nature",  price: 16, image: "images/product-nature.jpg", desc: "Earthy colors inspired by the outdoors.",   bestSeller: false },
  { id: 4, name: "TYESO XL",      price: 20, image: "images/product-xl.jpg",     desc: "Extra-large for all-day hydration.",         bestSeller: false },
];

function getProducts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS;
  }
  return JSON.parse(raw);
}

// Color swatches shown on each card
const CARD_COLORS = [
  { bg: '#f4c2cb', label: 'Pink' },
  { bg: '#bfe3d3', label: 'Mint' },
  { bg: '#1e3a5f', label: 'Navy' },
];

// Build product cards on the storefront from localStorage
function renderStorefront() {
  const grid = document.getElementById("product-grid");
  if (!grid) return;
  const products = getProducts();

  grid.innerHTML = products.map(p => {
    const swatches = CARD_COLORS.map(c =>
      `<span class="card-swatch" style="background:${c.bg}" title="${c.label}"></span>`
    ).join('');

    return `
      <div class="product-card">
        <div class="product-img-wrap">
          ${p.bestSeller ? '<span class="best-seller">BEST SELLER</span>' : ''}
          <img src="${p.image || ''}" alt="${p.name}" />
        </div>
        <div class="product-info">
          <h3 class="product-name">${p.name}</h3>
          ${p.desc ? `<p class="card-desc">${p.desc}</p>` : ''}
          <div class="card-swatches">${swatches}</div>
          <div class="card-footer">
            <span class="card-price">$${Number(p.price).toFixed(2)}</span>
            <button class="btn-order" onclick="openModalById(${p.id})">Order Now</button>
          </div>
        </div>
      </div>`;
  }).join('');
}

// Open modal by product ID (safe - no string escaping issues)
function openModalById(id) {
  const p = getProducts().find(x => x.id === id);
  if (!p) return;
  openModal(p.name, p.price, p.image, p.bestSeller, p.desc);
}

// Run on page load
document.addEventListener('DOMContentLoaded', renderStorefront);


// Variables that remember the user's selection
let currentProduct = { name: "", price: 0 };
let selectedSize = "500ml";
let selectedColor = "Navy";

// Open product details modal
function openModal(name, price, image, bestSeller, desc) {
  currentProduct = { name: name, price: price };

  // Main image
  const img = document.getElementById("modal-img");
  img.src = image; img.alt = name;

  // Thumbnail strip — show the product image as one thumbnail
  const thumbsEl = document.getElementById("modal-thumbs");
  if (thumbsEl) {
    thumbsEl.innerHTML = `
      <div class="modal-thumb active">
        <img src="${image}" alt="${name}" />
      </div>`;
  }

  // Name & price
  document.getElementById("modal-name").textContent = name;
  document.getElementById("modal-price").textContent = "$" + price;

  // Best seller badge
  const badge = document.getElementById("modal-badge");
  if (badge) {
    bestSeller ? badge.classList.remove("hidden") : badge.classList.add("hidden");
  }

  // Description
  const descEl = document.getElementById("modal-desc-text");
  if (descEl) {
    descEl.textContent = desc && desc.trim()
      ? desc
      : "Premium insulated stainless steel bottle. Keeps cold for 24h and hot for 12h. Available in multiple sizes and colors.";
  }

  // Reset size: activate middle button
  const sizeBtns = document.querySelectorAll(".size-btn");
  sizeBtns.forEach(b => b.classList.remove("active"));
  if (sizeBtns[1]) sizeBtns[1].classList.add("active");
  selectedSize = sizeBtns[1] ? sizeBtns[1].textContent : "500ml";

  // Reset color: activate first button
  const colorBtns = document.querySelectorAll(".color-btn");
  colorBtns.forEach(b => b.classList.remove("active"));
  if (colorBtns[0]) {
    colorBtns[0].classList.add("active");
    selectedColor = colorBtns[0].title || "Black";
    const nameEl = document.getElementById("modal-color-name");
    if (nameEl) nameEl.textContent = "— " + selectedColor;
  }

  document.getElementById("modal").classList.add("active");
  document.body.style.overflow = "hidden";
}

// Close modal
function closeModal(event) {
  if (event && event.target.id !== "modal") return;
  document.getElementById("modal").classList.remove("active");
  document.body.style.overflow = "";
}

// Allow calling closeModal() with no arguments too
window.closeModal = function(event) {
  if (event && event.target && event.target.id !== "modal" && event.type === "click") {
    // background click — close
  }
  document.getElementById("modal").classList.remove("active");
  document.body.style.overflow = "";
};

// Pick a size
function selectSize(button) {
  document.querySelectorAll(".size-btn").forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  selectedSize = button.textContent;
}

// Pick a color
function selectColor(button, colorName) {
  document.querySelectorAll(".color-btn").forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  selectedColor = colorName;
  const nameEl = document.getElementById("modal-color-name");
  if (nameEl) nameEl.textContent = "— " + colorName;
}

// Open Telegram chat with the order details pre-filled
function chatTelegram() {
  const message =
    "Hi! I'd like to ask about stock availability for:\n\n" +
    "📦 " + currentProduct.name + " — $" + currentProduct.price + "\n" +
    "📏 Size: " + selectedSize + "\n" +
    "🎨 Color: " + selectedColor;

  const url = "https://t.me/" + TELEGRAM_USERNAME + "?text=" + encodeURIComponent(message);
  window.open(url, "_blank");
}

// Close modal when pressing Escape key
document.addEventListener("keydown", function(e) {
  if (e.key === "Escape") {
    document.getElementById("modal").classList.remove("active");
    document.body.style.overflow = "";
  }
});
