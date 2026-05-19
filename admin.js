/* ============================================
   TYESO Admin Dashboard - JavaScript
   Products are stored in localStorage so they
   persist between page refreshes.
============================================ */

// ---- AUTH (simple password protection) ----
const ADMIN_USER = "admin";
const ADMIN_PASS = "tyeso2026"; // Change this!

function doLogin() {
  const u = document.getElementById("login-user").value.trim();
  const p = document.getElementById("login-pass").value;
  if (u === ADMIN_USER && p === ADMIN_PASS) {
    document.getElementById("login-screen").classList.add("hidden");
    document.getElementById("dashboard").classList.remove("hidden");
    renderTable();
    updateStats();
  } else {
    document.getElementById("login-error").classList.remove("hidden");
  }
}

function doLogout() {
  document.getElementById("dashboard").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
  document.getElementById("login-user").value = "";
  document.getElementById("login-pass").value = "";
}

// Allow Enter key on login form
document.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    const ls = document.getElementById("login-screen");
    if (!ls.classList.contains("hidden")) doLogin();
  }
});

// ---- PRODUCT DATA (localStorage) ----
const STORAGE_KEY = "tyeso_products";

const DEFAULT_PRODUCTS = [
  { id: 1, name: "TYESO Pastel",  price: 12, image: "images/product-pastel.jpg", desc: "Soft pastel tones with premium insulation.", bestSeller: false },
  { id: 2, name: "TYESO Pro",     price: 16, image: "images/product-pro.jpg",    desc: "Best-in-class performance bottle.",         bestSeller: true  },
  { id: 3, name: "TYESO Nature",  price: 16, image: "images/product-nature.jpg", desc: "Earthy colors inspired by the outdoors.",   bestSeller: false },
  { id: 4, name: "TYESO XL",      price: 20, image: "images/product-xl.jpg",     desc: "Extra-large for all-day hydration.",         bestSeller: false },
];

function loadProducts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS;
  }
  return JSON.parse(raw);
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function nextId(products) {
  return products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
}

// ---- RENDER TABLE ----
function renderTable() {
  const products = loadProducts();
  const query = document.getElementById("search").value.toLowerCase();
  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(query) ||
    (p.desc || "").toLowerCase().includes(query)
  );

  const tbody = document.getElementById("product-tbody");
  const empty = document.getElementById("empty-state");

  tbody.innerHTML = "";

  if (filtered.length === 0) {
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");

  filtered.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        ${p.image
          ? `<img class="table-img" src="${p.image}" alt="${p.name}" onerror="this.style.display='none'" />`
          : `<div class="table-img-placeholder">📦</div>`}
      </td>
      <td>
        <div class="product-name">${p.name}</div>
        <div class="product-desc-small">${p.desc || ""}</div>
      </td>
      <td><span class="table-price">$${Number(p.price).toFixed(2)}</span></td>
      <td>
        ${p.bestSeller
          ? `<span class="badge-best">BEST SELLER</span>`
          : `<span class="badge-no">No</span>`}
      </td>
      <td>
        <div class="actions">
          <button class="btn btn-ghost btn-sm" onclick="openProductModal(${p.id})">✏️ Edit</button>
          <button class="btn btn-danger btn-sm" onclick="openDeleteModal(${p.id})">🗑️ Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ---- STATS ----
function updateStats() {
  const products = loadProducts();
  document.getElementById("stat-total").textContent = products.length;
  document.getElementById("stat-bestseller").textContent = products.filter(p => p.bestSeller).length;
  const avg = products.length > 0
    ? (products.reduce((s, p) => s + Number(p.price), 0) / products.length).toFixed(2)
    : "0.00";
  document.getElementById("stat-avg").textContent = "$" + avg;
}

// ---- ADD / EDIT MODAL ----
function openProductModal(id = null) {
  clearForm();
  document.getElementById("form-error").classList.add("hidden");

  if (id) {
    const products = loadProducts();
    const p = products.find(x => x.id === id);
    if (!p) return;
    document.getElementById("modal-title").textContent = "Edit Product";
    document.getElementById("edit-id").value = p.id;
    document.getElementById("f-name").value = p.name;
    document.getElementById("f-price").value = p.price;
    document.getElementById("f-image").value = p.image || "";
    document.getElementById("f-desc").value = p.desc || "";
    document.getElementById("f-bestseller").checked = !!p.bestSeller;
    updateImgPreview();
  } else {
    document.getElementById("modal-title").textContent = "Add Product";
  }

  document.getElementById("product-modal").classList.add("active");
}

function closeProductModal(e) {
  if (e && e.target.id !== "product-modal") return;
  document.getElementById("product-modal").classList.remove("active");
}

function clearForm() {
  ["edit-id", "f-name", "f-price", "f-image", "f-desc"].forEach(id => {
    document.getElementById(id).value = "";
  });
  document.getElementById("f-bestseller").checked = false;
  const preview = document.getElementById("f-img-preview");
  if (preview) { preview.classList.add("hidden"); preview.src = ""; }
}

// Live image preview
document.addEventListener("DOMContentLoaded", function () {
  const imgField = document.getElementById("f-image");
  if (imgField) imgField.addEventListener("input", updateImgPreview);
});

function updateImgPreview() {
  const src = document.getElementById("f-image").value.trim();
  const preview = document.getElementById("f-img-preview");
  if (!preview) return;
  if (src) {
    preview.src = src;
    preview.classList.remove("hidden");
    preview.onerror = () => preview.classList.add("hidden");
  } else {
    preview.classList.add("hidden");
    preview.src = "";
  }
}

function saveProduct() {
  const name  = document.getElementById("f-name").value.trim();
  const price = document.getElementById("f-price").value;
  const image = document.getElementById("f-image").value.trim();
  const desc  = document.getElementById("f-desc").value.trim();
  const best  = document.getElementById("f-bestseller").checked;
  const errEl = document.getElementById("form-error");

  if (!name || price === "") {
    errEl.classList.remove("hidden");
    return;
  }
  errEl.classList.add("hidden");

  const products = loadProducts();
  const editId = document.getElementById("edit-id").value;

  if (editId) {
    const idx = products.findIndex(p => p.id === Number(editId));
    if (idx >= 0) {
      products[idx] = { id: Number(editId), name, price: Number(price), image, desc, bestSeller: best };
      showToast("Product updated! ✅", "success");
    }
  } else {
    products.push({ id: nextId(products), name, price: Number(price), image, desc, bestSeller: best });
    showToast("Product added! ✅", "success");
  }

  saveProducts(products);
  document.getElementById("product-modal").classList.remove("active");
  renderTable();
  updateStats();
}

// ---- DELETE MODAL ----
let deleteTargetId = null;

function openDeleteModal(id) {
  const products = loadProducts();
  const p = products.find(x => x.id === id);
  if (!p) return;
  deleteTargetId = id;
  document.getElementById("delete-name").textContent = p.name;
  document.getElementById("delete-modal").classList.add("active");
}

function closeDeleteModal(e) {
  if (e && e.target.id !== "delete-modal") return;
  document.getElementById("delete-modal").classList.remove("active");
  deleteTargetId = null;
}

function confirmDelete() {
  if (!deleteTargetId) return;
  const products = loadProducts().filter(p => p.id !== deleteTargetId);
  saveProducts(products);
  deleteTargetId = null;
  document.getElementById("delete-modal").classList.remove("active");
  renderTable();
  updateStats();
  showToast("Product deleted.", "danger");
}

// ---- TOAST ----
let toastTimer;
function showToast(msg, type = "") {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = "toast" + (type ? " " + type : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 2800);
}

// ---- SECTION SWITCHING ----
function showSection(name) {
  document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));
  event.currentTarget.classList.add("active");
}
