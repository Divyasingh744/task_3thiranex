const API = "/api";

function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "index.html";
}

function updateAuthUI() {
  const area = document.getElementById("authArea");
  const adminLink = document.getElementById("adminLink");

  if (!area) return;

  const user = getUser();

  if (user) {
    area.innerHTML = `
      <span>Hello, ${escapeHtml(user.name)}</span>
      <button class="btn" onclick="logout()">Logout</button>
    `;
    if (adminLink && user.role === "admin") {
      adminLink.classList.remove("hidden");
    }
  } else {
    area.innerHTML = `<a class="btn" href="login.html">Login</a>`;
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
  const element = document.getElementById("cartCount");
  if (element) element.textContent = count;
}

async function loadProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const search = document.getElementById("searchInput")?.value || "";
  const category = document.getElementById("categoryFilter")?.value || "All";

  grid.innerHTML = "<p>Loading products...</p>";

  try {
    const response = await fetch(
      `${API}/products?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`
    );

    const products = await response.json();

    if (!products.length) {
      grid.innerHTML = "<p>No products found.</p>";
      return;
    }

    grid.innerHTML = products.map(product => `
      <article class="product-card">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
        <div class="product-content">
          <span class="category">${escapeHtml(product.category)}</span>
          <h3>${escapeHtml(product.name)}</h3>
          <p>${escapeHtml(product.description)}</p>
          <div class="price">₹${product.price.toLocaleString("en-IN")}</div>
          <p>Stock: ${product.stock}</p>
          <button class="btn" onclick='addToCart(${JSON.stringify(product)})'>
            Add to Cart
          </button>
        </div>
      </article>
    `).join("");
  } catch (error) {
    grid.innerHTML = "<p class='error'>Could not load products.</p>";
  }
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(item => item.productId === product._id);

  if (existing) {
    if (existing.quantity < product.stock) existing.quantity++;
  } else {
    cart.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock,
      quantity: 1
    });
  }

  saveCart(cart);
  alert("Product added to cart");
}

document.addEventListener("DOMContentLoaded", () => {
  updateAuthUI();
  updateCartCount();
  loadProducts();

  document.getElementById("searchInput")?.addEventListener("input", loadProducts);
  document.getElementById("categoryFilter")?.addEventListener("change", loadProducts);
});