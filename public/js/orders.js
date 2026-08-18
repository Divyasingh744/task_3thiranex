async function loadMyOrders() {
  const container = document.getElementById("ordersList");
  const token = getToken();

  if (!token) {
    container.innerHTML = "<p>Please <a href='login.html'>login</a> to view your orders.</p>";
    return;
  }

  try {
    const response = await fetch("/api/orders/my", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const orders = await response.json();

    if (!response.ok) {
      container.innerHTML = `<p class="error">${orders.message}</p>`;
      return;
    }

    if (!orders.length) {
      container.innerHTML = "<p>You have not placed any orders yet.</p>";
      return;
    }

    container.innerHTML = orders.map(order => `
      <div class="order-card">
        <h3>Order #${order._id.slice(-8)}</h3>
        <p><strong>Status:</strong> <span class="status">${order.status}</span></p>
        <p><strong>Total:</strong> ₹${order.totalAmount.toLocaleString("en-IN")}</p>
        <p><strong>Address:</strong> ${escapeHtml(order.shippingAddress)}</p>
        <h4>Items</h4>
        <ul>
          ${order.items.map(item => `
            <li>${escapeHtml(item.name)} × ${item.quantity} — ₹${(item.price * item.quantity).toLocaleString("en-IN")}</li>
          `).join("")}
        </ul>
      </div>
    `).join("");
  } catch {
    container.innerHTML = "<p class='error'>Could not load orders.</p>";
  }
}

document.addEventListener("DOMContentLoaded", loadMyOrders);