const API_URL = "/api";

function showMessage(text, type = "error") {
  const box = document.getElementById("message");
  if (box) {
    box.textContent = text;
    box.className = type;
  }
}

document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      return showMessage(data.message || "Registration failed");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    showMessage("Registration successful. Redirecting...", "success");
    setTimeout(() => window.location.href = "index.html", 800);
  } catch {
    showMessage("Server error. Please try again.");
  }
});

document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      return showMessage(data.message || "Login failed");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    showMessage("Login successful. Redirecting...", "success");
    setTimeout(() => {
      window.location.href = data.user.role === "admin" ? "admin.html" : "index.html";
    }, 800);
  } catch {
    showMessage("Server error. Please try again.");
  }
});