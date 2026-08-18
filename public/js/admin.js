function requireAdmin() {
  const user = getUser();

  if (!user || user.role !== "admin") {
    alert("Admin access required");
    window.location.href = "login.html";
    return false;
  }

  return true;
}

async function loadAdminProducts() {
  const container = document.getElementById("adminProducts");
  const token = getToken();

  const response = await fetch("/api/products");
  const products = await response.json();

  document.getElementById("productStat").textContent = products.length;

  container.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Category</th>
          <th>Price</th>
          <th>Stock</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        ${products.map(p => `
          <tr>
            <td>${escapeHtml(p.name)}</td>
            <td>${escapeHtml(p.category)}</td>
            <td>₹${p.price}</td>
            <td>${p.stock}</td>
            <td>
              <button class="btn danger" onclick="deleteProduct('${p._id}')">Delete</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

async function deleteProduct(id) {
  if (!confirm("Delete this product?")) return;

  const response = await fetch(`/api/products/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` }
  });

  const data = await response.json();

  if (!response.ok) {
    alert(data.message || "Delete failed");
    return;
  }

  loadAdminProducts();
}

document.getElementById("productForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const product = {
    name: document.getElementById("productName").value.trim(),
    price: Number(document.getElementById("productPrice").value),
    category: document.getElementById("productCategory").value.trim(),
    stock: Number(document.getElementById("productStock").value),
    image: document.getElementById("productImage").value.trim(),
    description: document.getElementById("productDescription").value.trim()
  };

  const response = await fetch("/api/products", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(product)
  });

  const data = await response.json();
  const message = document.getElementById("adminMessage");

  if (!response.ok) {
    message.textContent = data.message || "Could not create product";
    message.className = "error";
    return;
  }

  message.textContent = "Product added successfully.";
  message.className = "success";
  e.target.reset();
  loadAdminProducts();
});

async function loadAdminOrders() {
  const container = document.getElementById("adminOrders");

  const response = await fetch("/api/orders", {
    headers: { Authorization: `Bearer ${getToken()}` }
  });

  const orders = await response.json();

  if (!response.ok) {
    container.innerHTML = `<p class="error">${orders.message}</p>`;
    return;
  }

  document.getElementById("orderStat").textContent = orders.length;

  container.innerHTML = orders.map(order => `
    <div class="order-card">
      <h3>Order #${order._id.slice(-8)}</h3>
      <p>Customer: ${escapeHtml(order.user?.name || "Unknown")} (${escapeHtml(order.user?.email || "")})</p>
      <p>Total: ₹${order.totalAmount.toLocaleString("en-IN")}</p>
      <p>Current Status: <span class="status">${order.status}</span></p>
      <select onchange="updateOrderStatus('${order._id}', this.value)">
        ${["Pending","Confirmed","Shipped","Delivered","Cancelled"].map(status =>
          `<option ${order.status === status ? "selected" : ""}>${status}</option>`
        ).join("")}
      </select>
    </div>
  `).join("");
}

async function updateOrderStatus(id, status) {
  const response = await fetch(`/api/orders/${id}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify({ status })
  });

  const data = await response.json();

  if (!response.ok) {
    alert(data.message || "Status update failed");
    return;
  }

  loadAdminOrders();
}

document.addEventListener("DOMContentLoaded", async () => {
  if (!requireAdmin()) return;
  await loadAdminProducts();
  await loadAdminOrders();
});