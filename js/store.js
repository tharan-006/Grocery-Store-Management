/**
 * CloudMart - Customer Storefront Controller
 */

let currentCategory = 'all';
let searchQuery = '';
let currentSort = 'featured';
let cart = [];

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  loadCartFromStorage();
  updateCartBadge();
  setupEventListeners();
  await loadAndRenderProducts();
  updateStoreCloudTelemetry();
});

// Load cart
function loadCartFromStorage() {
  const saved = localStorage.getItem('cloudmart_cart');
  cart = saved ? JSON.parse(saved) : [];
}

function saveCartToStorage() {
  localStorage.setItem('cloudmart_cart', JSON.stringify(cart));
  updateCartBadge();
}

function setupEventListeners() {
  // Category chips
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategory = chip.dataset.category || 'all';
      filterAndRenderProducts();
    });
  });

  // Search input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      filterAndRenderProducts();
    });
  }

  // Sort dropdown
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      filterAndRenderProducts();
    });
  }

  // Cart Drawer open/close
  const cartBtn = document.getElementById('cart-toggle-btn');
  const cartCloseBtn = document.getElementById('cart-close-btn');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartDrawer = document.getElementById('cart-drawer');

  if (cartBtn) cartBtn.addEventListener('click', openCartDrawer);
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCartDrawer);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCartDrawer);

  // Checkout modal
  const checkoutBtn = document.getElementById('checkout-btn');
  const checkoutModal = document.getElementById('checkout-modal');
  const checkoutCloseBtn = document.getElementById('checkout-close-btn');
  const checkoutForm = document.getElementById('checkout-form');

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        showToast('Your cart is empty! Add some groceries first.', 'error');
        return;
      }
      closeCartDrawer();
      openModal('checkout-modal');
      renderCheckoutSummary();
    });
  }

  if (checkoutCloseBtn) {
    checkoutCloseBtn.addEventListener('click', () => closeModal('checkout-modal'));
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', handleCheckoutSubmit);
  }

  // Promo code apply
  const applyPromoBtn = document.getElementById('apply-promo-btn');
  if (applyPromoBtn) {
    applyPromoBtn.addEventListener('click', applyPromoCode);
  }
}

// Open/Close Cart
function openCartDrawer() {
  document.getElementById('cart-overlay').classList.add('show');
  document.getElementById('cart-drawer').classList.add('show');
  renderCartItems();
}

function closeCartDrawer() {
  document.getElementById('cart-overlay').classList.remove('show');
  document.getElementById('cart-drawer').classList.remove('show');
}

// Modal Helpers
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('show');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('show');
}

// Load and render products
let allProductsCache = [];

async function loadAndRenderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">🔄 Syncing catalog with Cloud DB...</div>';
  
  allProductsCache = await window.cloudDB.getProducts();
  filterAndRenderProducts();
}

function filterAndRenderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  let filtered = allProductsCache.filter(p => {
    const matchesCategory = currentCategory === 'all' || p.category.toLowerCase() === currentCategory.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(searchQuery) || p.category.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  // Sorting
  if (currentSort === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (currentSort === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (currentSort === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        <div class="empty-icon">🔍</div>
        <h3>No groceries found</h3>
        <p>Try searching for something else or changing your category filter.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(product => {
    const badgeClass = getBadgeClass(product.badge || 'Organic');
    const isOutOfStock = product.stock <= 0;
    const isLowStock = product.stock > 0 && product.stock <= 5;
    
    let stockLabel = `<span class="stock-status stock-in">In Stock (${product.stock})</span>`;
    if (isOutOfStock) {
      stockLabel = `<span class="stock-status stock-out">Out of Stock</span>`;
    } else if (isLowStock) {
      stockLabel = `<span class="stock-status stock-low">Only ${product.stock} left!</span>`;
    }

    return `
      <div class="product-card">
        <div class="product-img-wrapper">
          <img src="${product.image}" alt="${product.name}" class="product-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'">
          ${product.badge ? `<span class="product-badge ${badgeClass}">${product.badge}</span>` : ''}
          <span class="product-cloud-id">${product.id}</span>
        </div>
        <div class="product-info">
          <span class="product-category">${product.category}</span>
          <h3 class="product-title">${product.name}</h3>
          <span class="product-unit">${product.unit}</span>
          <div class="product-footer">
            <div class="product-price">
              <span class="current-price">$${product.price.toFixed(2)}</span>
              ${stockLabel}
            </div>
            <button class="btn btn-primary btn-add-cart" 
              onclick="addToCart('${product.id}')"
              ${isOutOfStock ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}>
              ${isOutOfStock ? 'Sold Out' : '🛒 Add'}
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function getBadgeClass(badge) {
  const b = badge.toLowerCase();
  if (b.includes('organic')) return 'badge-organic';
  if (b.includes('sale')) return 'badge-sale';
  if (b.includes('popular')) return 'badge-popular';
  return 'badge-lowstock';
}

// Cart Operations
function addToCart(productId) {
  const product = allProductsCache.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    if (existing.quantity >= product.stock) {
      showToast(`Cannot add more. Only ${product.stock} in cloud inventory!`, 'error');
      return;
    }
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      unit: product.unit,
      quantity: 1,
      maxStock: product.stock
    });
  }

  saveCartToStorage();
  showToast(`Added "${product.name}" to cart!`, 'success');
}

function updateCartBadge() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById('cart-count-badge');
  if (badge) {
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? 'inline-block' : 'none';
  }
}

function renderCartItems() {
  const list = document.getElementById('cart-items-container');
  if (!list) return;

  if (cart.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🛒</div>
        <h3>Your Cart is Empty</h3>
        <p>Explore our fresh grocery collection and add items to your cart.</p>
      </div>
    `;
    updateCartTotals(0);
    return;
  }

  list.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" class="cart-item-img">
      <div class="cart-item-details">
        <div class="cart-item-title">${item.name}</div>
        <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
      </div>
      <div class="cart-qty-controls">
        <button class="btn-qty" onclick="changeQuantity('${item.id}', -1)">-</button>
        <span style="font-weight: 700; min-width: 20px; text-align: center;">${item.quantity}</span>
        <button class="btn-qty" onclick="changeQuantity('${item.id}', 1)">+</button>
      </div>
    </div>
  `).join('');

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  updateCartTotals(subtotal);
}

function changeQuantity(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  const product = allProductsCache.find(p => p.id === productId);
  const maxStock = product ? product.stock : 99;

  item.quantity += delta;

  if (item.quantity > maxStock) {
    item.quantity = maxStock;
    showToast(`Maximum available stock reached (${maxStock})`, 'error');
  } else if (item.quantity <= 0) {
    cart = cart.filter(i => i.id !== productId);
    showToast(`Removed "${item.name}" from cart`, 'info');
  }

  saveCartToStorage();
  renderCartItems();
}

let discountPercent = 0;

function applyPromoCode() {
  const input = document.getElementById('promo-input');
  if (!input) return;
  const code = input.value.trim().toUpperCase();

  if (code === 'CLOUD10' || code === 'GROCERY10') {
    discountPercent = 10;
    showToast('🎉 Promo code applied! 10% Cloud Discount added.', 'success');
  } else if (code === 'FREESHIP') {
    discountPercent = 5;
    showToast('🎉 Promo code applied! 5% Discount added.', 'success');
  } else {
    showToast('Invalid promo code. Try "CLOUD10"', 'error');
    discountPercent = 0;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  updateCartTotals(subtotal);
}

function updateCartTotals(subtotal) {
  const discount = (subtotal * discountPercent) / 100;
  const tax = (subtotal - discount) * 0.05; // 5% cloud tax
  const total = subtotal > 0 ? (subtotal - discount + tax) : 0;

  const subtotalEl = document.getElementById('cart-subtotal');
  const discountEl = document.getElementById('cart-discount');
  const taxEl = document.getElementById('cart-tax');
  const totalEl = document.getElementById('cart-total');

  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (discountEl) discountEl.textContent = `-$${discount.toFixed(2)}`;
  if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

function renderCheckoutSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = (subtotal * discountPercent) / 100;
  const tax = (subtotal - discount) * 0.05;
  const total = subtotal - discount + tax;

  const summaryEl = document.getElementById('checkout-order-summary');
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div style="background: var(--bg-card); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; border: 1px solid var(--border-color);">
        <div style="font-weight: 700; margin-bottom: 0.5rem; color: #a7f3d0;">📦 Order Overview (${cart.reduce((s, i) => s + i.quantity, 0)} items)</div>
        <div style="max-height: 120px; overflow-y: auto; font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 0.75rem;">
          ${cart.map(i => `<div>• ${i.name} x ${i.quantity} ($${(i.price * i.quantity).toFixed(2)})</div>`).join('')}
        </div>
        <div style="display: flex; justify-content: space-between; font-weight: 800; font-size: 1.1rem; border-top: 1px dashed var(--border-color); padding-top: 0.5rem;">
          <span>Total Amount:</span>
          <span style="color: var(--primary);">$${total.toFixed(2)}</span>
        </div>
      </div>
    `;
  }
}

async function handleCheckoutSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('cust-name').value.trim();
  const email = document.getElementById('cust-email').value.trim();
  const address = document.getElementById('cust-address').value.trim();

  if (!name || !email) {
    showToast('Please fill out all required fields', 'error');
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = (subtotal * discountPercent) / 100;
  const tax = (subtotal - discount) * 0.05;
  const total = subtotal - discount + tax;

  const submitBtn = document.getElementById('place-order-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⚡ Syncing with Cloud Cluster...';
  }

  try {
    const createdOrder = await window.cloudDB.createOrder({
      name,
      email,
      address,
      items: cart,
      total: parseFloat(total.toFixed(2))
    });

    closeModal('checkout-modal');
    cart = [];
    saveCartToStorage();
    updateCartTotals(0);

    // Refresh products stock in memory
    await loadAndRenderProducts();
    updateStoreCloudTelemetry();

    // Show Success Modal
    showOrderSuccessModal(createdOrder);
  } catch (err) {
    showToast('Order failed to sync with Cloud DB', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '🚀 Confirm & Dispatch Order';
    }
  }
}

function showOrderSuccessModal(order) {
  const successModal = document.getElementById('success-modal');
  const detailsEl = document.getElementById('order-success-details');
  if (detailsEl) {
    detailsEl.innerHTML = `
      <div style="text-align: center; margin-bottom: 1.5rem;">
        <div style="font-size: 3.5rem; margin-bottom: 0.5rem;">🎉</div>
        <h2>Order Dispatched!</h2>
        <p style="color: var(--text-secondary);">Your grocery order is synced with our cloud warehouse.</p>
      </div>
      <div style="background: var(--bg-card); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); font-size: 0.9rem;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: var(--text-muted);">Cloud Order ID:</span>
          <span style="font-family: monospace; font-weight: 700; color: #38bdf8;">${order.orderId}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: var(--text-muted);">Customer:</span>
          <span style="font-weight: 600;">${order.customerName}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: var(--text-muted);">Cloud Region:</span>
          <span style="font-weight: 600; color: #a7f3d0;">${order.cloudRegion}</span>
        </div>
        <div style="display: flex; justify-content: space-between; border-top: 1px solid var(--border-color); padding-top: 0.5rem; margin-top: 0.5rem;">
          <span style="font-weight: 700;">Total Charged:</span>
          <span style="font-weight: 800; color: var(--primary); font-size: 1.1rem;">$${order.total.toFixed(2)}</span>
        </div>
      </div>
    `;
  }
  openModal('success-modal');
}

function updateStoreCloudTelemetry() {
  const metrics = window.cloudDB.getCloudMetrics();
  const heroLatency = document.getElementById('hero-latency');
  const heroStock = document.getElementById('hero-stock-count');
  if (heroLatency) heroLatency.textContent = `${metrics.cloudDbLatencyMs}ms (AWS ap-south-1)`;
  if (heroStock) heroStock.textContent = `${metrics.totalInventoryUnits} Units Live`;
}
