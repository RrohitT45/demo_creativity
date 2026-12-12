// Get cart from localStorage
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Update cart count
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
}

// Render products
function renderProducts(filter = "all", search = "") {
  const grid = document.getElementById("productGrid");
  grid.innerHTML = "";

  const filtered = PRODUCTS.filter(p => {
    const matchesFilter = filter === "all" || p.category === filter;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:2rem;">No products found 😔</p>`;
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}" class="product-img" loading="lazy">
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <div class="product-rating">
          ${"★".repeat(Math.floor(product.rating))}${"☆".repeat(5 - Math.floor(product.rating))}
          <span>(${product.rating})</span>
        </div>
        <p class="product-price">₹${product.price.toLocaleString()}</p>
        <div class="product-actions">
          <button class="btn btn-primary btn-sm" onclick="addToCart(${product.id})">
            <i class="fas fa-cart-plus"></i> Add to Cart
          </button>
          <a href="product.html?id=${product.id}" class="btn btn-outline btn-sm">View</a>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Add to cart
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  showToast(`${product.name} added to cart!`);
}

// Toast notification
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

// Filter buttons
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderProducts(btn.dataset.filter);
  });
});

// Category cards
document.querySelectorAll(".category-card").forEach(card => {
  card.addEventListener("click", () => {
    const cat = card.dataset.category;
    document.querySelectorAll(".filter-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.filter === cat);
    });
    renderProducts(cat);
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
  });
});

// Search
const searchBtn = document.getElementById("searchBtn");
const searchSection = document.getElementById("searchSection");
const searchInput = document.getElementById("searchInput");

searchBtn.addEventListener("click", () => {
  const isHidden = searchSection.style.display === "none";
  searchSection.style.display = isHidden ? "block" : "none";
  if (isHidden) searchInput.focus();
});

searchInput.addEventListener("input", (e) => {
  const activeFilter = document.querySelector(".filter-btn.active").dataset.filter;
  renderProducts(activeFilter, e.target.value);
});

// Init
renderProducts();
updateCartCount();