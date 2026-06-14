// ============================================================
// Warung Puding Dino - script.js (Versi Database Final)
// Semua data utama → fetch ke API PHP
// localStorage hanya untuk: cart, currentUser, pendingOrderId
// ============================================================

// Lokasi API dibuat fleksibel:
// 1) Dicoba dari folder api/ terlebih dahulu, contoh: api/get_products.php
// 2) Jika tidak ada, otomatis dicoba dari folder yang sama, contoh: get_products.php
const API = "api/";

const images = {
  dino:        "dinonaylong.jpeg",
  dinoFallback:"dinoyanlong.jpeg",
  kelinci:     "kelinci.jpeg",
  bebek:       "bebek.jpeg",
  campur:      "mix.jpeg"
};

const flavors = ["Strawberry", "Mangga", "Coklat", "Leci"];

const characterImages = {
  Dino:    images.dino,
  Kelinci: images.kelinci,
  Bebek:   images.bebek,
  Campur:  images.campur
};

const fallbackByCharacter = {
  Dino:    images.dinoFallback,
  Kelinci: images.dino,
  Bebek:   images.kelinci,
  Campur:  images.dino
};

// Data cadangan agar katalog tetap muncul saat get_products.php/database belum terbaca.
// Saat API sudah benar, data dari database tetap dipakai otomatis.
const defaultProducts = [
  { id: 1, name: "Puding Dino", category: "Dino", price: 15000, image: images.dino, description: "Puding karakter dinosaurus lucu dengan pilihan rasa strawberry, mangga, coklat, dan leci." },
  { id: 2, name: "Puding Kelinci", category: "Kelinci", price: 12000, image: images.kelinci, description: "Puding bentuk kelinci manis dengan tekstur lembut, cocok untuk hadiah atau camilan keluarga." },
  { id: 3, name: "Puding Bebek", category: "Bebek", price: 15000, image: images.bebek, description: "Puding bentuk bebek lucu dengan tampilan menarik dan rasa yang bisa dipilih sesuai selera." },
  { id: 4, name: "Puding Karakter Campur", category: "Campur", price: 18000, image: images.campur, description: "Paket puding karakter campur untuk acara ulang tahun, hadiah, atau pesanan keluarga." }
];

const defaultReviews = [
  { id: 1, user_id: 2, name: "Jova", rating: 5, text: "Pudingnya lucu banget, rasanya enak, dan bentuk karakternya rapi.", photo: "jova.jpeg", created_at: todayText() },
  { id: 2, user_id: 3, name: "Januar", rating: 5, text: "Pudingnya cocok untuk hadiah. Anak-anak suka karena bentuknya unik dan warnanya menarik.", photo: "januar.jpeg", created_at: todayText() },
  { id: 3, user_id: 4, name: "Piky", rating: 4, text: "Pesanan sesuai, tampilannya menarik, dan adminnya responsif.", photo: "piky.jpeg", created_at: todayText() },
  { id: 4, user_id: 5, name: "Deva", rating: 4, text: "Pudingnya lucu banget, tapi terlalu manis.", photo: "deva.jpeg", created_at: todayText() },
  { id: 5, user_id: 6, name: "Nurpaisyah", rating: 4, text: "Dino-nya lucu banget dan teksturnya kenyal.", photo: "nurpaisyah.jpeg", created_at: todayText() }
];

function normalizeProducts(products = []) {
  return products.map((p, idx) => ({
    id: Number(p.id ?? p.product_id ?? idx + 1),
    name: p.name || p.nama_produk || p.product_name || "Produk Puding",
    category: p.category || p.kategori || "Dino",
    price: Number(p.price ?? p.harga ?? 0),
    image: p.image || p.gambar || characterImages[p.category] || images.dino,
    description: p.description || p.deskripsi || ""
  }));
}

async function getProductsData() {
  try {
    const res = await apiGet("get_products.php");
    if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
      return { products: normalizeProducts(res.data), source: "database" };
    }
    return { products: defaultProducts, source: "fallback-empty" };
  } catch (error) {
    return { products: defaultProducts, source: "fallback-error" };
  }
}

function normalizeReviews(reviews = []) {
  return reviews.map((r, idx) => ({
    id: Number(r.id ?? idx + 1),
    user_id: Number(r.user_id ?? 0),
    name: r.name || r.nama || "Pelanggan",
    rating: Math.max(1, Math.min(5, Number(r.rating || 5))),
    text: r.text || r.review || r.comment || r.komentar || "",
    photo: r.photo || r.foto || "",
    created_at: r.created_at || ""
  }));
}

async function getReviewsData() {
  try {
    const res = await apiGet("get_reviews.php");
    if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
      return { reviews: normalizeReviews(res.data), source: "database" };
    }
    return { reviews: defaultReviews, source: "fallback-empty" };
  } catch (error) {
    return { reviews: defaultReviews, source: "fallback-error" };
  }
}

// ─── localStorage helpers (hanya cart / sesi) ───────────────
function getData(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function setData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function normalizeRole(role = "") {
  const value = String(role).toLowerCase().trim();
  if (["buyer", "pembeli", "user", "customer"].includes(value)) return "buyer";
  if (["seller", "admin", "penjual"].includes(value)) return "seller";
  return value;
}

function normalizeCurrentUser(user) {
  if (!user) return null;
  return {
    ...user,
    id: Number(user.id || user.user_id || 0),
    name: user.name || user.nama || user.username || "Pembeli",
    email: user.email || user.username || "",
    phone: user.phone || user.no_hp || "-",
    role: normalizeRole(user.role || "buyer")
  };
}

// ─── State ─────────────────────────────────────────────────
let currentUser     = normalizeCurrentUser(getData("currentUser", null));
if (currentUser) setData("currentUser", currentUser);
let selectedProduct = null;
let pendingOrderId  = localStorage.getItem("pendingOrderId") || null;
let pendingProof    = "";

// ─── Helpers ─────────────────────────────────────────────────
function formatCurrency(n) {
  return "Rp" + Number(n || 0).toLocaleString("id-ID");
}

function todayText() {
  return new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function escapeHTML(text = "") {
  return String(text).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
}

function imgTag(src, fallback, cls, alt, id = "") {
  const idAttr = id ? `id="${id}"` : "";
  const fb     = fallback || images.dino;
  return `<img ${idAttr} class="${cls}" src="${src}" alt="${alt}" onerror="this.onerror=null;this.src='${fb}'">`;
}

function isValidPhone(phone) { return /^08[0-9]{8,13}$/.test(phone); }
function capitalize(text)     { return text.charAt(0).toUpperCase() + text.slice(1); }

// ─── API fetch wrapper ────────────────────────────────────────
async function apiRequest(endpoint, options = {}) {
  const url = API + endpoint;

  const res = await fetch(url, options);
  const text = await res.text();

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} saat mengakses ${url}`);
  }

  try {
    return JSON.parse(text);
  } catch {
    console.log("Respon API bukan JSON:", text);
    throw new Error(`Respon dari ${url} bukan JSON valid.`);
  }
}

async function apiPost(endpoint, body) {
  return apiRequest(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

async function apiGet(endpoint) {
  return apiRequest(endpoint);
}

// ─── Nav ─────────────────────────────────────────────────────
function updateNav() {
  const loginBtn   = document.getElementById("loginNavBtn");
  const logoutBtn  = document.getElementById("logoutNavBtn");
  const adminBtn   = document.getElementById("adminNavBtn");
  const profileBtn = document.getElementById("profileNavBtn");

  if (currentUser) {
    loginBtn.textContent = currentUser.role === "seller"
      ? "Admin: " + currentUser.name
      : currentUser.name;
    loginBtn.disabled = true;
    logoutBtn.classList.remove("hidden");
    profileBtn.classList.remove("hidden");
  } else {
    loginBtn.textContent = "Login";
    loginBtn.disabled = false;
    logoutBtn.classList.add("hidden");
    profileBtn.classList.add("hidden");
  }

  if (currentUser && currentUser.role === "seller") {
    adminBtn.classList.remove("hidden");
  } else {
    adminBtn.classList.add("hidden");
  }

  updateCartBadge();
}

function logout() {
  currentUser = null;
  localStorage.removeItem("currentUser");
  updateNav();
  showPage("home");
}

function toggleMenu() {
  document.getElementById("navMenu").classList.toggle("open");
}

// ─── Cart badge ───────────────────────────────────────────────
function updateCartBadge() {
  const cart  = getData("cart", []);
  document.getElementById("cartBadge").textContent = cart.reduce((t, i) => t + i.qty, 0);
}

// ─── Page router ─────────────────────────────────────────────
function showPage(pageId) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  const page = document.getElementById(pageId);
  if (page) page.classList.add("active");
  document.getElementById("navMenu")?.classList.remove("open");

  if (pageId === "catalog")      renderProducts();
  if (pageId === "cart")         renderCart();
  if (pageId === "checkout")     renderCheckoutSummary();
  if (pageId === "payment")      renderPaymentSummary();
  if (pageId === "orders")       renderOrders();
  if (pageId === "testimonials") renderReviews();
  if (pageId === "profile")      renderProfile();
  if (pageId === "admin")        renderAdmin();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setCategory(cat) {
  document.getElementById("filterCategory").value = cat;
  renderProducts();
}

// ─── Default avatar ───────────────────────────────────────────
function defaultProfilePhoto(name = "U") {
  const init = encodeURIComponent((name || "U").charAt(0).toUpperCase());
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect width='100%' height='100%' fill='%23fff1a8'/><circle cx='100' cy='100' r='82' fill='%23ffb703'/><text x='50%' y='56%' dominant-baseline='middle' text-anchor='middle' font-size='78' font-family='Arial' fill='white' font-weight='bold'>${init}</text></svg>`;
}

// ============================================================
//  REGISTER
// ============================================================
document.getElementById("registerForm").addEventListener("submit", async function (e) {
  e.preventDefault();
  const msg      = document.getElementById("registerMessage");
  const name     = document.getElementById("regName").value.trim();
  const email    = document.getElementById("regEmail").value.trim();
  const phone    = document.getElementById("regPhone").value.trim();
  const password = document.getElementById("regPassword").value.trim();

  msg.className = "message";
  msg.textContent = "";

  if (!name || !email || !phone || !password) {
    msg.className = "message err";
    msg.textContent = "Semua field wajib diisi.";
    return;
  }
  if (!isValidPhone(phone)) {
    msg.className = "message err";
    msg.textContent = "Nomor WhatsApp tidak valid. Gunakan format 08xxxxxxxxxx.";
    return;
  }
  if (password.length < 6) {
    msg.className = "message err";
    msg.textContent = "Password minimal 6 karakter.";
    return;
  }

  try {
    const res = await apiPost("register.php", { name, email, phone, password });
    if (res.success) {
      msg.className = "message ok";
      msg.textContent = res.message;
      this.reset();
    } else {
      msg.className = "message err";
      msg.textContent = res.message;
    }
  } catch {
    msg.className = "message err";
    msg.textContent = "Gagal menghubungi server. Pastikan XAMPP aktif.";
  }
});

// ============================================================
//  LOGIN – Tab switcher
// ============================================================
function switchLoginTab(tab) {
  document.getElementById("loginPanelBuyer").classList.toggle("hidden", tab !== "buyer");
  document.getElementById("loginPanelAdmin").classList.toggle("hidden", tab !== "admin");
  document.getElementById("tabBuyer").classList.toggle("active", tab === "buyer");
  document.getElementById("tabAdmin").classList.toggle("active", tab === "admin");
  document.getElementById("loginMessage").textContent = "";
  document.getElementById("loginMessage").className = "message";

  const firstInput = tab === "buyer"
    ? document.getElementById("loginEmailBuyer")
    : document.getElementById("loginEmailAdmin");

  setTimeout(() => firstInput?.focus(), 50);
}

// ============================================================
//  LOGIN – Pembeli
// ============================================================
document.getElementById("loginFormBuyer").addEventListener("submit", async function (e) {
  e.preventDefault();
  const msg      = document.getElementById("loginMessage");
  const email    = document.getElementById("loginEmailBuyer").value.trim();
  const password = document.getElementById("loginPasswordBuyer").value.trim();

  msg.className = "message";
  msg.textContent = "";

  if (!email || !password) {
    msg.className = "message err";
    msg.textContent = "Email dan password wajib diisi.";
    return;
  }

  try {
    const res = await apiPost("login.php", { email, password });
    if (res.success) {
      if (res.data.role === "seller") {
        msg.className = "message err";
        msg.textContent = "Akun ini adalah admin. Gunakan tab Admin untuk login.";
        return;
      }
      currentUser = normalizeCurrentUser(res.data);
      setData("currentUser", currentUser);
      updateNav();
      msg.className = "message ok";
      msg.textContent = "Login berhasil! Selamat belanja 🛒";
      setTimeout(() => showPage("catalog"), 600);
    } else {
      msg.className = "message err";
      msg.textContent = res.message;
    }
  } catch {
    msg.className = "message err";
    msg.textContent = "Gagal menghubungi server. Pastikan XAMPP aktif.";
  }
});

// ============================================================
//  LOGIN – Admin (dengan fallback akun default lokal)
// ============================================================
const DEFAULT_ADMIN = { id: 0, name: "Admin Penjual", email: "admin", phone: "-", role: "seller", photo: null };

document.getElementById("loginFormAdmin").addEventListener("submit", async function (e) {
  e.preventDefault();
  const msg      = document.getElementById("loginMessage");
  const email    = document.getElementById("loginEmailAdmin").value.trim();
  const password = document.getElementById("loginPasswordAdmin").value.trim();

  msg.className = "message";
  msg.textContent = "";

  if (!email || !password) {
    msg.className = "message err";
    msg.textContent = "Username dan password wajib diisi.";
    return;
  }

  // Coba login ke server dulu
  try {
    const res = await apiPost("login.php", { email, password });
    if (res.success) {
      if (res.data.role !== "seller") {
        msg.className = "message err";
        msg.textContent = "Akun ini bukan admin.";
        return;
      }
      currentUser = normalizeCurrentUser(res.data);
      setData("currentUser", currentUser);
      updateNav();
      msg.className = "message ok";
      msg.textContent = "Login admin berhasil!";
      setTimeout(() => showPage("admin"), 600);
      return;
    }
    // Jika server gagal auth → cek akun default lokal
    if (email === "admin" && password === "admin123") {
      currentUser = DEFAULT_ADMIN;
      setData("currentUser", currentUser);
      updateNav();
      msg.className = "message ok";
      msg.textContent = "Login admin berhasil! (mode lokal)";
      setTimeout(() => showPage("admin"), 600);
      return;
    }
    msg.className = "message err";
    msg.textContent = res.message || "Username atau password salah.";
  } catch {
    // Server tidak tersedia → cek akun default lokal
    if (email === "admin" && password === "admin123") {
      currentUser = DEFAULT_ADMIN;
      setData("currentUser", currentUser);
      updateNav();
      msg.className = "message ok";
      msg.textContent = "Login admin berhasil! (mode offline)";
      setTimeout(() => showPage("admin"), 600);
    } else {
      msg.className = "message err";
      msg.textContent = "Server tidak tersedia. Gunakan username: admin, password: admin123.";
    }
  }
});

// ============================================================
//  PROFILE
// ============================================================
function renderProfile() {
  if (!currentUser) {
    alert("Silakan login terlebih dahulu.");
    showPage("login");
    return;
  }
  document.getElementById("profilePhotoPreview").src = currentUser.photo || defaultProfilePhoto(currentUser.name);
  document.getElementById("profileName").textContent  = currentUser.name  || "-";
  document.getElementById("profileEmail").textContent = currentUser.email || "-";
  document.getElementById("profilePhone").textContent = currentUser.phone || "-";
  document.getElementById("profileRole").textContent  = currentUser.role === "seller" ? "Admin / Penjual" : "Pembeli";
}

document.getElementById("profilePhotoInput").addEventListener("change", async function () {
  const file = this.files[0];
  const msg  = document.getElementById("profileMessage");

  if (!currentUser) { msg.className = "message err"; msg.textContent = "Silakan login terlebih dahulu."; return; }
  if (!file)          return;
  if (!file.type.startsWith("image/")) { msg.className = "message err"; msg.textContent = "File harus berupa gambar."; this.value = ""; return; }
  if (file.size > 2 * 1024 * 1024)    { msg.className = "message err"; msg.textContent = "Ukuran maksimal 2MB."; this.value = ""; return; }

  const reader = new FileReader();
  reader.onload = async function (event) {
    const photoData = event.target.result;
    try {
      const res = await apiPost("update_profile.php", { id: currentUser.id, photo: photoData });
      if (res.success) {
        currentUser.photo = photoData;
        setData("currentUser", currentUser);
        document.getElementById("profilePhotoPreview").src = photoData;
        msg.className = "message ok";
        msg.textContent = "Foto profil berhasil diperbarui.";
      } else {
        msg.className = "message err";
        msg.textContent = res.message;
      }
    } catch {
      msg.className = "message err";
      msg.textContent = "Gagal memperbarui foto profil.";
    }
  };
  reader.readAsDataURL(file);
});

// ============================================================
//  CATALOG & PRODUK
// ============================================================
async function renderProducts() {
  const grid     = document.getElementById("productGrid");
  const search   = document.getElementById("searchProduct")?.value.toLowerCase() || "";
  const category = document.getElementById("filterCategory")?.value || "Semua";

  if (!grid) return;
  grid.innerHTML = `<p>Memuat produk...</p>`;

  const result = await getProductsData();
  let products = result.products.filter(p => {
    const matchSearch   = String(p.name || "").toLowerCase().includes(search) || String(p.description || "").toLowerCase().includes(search);
    const matchCategory = category === "Semua" || p.category === category;
    return matchSearch && matchCategory;
  });

  if (!products.length) {
    grid.innerHTML = `<p class="table-card">Produk tidak ditemukan.</p>`;
    return;
  }

  const notice = result.source === "database"
    ? ""
    : `<div class="table-card catalog-notice">
         <b>Katalog mode cadangan.</b><br>
         Data database belum terbaca, jadi produk contoh ditampilkan dulu.
         Pastikan file <b>get_products.php</b>, <b>koneksi.php</b>, dan database sudah berada di folder htdocs yang sama.
       </div>`;

  grid.innerHTML = notice + products.map(p => `
    <article class="product-card">
      ${imgTag(p.image, characterImages[p.category] || images.dino, "product-img", p.name)}
      <div class="content">
        <span class="pill">${escapeHTML(p.category)}</span>
        <h3>${escapeHTML(p.name)}</h3>
        <p>${escapeHTML(p.description || "")}</p>
        <p class="price">${formatCurrency(p.price)}</p>
        <div class="card-actions">
          <button class="secondary" onclick="openDetail(${p.id})">Lihat Detail</button>
          <button class="primary"   onclick="openDetail(${p.id})">Pilih & Pesan</button>
        </div>
      </div>
    </article>
  `).join("");
}

async function openDetail(productId) {
  const result = await getProductsData();
  const product = result.products.find(p => p.id == productId);
  if (!product) {
    alert("Produk tidak ditemukan.");
    return;
  }
  selectedProduct = product;

  const defaultChar  = product.category || "Dino";
  const defaultImage = characterImages[defaultChar] || product.image;
  const defaultFb    = fallbackByCharacter[defaultChar] || images.dino;

  document.getElementById("detailContainer").innerHTML = `
    <div class="detail-card">
      ${imgTag(defaultImage, defaultFb, "detail-image", selectedProduct.name, "detailProductImage")}
      <div>
        <span class="pill">${escapeHTML(selectedProduct.category)}</span>
        <h2>${escapeHTML(selectedProduct.name)}</h2>
        <p>${escapeHTML(selectedProduct.description || "")}</p>
        <p class="price">${formatCurrency(selectedProduct.price)}</p>

        <label>Bentuk Karakter</label>
        <select id="detailCharacter" onchange="updateDetailCharacter()">
          ${["Dino","Kelinci","Bebek","Campur"].map(c =>
            `<option value="${c}" ${defaultChar === c ? "selected" : ""}>${c}</option>`).join("")}
        </select>

        <label>Rasa Puding</label>
        <select id="detailFlavor">
          ${flavors.map(f => `<option value="${f}">${f}</option>`).join("")}
        </select>

        <label>Pesan untuk Penjual</label>
        <textarea id="detailMessage" placeholder="Contoh: tulisan Happy Birthday, warna dominan hijau..."></textarea>

        <label>Jumlah Pesanan</label>
        <input type="number" id="detailQty" value="1" min="1">

        <div class="card-actions">
          <button class="primary"   onclick="addDetailToCart()">Masukkan ke Keranjang</button>
          <button class="secondary" onclick="showPage('catalog')">Kembali ke Katalog</button>
        </div>
      </div>
    </div>
  `;
  showPage("detail");
}

function updateDetailCharacter() {
  const character = document.getElementById("detailCharacter")?.value;
  const img       = document.getElementById("detailProductImage");
  if (!img || !character) return;
  img.src = characterImages[character] || images.dino;
  img.onerror = () => { img.onerror = null; img.src = fallbackByCharacter[character] || images.dino; };
}

function requireBuyer() {
  currentUser = normalizeCurrentUser(currentUser);
  if (!currentUser) { alert("Silakan login terlebih dahulu."); showPage("login"); return false; }
  if (!currentUser.id) { alert("Sesi login tidak lengkap. Silakan logout lalu login ulang sebagai pembeli."); showPage("login"); return false; }
  if (currentUser.role !== "buyer") { alert("Akun admin/penjual tidak dapat melakukan pemesanan."); return false; }
  return true;
}

function addDetailToCart() {
  if (!selectedProduct || !requireBuyer()) return;
  const character = document.getElementById("detailCharacter").value;
  const flavor    = document.getElementById("detailFlavor").value;
  const message   = document.getElementById("detailMessage").value.trim();
  const qty       = Math.max(1, Number(document.getElementById("detailQty").value || 1));
  const image     = characterImages[character] || selectedProduct.image;

  const cart     = getData("cart", []);
  const existing = cart.find(i =>
    i.productId === selectedProduct.id && i.character === character && i.flavor === flavor && i.message === message
  );
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ productId: selectedProduct.id, name: selectedProduct.name, price: selectedProduct.price, character, flavor, message, qty, image });
  }
  setData("cart", cart);
  updateCartBadge();
  showPage("cart");
}

// ============================================================
//  CART
// ============================================================
function renderCart() {
  const cart      = getData("cart", []);
  const container = document.getElementById("cartContainer");

  if (!cart.length) {
    container.innerHTML = `<p>Keranjang masih kosong.</p><button class="primary" onclick="showPage('catalog')">Lihat Katalog</button>`;
    return;
  }

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  container.innerHTML = `
    <table class="table">
      <thead><tr><th>Produk</th><th>Detail</th><th>Harga</th><th>Jumlah</th><th>Subtotal</th><th>Aksi</th></tr></thead>
      <tbody>
        ${cart.map((item, idx) => `
          <tr>
            <td>${escapeHTML(item.name)}</td>
            <td><b>Bentuk:</b> ${escapeHTML(item.character)}<br><b>Rasa:</b> ${escapeHTML(item.flavor || "-")}
              ${item.message ? `<span class="item-note"><b>Pesan:</b> ${escapeHTML(item.message)}</span>` : ""}
            </td>
            <td>${formatCurrency(item.price)}</td>
            <td>
              <div class="qty-control">
                <button onclick="changeQty(${idx},-1)">-</button>
                <b>${item.qty}</b>
                <button onclick="changeQty(${idx},1)">+</button>
              </div>
            </td>
            <td>${formatCurrency(item.price * item.qty)}</td>
            <td><button class="danger" onclick="removeCartItem(${idx})">Hapus</button></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
    <h3>Total: ${formatCurrency(total)}</h3>
    <button class="primary" onclick="goCheckout()">Lanjut Checkout</button>
  `;
}

function changeQty(idx, delta) {
  const cart = getData("cart", []);
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  setData("cart", cart);
  renderCart();
  updateCartBadge();
}

function removeCartItem(idx) {
  const cart = getData("cart", []);
  cart.splice(idx, 1);
  setData("cart", cart);
  renderCart();
  updateCartBadge();
}

function goCheckout() {
  if (!requireBuyer()) return;
  const cart = getData("cart", []);
  if (!cart.length) { alert("Keranjang masih kosong."); return; }
  document.getElementById("checkoutName").value  = currentUser.name  || "";
  document.getElementById("checkoutPhone").value = currentUser.phone || "";
  showPage("checkout");
}

function renderCheckoutSummary() {
  const cart  = getData("cart", []);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById("checkoutSummary").innerHTML = `
    <h3>Ringkasan Pesanan</h3>
    ${cart.map(i => `
      <p>${escapeHTML(i.name)} (${escapeHTML(i.character)}, rasa ${escapeHTML(i.flavor || "-")}) x ${i.qty}
       = <b>${formatCurrency(i.price * i.qty)}</b>
       ${i.message ? `<span class="item-note"><b>Pesan:</b> ${escapeHTML(i.message)}</span>` : ""}
      </p>`).join("")}
    <hr><h3>Total: ${formatCurrency(total)}</h3>
  `;
}

// ============================================================
//  CHECKOUT → add_order.php
// ============================================================
document.getElementById("checkoutForm").addEventListener("submit", async function (e) {
  e.preventDefault();
  const msg     = document.getElementById("checkoutMessage");
  const cart    = getData("cart", []);
  const name    = document.getElementById("checkoutName").value.trim();
  const phone   = document.getElementById("checkoutPhone").value.trim();
  const address = document.getElementById("checkoutAddress").value.trim();
  const note    = document.getElementById("checkoutNote").value.trim();

  msg.className = "message";

  if (!cart.length)             { msg.className = "message err"; msg.textContent = "Keranjang masih kosong."; return; }
  if (!name || !phone || !address) { msg.className = "message err"; msg.textContent = "Nama, WhatsApp, dan alamat wajib diisi."; return; }
  if (!isValidPhone(phone))     { msg.className = "message err"; msg.textContent = "Nomor WhatsApp tidak valid."; return; }

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  try {
    const res = await apiPost("add_order.php", {
      user_id:     currentUser.id,
      buyer_name:  name,
      buyer_email: currentUser.email,
      phone,
      address,
      note,
      total,
      items: cart
    });

    if (res.success) {
      pendingOrderId = res.data.order_id;
      localStorage.setItem("pendingOrderId", pendingOrderId);
      setData("cart", []);
      updateCartBadge();
      msg.className = "message ok";
      msg.textContent = "Checkout berhasil! Silakan lanjut ke pembayaran.";
      setTimeout(() => showPage("payment"), 700);
    } else {
      msg.className = "message err";
      msg.textContent = res.message;
    }
  } catch {
    msg.className = "message err";
    msg.textContent = "Gagal terhubung ke server.";
  }
});

// ============================================================
//  PAYMENT
// ============================================================
function renderPaymentSummary() {
  const container = document.getElementById("paymentSummary");
  if (!pendingOrderId) {
    container.innerHTML = `<h3>Belum ada pesanan</h3><p>Silakan checkout terlebih dahulu.</p>`;
    return;
  }
  container.innerHTML = `<h3>Ringkasan Pembayaran</h3><p><b>ID Pesanan:</b> ${pendingOrderId}</p><p>Silakan pilih metode dan upload bukti pembayaran.</p>`;
}

document.getElementById("paymentProof").addEventListener("change", function () {
  const file = this.files[0];
  pendingProof = "";
  document.getElementById("paymentPreview").classList.add("hidden");
  if (!file) return;
  if (!file.type.startsWith("image/")) { alert("File harus berupa gambar."); this.value = ""; return; }
  if (file.size > 2 * 1024 * 1024)    { alert("Ukuran maksimal 2MB."); this.value = ""; return; }

  const reader = new FileReader();
  reader.onload = e => {
    pendingProof = e.target.result;
    const prev   = document.getElementById("paymentPreview");
    prev.src = pendingProof;
    prev.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

async function submitPayment() {
  const msg = document.getElementById("paymentMessage");
  msg.className = "message";

  if (!pendingProof)    { msg.className = "message err"; msg.textContent = "Upload bukti pembayaran terlebih dahulu."; return; }
  if (!pendingOrderId)  { msg.className = "message err"; msg.textContent = "Tidak ada pesanan aktif."; return; }

  const payment_method = document.getElementById("paymentMethod").value;

  try {
    const res = await apiPost("update_payment.php", {
      order_id: pendingOrderId,
      payment_method,
      payment_proof: pendingProof
    });

    if (res.success) {
      msg.className = "message ok";
      msg.textContent = "Bukti pembayaran terkirim. Menunggu konfirmasi penjual.";
      pendingProof = "";
      setTimeout(() => showPage("orders"), 800);
    } else {
      msg.className = "message err";
      msg.textContent = res.message;
    }
  } catch {
    msg.className = "message err";
    msg.textContent = "Gagal mengirim bukti pembayaran.";
  }
}

// ============================================================
//  ORDERS (Status Pesanan)
// ============================================================
async function renderOrders() {
  const container = document.getElementById("ordersContainer");
  container.innerHTML = `<p>Memuat pesanan...</p>`;

  try {
    const url = currentUser && currentUser.role === "buyer"
      ? `get_orders.php?user_id=${currentUser.id}`
      : "get_orders.php";
    const res = await apiGet(url);

    if (!res.success || !res.data.length) {
      container.innerHTML = `<p class="table-card">Belum ada pesanan.</p>`;
      return;
    }

    container.innerHTML = res.data.map(order => `
      <article class="order-card">
        <span class="pill">ID: ${order.id}</span>
        <h3>${escapeHTML(order.buyer_name)}</h3>
        <p><b>Tanggal:</b> ${order.created_at}</p>
        <p><b>Total:</b> ${formatCurrency(order.total)}</p>
        <p><b>Status Pesanan:</b> ${escapeHTML(order.status)}</p>
        <p><b>Status Pembayaran:</b> ${escapeHTML(order.payment_status)}</p>
        ${order.note ? `<p><b>Catatan:</b> ${escapeHTML(order.note)}</p>` : ""}
        <details>
          <summary>Detail Produk</summary>
          ${(order.items || []).map(item => `
            <p>${escapeHTML(item.product_name)} (${escapeHTML(item.character_type)}, rasa ${escapeHTML(item.flavor || "-")}) x ${item.qty}
             ${item.message ? `<span class="item-note"><b>Pesan:</b> ${escapeHTML(item.message)}</span>` : ""}
            </p>`).join("")}
        </details>
      </article>
    `).join("");
  } catch {
    container.innerHTML = `<p>Gagal memuat pesanan.</p>`;
  }
}

// ============================================================
//  REVIEWS
// ============================================================
async function renderReviews() {
  const grid = document.getElementById("testimonialGrid");
  if (!grid) return;
  grid.innerHTML = `<p>Memuat testimoni...</p>`;

  const result = await getReviewsData();
  const notice = result.source === "database"
    ? ""
    : `<div class="table-card review-notice">
         <b>Testimoni mode cadangan.</b><br>
         Data tabel <b>reviews</b> belum terbaca dari database, jadi review contoh dari database.sql ditampilkan dulu.
       </div>`;

  if (!result.reviews.length) {
    grid.innerHTML = `<p class="table-card">Belum ada review.</p>`;
    return;
  }

  grid.innerHTML = notice + result.reviews.map(r => `
    <article class="testimonial-card">
      ${r.photo ? `<img src="${escapeHTML(r.photo)}" alt="Foto review" onerror="this.style.display='none'">` : `<div class="review-placeholder">🍮</div>`}
      <div class="content">
        <div class="stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div>
        <h3>${escapeHTML(r.name)}</h3>
        ${r.created_at ? `<small>${escapeHTML(r.created_at)}</small>` : ""}
        <p>${escapeHTML(r.text)}</p>
      </div>
    </article>
  `).join("");
}

document.getElementById("reviewPhoto").addEventListener("change", function () {
  const file = this.files[0];
  const prev = document.getElementById("reviewPreview");
  if (!file) { prev.classList.add("hidden"); return; }
  const reader = new FileReader();
  reader.onload = e => { prev.src = e.target.result; prev.classList.remove("hidden"); };
  reader.readAsDataURL(file);
});

document.getElementById("reviewForm").addEventListener("submit", async function (e) {
  e.preventDefault();
  const msg  = document.getElementById("reviewMessage");
  msg.className = "message";
  msg.textContent = "";

  currentUser = normalizeCurrentUser(getData("currentUser", currentUser));

  if (!currentUser || currentUser.role !== "buyer") {
    msg.className = "message err";
    msg.textContent = "Silakan login sebagai pembeli untuk menambahkan review.";
    return;
  }

  if (!currentUser.id) {
    msg.className = "message err";
    msg.textContent = "ID akun pembeli tidak terbaca. Logout dulu, lalu login ulang sebagai pembeli.";
    return;
  }

  const name   = document.getElementById("reviewName").value.trim() || currentUser.name || "Pembeli";
  const rating = Number(document.getElementById("reviewRating").value || 5);
  const text   = document.getElementById("reviewText").value.trim();
  const prev   = document.getElementById("reviewPreview");

  // Ambil foto hanya jika gambar sudah diupload (src dimulai dengan data:image)
  let photo = "";
  if (prev && !prev.classList.contains("hidden") && prev.src && prev.src.startsWith("data:image")) {
    photo = prev.src;
  }

  if (!text) { msg.className = "message err"; msg.textContent = "Isi review wajib diisi."; return; }

  msg.className = "message";
  msg.textContent = "Mengirim review...";

  const payload = { user_id: currentUser.id, name, rating, text, photo };

  try {
    const res = await apiPost("add_review.php", payload);
    if (res && res.success) {
      msg.className = "message ok";
      msg.textContent = res.message || "Review berhasil ditambahkan!";
      this.reset();
      if (prev) { prev.removeAttribute("src"); prev.classList.add("hidden"); }
      setTimeout(() => showPage("testimonials"), 700);
    } else {
      msg.className = "message err";
      msg.textContent = (res && res.message) ? res.message : "Review gagal disimpan. Coba lagi.";
    }
  } catch (error) {
    msg.className = "message err";
    msg.textContent = "Gagal mengirim review: " + (error.message || "Server tidak tersedia.");
  }
});

// ============================================================
//  ADMIN DASHBOARD
// ============================================================
async function renderAdmin() {
  if (!currentUser || currentUser.role !== "seller") {
    alert("Halaman ini hanya untuk penjual.");
    showPage("login");
    return;
  }

  try {
    const [prodResult, orderRes, reviewResult] = await Promise.all([
      getProductsData(),
      apiGet("get_orders.php").catch(() => ({ data: [] })),
      getReviewsData()
    ]);

    const products = prodResult.products || [];
    const orders   = orderRes.data || [];
    const reviews  = reviewResult.reviews || [];

    document.getElementById("dashProducts").textContent = products.length;
    document.getElementById("dashOrders").textContent   = orders.length;
    document.getElementById("dashPayments").textContent = orders.filter(o => o.payment_proof).length;
    document.getElementById("dashReviews").textContent  = reviews.length;

    renderAdminProducts(products);
    renderAdminOrders(orders);
    renderAdminPayments(orders);
    renderAdminReviews(reviews);
    renderAdminUsers();
  } catch {
    alert("Gagal memuat data dashboard.");
  }
}

function showAdminTab(tab) {
  document.querySelectorAll(".admin-panel").forEach(p => p.classList.add("hidden"));
  document.getElementById("admin" + capitalize(tab))?.classList.remove("hidden");
}

// ─── Admin: Produk ────────────────────────────────────────────
function renderAdminProducts(products) {
  const panel = document.getElementById("adminProducts");
  panel.innerHTML = `
    <h3>Kelola Produk</h3>
    <div class="admin-form">
      <input id="newProductName"        placeholder="Nama produk">
      <input id="newProductPrice" type="number" placeholder="Harga">
      <select id="newProductCategory">
        <option>Dino</option><option>Kelinci</option><option>Bebek</option><option>Campur</option>
      </select>
      <input id="newProductImage"       placeholder="Nama file gambar, contoh: dinonaylong.jpeg">
      <textarea id="newProductDesc"     placeholder="Deskripsi produk (opsional)"></textarea>
      <button class="primary" onclick="addProduct()">Tambah Produk</button>
    </div>
    <table class="table">
      <thead><tr><th>Produk</th><th>Kategori</th><th>Harga</th><th>Aksi</th></tr></thead>
      <tbody>
        ${products.map(p => `
          <tr>
            <td>${escapeHTML(p.name)}</td>
            <td>${escapeHTML(p.category)}</td>
            <td>${formatCurrency(p.price)}</td>
            <td>
              <button class="secondary" onclick="editProduct(${p.id},'${escapeHTML(p.name)}',${p.price},'${escapeHTML(p.category)}','${escapeHTML(p.image)}','${escapeHTML(p.description || "")}')">Edit</button>
              <button class="danger"    onclick="deleteProduct(${p.id})">Hapus</button>
            </td>
          </tr>`).join("")}
      </tbody>
    </table>
  `;
}

async function addProduct() {
  const name        = document.getElementById("newProductName").value.trim();
  const price       = Number(document.getElementById("newProductPrice").value);
  const category    = document.getElementById("newProductCategory").value;
  const image       = document.getElementById("newProductImage").value.trim() || characterImages[category];
  const description = document.getElementById("newProductDesc").value.trim() || "Produk puding karakter dari Warung Puding Dino.";

  if (!name || !price) { alert("Nama dan harga produk wajib diisi."); return; }

  try {
    const res = await apiPost("add_product.php", { name, price, category, image, description });
    if (res.success) { alert(res.message); renderAdmin(); }
    else             { alert("Gagal: " + res.message); }
  } catch { alert("Gagal terhubung ke server."); }
}

function editProduct(id, name, price, category, image, description) {
  const newName  = prompt("Nama produk:", name);         if (newName  === null) return;
  const newPrice = prompt("Harga produk:", price);       if (newPrice === null) return;
  const newCat   = prompt("Kategori (Dino/Kelinci/Bebek/Campur):", category); if (newCat === null) return;
  const newImg   = prompt("Nama file gambar:", image);   if (newImg   === null) return;
  const newDesc  = prompt("Deskripsi:", description);    if (newDesc  === null) return;

  apiPost("update_product.php", {
    id,
    name:        newName  || name,
    price:       Number(newPrice) || price,
    category:    newCat   || category,
    image:       newImg   || image,
    description: newDesc  || description
  }).then(res => {
    if (res.success) renderAdmin();
    else alert("Gagal memperbarui: " + res.message);
  }).catch(() => alert("Gagal terhubung ke server."));
}

async function deleteProduct(id) {
  if (!confirm("Hapus produk ini?")) return;
  try {
    const res = await apiPost("delete_product.php", { id });
    if (res.success) renderAdmin();
    else alert("Gagal: " + res.message);
  } catch { alert("Gagal terhubung ke server."); }
}

// ─── Admin: Pesanan ───────────────────────────────────────────
function renderAdminOrders(orders) {
  const panel = document.getElementById("adminOrders");
  if (!orders.length) { panel.innerHTML = `<h3>Kelola Pesanan</h3><p>Belum ada pesanan.</p>`; return; }

  const statusOptions = [
    "Menunggu pembayaran","Menunggu konfirmasi","Pembayaran dikonfirmasi",
    "Pesanan diproses","Pesanan selesai","Pembayaran ditolak"
  ];

  panel.innerHTML = `
    <h3>Kelola Pesanan</h3>
    <table class="table">
      <thead><tr><th>ID</th><th>Pembeli</th><th>Total</th><th>Status</th><th>Ubah Status</th></tr></thead>
      <tbody>
        ${orders.map(o => `
          <tr>
            <td>${o.id}</td>
            <td>${escapeHTML(o.buyer_name)}</td>
            <td>${formatCurrency(o.total)}</td>
            <td>${escapeHTML(o.status)}</td>
            <td>
              <select onchange="updateOrderStatus(${o.id}, this.value)">
                ${statusOptions.map(s => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
              </select>
            </td>
          </tr>`).join("")}
      </tbody>
    </table>
  `;
}

async function updateOrderStatus(id, status) {
  try {
    const res = await apiPost("update_order_status.php", { id, status });
    if (res.success) renderAdmin();
    else alert("Gagal: " + res.message);
  } catch { alert("Gagal terhubung ke server."); }
}

// ─── Admin: Konfirmasi Pembayaran ─────────────────────────────
function renderAdminPayments(orders) {
  const panel   = document.getElementById("adminPayments");
  const pending = orders.filter(o => o.payment_proof);

  if (!pending.length) { panel.innerHTML = `<h3>Konfirmasi Pembayaran</h3><p>Belum ada pembayaran masuk.</p>`; return; }

  panel.innerHTML = `
    <h3>Konfirmasi Pembayaran</h3>
    <div class="orders-grid">
      ${pending.map(o => `
        <article class="order-card">
          <span class="pill">ID: ${o.id}</span>
          <h3>${escapeHTML(o.buyer_name)}</h3>
          <p><b>Total:</b> ${formatCurrency(o.total)}</p>
          <p><b>Metode:</b> ${escapeHTML(o.payment_method || "-")}</p>
          <p><b>Status:</b> ${escapeHTML(o.payment_status)}</p>
          <img class="preview" src="${escapeHTML(o.payment_proof)}" alt="Bukti pembayaran">
          <div class="card-actions">
            <button class="success" onclick="confirmPayment(${o.id}, true)">Terima</button>
            <button class="danger"  onclick="confirmPayment(${o.id}, false)">Tolak</button>
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

async function confirmPayment(id, valid) {
  try {
    const res = await apiPost("confirm_payment.php", { order_id: id, valid });
    if (res.success) renderAdmin();
    else alert("Gagal: " + res.message);
  } catch { alert("Gagal terhubung ke server."); }
}

// ─── Admin: Review ───────────────────────────────────────────
function renderAdminReviews(reviews) {
  reviews = normalizeReviews(reviews);
  const panel = document.getElementById("adminReviews");
  panel.innerHTML = `
    <h3>Kelola Testimoni</h3>
    <div class="testimonial-grid">
      ${reviews.map(r => `
        <article class="testimonial-card">
          ${r.photo ? `<img src="${escapeHTML(r.photo)}" alt="Foto review" onerror="this.style.display='none'">` : ""}
          <div class="content">
            <div class="stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div>
            <h3>${escapeHTML(r.name)}</h3>
            <p>${escapeHTML(r.text)}</p>
            <button class="danger" onclick="deleteReview(${r.id})">Hapus Review</button>
          </div>
        </article>`).join("")}
    </div>
  `;
}

async function deleteReview(id) {
  if (!confirm("Hapus review ini?")) return;
  try {
    const res = await apiPost("delete_review.php", { id });
    if (res.success) renderAdmin();
    else alert("Gagal: " + res.message);
  } catch { alert("Gagal terhubung ke server."); }
}

// ─── Admin: Kelola User ───────────────────────────────────────
async function renderAdminUsers() {
  // Panel users (opsional — perlu tambah tab di HTML jika mau tampil terpisah)
  // Fungsi ini dipanggil dari renderAdmin, dan panelnya bisa ditampilkan via showAdminTab('users')
  const panel = document.getElementById("adminUsers");
  if (!panel) return; // Panel belum ada di HTML utama, abaikan

  panel.innerHTML = `<p>Memuat data akun...</p>`;
  try {
    const res = await apiGet("get_users.php");
    if (!res.success) { panel.innerHTML = `<h3>Kelola Akun</h3><p>Gagal memuat data.</p>`; return; }

    const users = res.data;
    if (!users.length) { panel.innerHTML = `<h3>Kelola Akun</h3><p>Belum ada pembeli terdaftar.</p>`; return; }

    panel.innerHTML = `
      <h3>Kelola Akun Pembeli</h3>
      <table class="table">
        <thead><tr><th>Nama</th><th>Email</th><th>Telepon</th><th>Bergabung</th><th>Aksi</th></tr></thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td>${escapeHTML(u.name)}</td>
              <td>${escapeHTML(u.email)}</td>
              <td>${escapeHTML(u.phone)}</td>
              <td>${u.created_at}</td>
              <td><button class="danger" onclick="deleteUser(${u.id})">Hapus</button></td>
            </tr>`).join("")}
        </tbody>
      </table>
    `;
  } catch {
    panel.innerHTML = `<h3>Kelola Akun</h3><p>Gagal terhubung ke server.</p>`;
  }
}

async function deleteUser(id) {
  if (!confirm("Hapus akun pembeli ini?")) return;
  try {
    const res = await apiPost("delete_user.php", { id });
    if (res.success) { alert(res.message); renderAdmin(); }
    else alert("Gagal: " + res.message);
  } catch { alert("Gagal terhubung ke server."); }
}



// ============================================================
//  INIT
// ============================================================
updateNav();
renderProducts();
renderReviews();

// Tombol Enter pada kolom login langsung menjalankan proses login.
function enableLoginEnterSubmit() {
  const loginInputs = document.querySelectorAll("#loginFormBuyer input, #loginFormAdmin input");

  loginInputs.forEach(input => {
    input.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;

      e.preventDefault();
      const form = this.closest("form");
      if (!form) return;

      if (typeof form.requestSubmit === "function") {
        form.requestSubmit();
      } else {
        form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      }
    });
  });
}

enableLoginEnterSubmit();