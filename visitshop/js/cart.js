let cart = JSON.parse(localStorage.getItem("cart")) || [];

function renderCart() {
  const itemsDiv = document.getElementById("cartItems");
  const summaryDiv = document.getElementById("cartSummary");

  if (cart.length === 0) {
    itemsDiv.innerHTML = `
      <div style="text-align:center;padding:3rem;">
        <i class="fas fa-shopping-cart" style="font-size:4rem;color:#ccc;"></i>
        <h3 style="margin-top:1rem;">Your cart is empty</h3>
        <a href="index.html" class="btn btn-primary" style="margin-top:1rem;">Start Shopping</a>
      </div>`;
    summaryDiv.innerHTML = "";
    return;
  }

  itemsDiv.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <p>₹${item.price.toLocaleString()}</p>
      </div>
      <div class="qty-controls">
        <button onclick="changeQty(${item.id}, -1)">−</button>
        <span>${item.quantity}</span>
        <button onclick="changeQty(${item.id}, 1)">+</button>
      </div>
      <p class="item-total">₹${(item.price * item.quantity).toLocaleString()}</p>
      <button class="remove-btn" onclick="removeItem(${item.id})">
        <i class="fas fa-trash"></i>
      </button>
    </div>
  `).join("");

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = subtotal > 499 ? 0 : 49;
  const total = subtotal + shipping;

  summaryDiv.innerHTML = `
    <div class="summary-card">
      <h3>Order Summary</h3>
      <div class="summary-row"><span>Subtotal</span><span>₹${subtotal.toLocaleString()}</span></div>
      <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : '₹' + shipping}</span></div>
      <div class="summary-row total"><span>Total</span><span>₹${total.toLocaleString()}</span></div>
      <button class="btn btn-primary full-width" onclick="checkout()">
        <i class="fas fa-lock"></i> Proceed to Checkout
      </button>
    </div>
  `;
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter(i => i.id !== id);
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
  updateCartCount();
}

function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
  updateCartCount();
}

function checkout() {
  alert("🎉 Order placed successfully!\n\n(Note: This is a frontend demo. Payment integration not included.)");
  cart = [];
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
  updateCartCount();
}

function updateCartCount() {
  const count = cart.reduce((s, i) => s + i.quantity, 0);
  document.getElementById("cartCount").textContent = count;
}

renderCart();
updateCartCount();