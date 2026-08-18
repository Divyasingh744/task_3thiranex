function renderCart() {
  const container = document.getElementById("cartItems");
  const totalElement = document.getElementById("cartTotal");

  if (!container) return;

  const cart = getCart();

  if (!cart.length) {
    container.innerHTML = "<p>Your cart is empty. <a href='index.html'>Shop now</a></p>";
    totalElement.textContent = "₹0";
    return;
  }

  let total = 0;

  container.innerHTML = cart.map((item, index) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    return `
      <div class="cart-row">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">
        <div class="cart-info">
          <h3>${escapeHtml(item.name)}</h3>
          <p>₹${item.price.toLocaleString("en-IN")} each</p>
        </div>
        <div class="qty">
          <button onclick="changeQuantity(${index}, -1)">−</button>
          <strong>${item.quantity}</strong>
          <button onclick="changeQuantity(${index}, 1)">+</button>
        </div>
        <strong>₹${itemTotal.toLocaleString("en-IN")}</strong>
        <button class="btn danger" onclick="removeItem(${index})">Remove</button>
      </div>
    `;
  }).join("");

  totalElement.textContent = `₹${total.toLocaleString("en-IN")}`;
}

function changeQuantity(index, amount) {
  const cart = getCart();
  const newQuantity = cart[index].quantity + amount;

  if (newQuantity < 1) return;

  if (newQuantity > cart[index].stock) {
    alert("Maximum available stock reached");
    return;
  }

  cart[index].quantity = newQuantity;
  saveCart(cart);
  renderCart();
}

function removeItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
}

document.getElementById("checkoutBtn")?.addEventListener("click", async () => {
  const token = getToken();

  if (!token) {
    window.location.href = "login.html";
    return;
  }

  const cart = getCart();
  const shippingAddress = document.getElementById("shippingAddress").value.trim();
  const message = document.getElementById("message");

  if (!cart.length) {
    message.textContent = "Your cart is empty.";
    message.className = "error";
    return;
  }

  if (!shippingAddress) {
    message.textContent = "Please enter a shipping address.";
    message.className = "error";
    return;
  }

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        shippingAddress,
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        }))
      })
    });

    const data = await response.json();

    if (!response.ok) {
      message.textContent = data.message || "Order failed";
      message.className = "error";
      return;
    }

    localStorage.removeItem("cart");
    message.textContent = "Order placed successfully!";
    message.className = "success";

    setTimeout(() => window.location.href = "orders.html", 1000);
  } catch {
    message.textContent = "Server error.";
    message.className = "error";
  }
});

document.addEventListener("DOMContentLoaded", renderCart);