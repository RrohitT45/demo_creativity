let cart = JSON.parse(localStorage.getItem("cart")) || [];

const params = new URLSearchParams(window.location.search);
const productId = parseInt(params.get("id"));
const product = PRODUCTS.find(p => p.id === productId);

const page = document.getElementById("productPage");

if (!product) {
  page.innerHTML = `<h2>Product not found 😔</h2><a href="index.html" class="btn btn-primary">Back to Home</a>`;
} else {
  page.innerHTML = `
    <div class="product-detail">
      <img src="${product.image}" alt="${product.name}" class="detail-img">
      <div class="detail-info">
        <h1>${product.name}</h1>
        <div class="product-rating">
          ${"★".repeat(Math.floor(product.rating))}${"☆".repeat(5 - Math.floor(product.rating))}
          <span>(${product.rating})</span>
        </div>
        <p class="detail-price">₹${product.price.toLocaleString()}</p>
        <p class="detail-desc">${product.description}</p>
        <p class="stock-status ${product.stock < 10 ? 'low' : ''}">
          ${product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
        </p>
        <div class="detail-actions">
          <button class="btn btn-primary" onclick="addToCart(${product.id})">
            <i class="fas fa-cart-plus"></i> Add to Cart
          </button>
          <a href="cart.html" class="btn btn-outline">Go to Cart</a>
        </div>
        <a href="index.html" class="back-link">← Back to Products</a>
      </div>
    </div>
  `;
}

function addToCart(productId) {
  const p = PRODUCTS.find(x => x.id === productId);
  const existing = cart.find(x => x.id === productId);
  if (existing) existing.quantity++;
  else cart.push({ ...p, quantity: 1 });
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  showToast("Added to cart!");
}

function updateCartCount() {
  const count = cart.reduce((s, i) => s + i.quantity, 0);
  document.getElementById("cartCount").textContent = count;
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}

updateCartCount();