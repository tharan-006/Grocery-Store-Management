/**
 * CloudMart - Admin & Inventory Dashboard Controller
 */

let adminProducts = [];
let adminOrders = [];
let editingProductId = null;
let currentTab = 'inventory';

document.addEventListener('DOMContentLoaded', async () => {
  setupAdminListeners();
  await refreshAdminDashboard();
});

function setupAdminListeners() {
  // Navigation tabs if any
  const addProdBtn = document.getElementById('open-add-product-btn');
  if (addProdBtn) {
    addProdBtn.addEventListener('click', openAddProductModal);
  }

  // Product Form submit
  const productForm = document.getElementById('product-modal-form');
  if (productForm) {
    productForm.addEventListener('submit', handleProductFormSubmit);
  }

  // Image input preview
  const imgUrlInput = document.getElementById('prod-img-url');
  const imgPreview = document.getElementById('preview-image-el');
  if (imgUrlInput && imgPreview) {
    imgUrlInput.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (val) {
        imgPreview.src = val;
        imgPreview.style.display = 'block';
      } else {
        imgPreview.style.display = 'none';
      }
    });
  }

  // Admin search
  const adminSearch = document.getElementById('admin-search-input');
  if (adminSearch) {
    adminSearch.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      renderInventoryTable(q);
    });
  }

  // Category filter for table
  const adminCategory = document.getElementById('admin-category-filter');
  if (adminCategory) {
    adminCategory.addEventListener('change', () => {
      renderInventoryTable();
    });
  }

  // Reset database button
  const resetBtn = document.getElementById('reset-db-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('Reset Cloud Database back to default grocery catalog?')) {
        window.cloudDB.resetToDefault();
        showToast('Database reset to defaults successfully', 'info');
        refreshAdminDashboard();
      }
    });
  }
}

async function refreshAdminDashboard() {
  adminProducts = await window.cloudDB.getProducts();
  adminOrders = await window.cloudDB.getOrders();

  updateKpiCards();
  renderInventoryTable();
  renderOrdersTable();
  updateTelemetryStrip();
}

function updateKpiCards() {
  const metrics = window.cloudDB.getCloudMetrics();

  const totalRevEl = document.getElementById('kpi-revenue');
  const totalStockEl = document.getElementById('kpi-stock');
  const totalOrdersEl = document.getElementById('kpi-orders');
  const lowStockEl = document.getElementById('kpi-low-stock');

  if (totalRevEl) totalRevEl.textContent = `$${metrics.totalRevenue}`;
  if (totalStockEl) totalStockEl.textContent = `${metrics.totalInventoryUnits} pcs`;
  if (totalOrdersEl) totalOrdersEl.textContent = metrics.totalOrders;
  if (lowStockEl) lowStockEl.textContent = metrics.lowStockCount;
}

function updateTelemetryStrip() {
  const metrics = window.cloudDB.getCloudMetrics();
  const latencyEl = document.getElementById('telemetry-latency');
  const storageEl = document.getElementById('telemetry-storage');
  const uptimeEl = document.getElementById('telemetry-uptime');

  if (latencyEl) latencyEl.textContent = `${metrics.cloudDbLatencyMs} ms`;
  if (storageEl) storageEl.textContent = `${metrics.cloudS3StorageMb} MB in S3`;
  if (uptimeEl) uptimeEl.textContent = metrics.serverUptime;
}

function renderInventoryTable(searchQuery = '') {
  const tbody = document.getElementById('inventory-table-body');
  if (!tbody) return;

  const categoryFilter = document.getElementById('admin-category-filter')?.value || 'all';

  let filtered = adminProducts.filter(p => {
    const matchesCat = categoryFilter === 'all' || p.category.toLowerCase() === categoryFilter.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(searchQuery) || p.id.toLowerCase().includes(searchQuery);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: var(--text-muted);">No products found in inventory.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(p => {
    let stockBadge = '<span class="stock-pill good">In Stock</span>';
    if (p.stock <= 0) {
      stockBadge = '<span class="stock-pill out">Out of Stock</span>';
    } else if (p.stock <= 5) {
      stockBadge = `<span class="stock-pill low">Low Stock (${p.stock})</span>`;
    }

    return `
      <tr>
        <td>
          <div class="table-product-cell">
            <img src="${p.image}" alt="${p.name}" class="table-thumb" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'">
            <div>
              <div class="table-prod-name">${p.name}</div>
              <div class="table-prod-id">${p.id} • ${p.unit}</div>
            </div>
          </div>
        </td>
        <td><span style="font-weight: 600; color: #a7f3d0;">${p.category}</span></td>
        <td><strong>$${p.price.toFixed(2)}</strong></td>
        <td>${p.stock} units</td>
        <td>${stockBadge}</td>
        <td>
          <div class="action-btn-group">
            <button class="btn-icon" title="Edit Product" onclick="openEditProductModal('${p.id}')">✏️</button>
            <button class="btn-icon delete" title="Delete Product" onclick="deleteProductItem('${p.id}')">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderOrdersTable() {
  const tbody = document.getElementById('orders-table-body');
  if (!tbody) return;

  if (adminOrders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: var(--text-muted);">No orders in Cloud DB yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = adminOrders.map(order => {
    const statusColors = {
      Pending: '#fbbf24',
      Processing: '#38bdf8',
      Delivered: '#34d399'
    };

    return `
      <tr>
        <td style="font-family: monospace; font-weight: 700; color: #7dd3fc;">${order.orderId}</td>
        <td>
          <div style="font-weight: 600; color: white;">${order.customerName}</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${order.email}</div>
        </td>
        <td>${order.itemsCount} items</td>
        <td><strong>$${order.total.toFixed(2)}</strong></td>
        <td>
          <select class="filter-select" style="padding: 0.35rem 0.65rem; font-size: 0.8rem;" onchange="changeOrderStatus('${order.orderId}', this.value)">
            <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>⏳ Pending</option>
            <option value="Processing" ${order.status === 'Processing' ? 'selected' : ''}>⚙️ Processing</option>
            <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>✅ Delivered</option>
          </select>
        </td>
        <td style="font-size: 0.8rem; color: var(--text-muted);">${order.timestamp}</td>
      </tr>
    `;
  }).join('');
}

async function changeOrderStatus(orderId, newStatus) {
  await window.cloudDB.updateOrderStatus(orderId, newStatus);
  showToast(`Order ${orderId} updated to "${newStatus}"`, 'success');
  refreshAdminDashboard();
}

function openAddProductModal() {
  editingProductId = null;
  document.getElementById('modal-product-title').textContent = 'Add New Grocery Product';
  document.getElementById('product-modal-form').reset();
  document.getElementById('preview-image-el').style.display = 'none';
  openModal('product-modal');
}

function openEditProductModal(id) {
  editingProductId = id;
  const p = adminProducts.find(item => item.id === id);
  if (!p) return;

  document.getElementById('modal-product-title').textContent = `Edit Product (${p.id})`;
  document.getElementById('prod-name').value = p.name;
  document.getElementById('prod-category').value = p.category;
  document.getElementById('prod-price').value = p.price;
  document.getElementById('prod-unit').value = p.unit;
  document.getElementById('prod-stock').value = p.stock;
  document.getElementById('prod-badge').value = p.badge || 'Organic';
  document.getElementById('prod-img-url').value = p.image;

  const preview = document.getElementById('preview-image-el');
  if (preview) {
    preview.src = p.image;
    preview.style.display = 'block';
  }

  openModal('product-modal');
}

async function handleProductFormSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('prod-name').value.trim();
  const category = document.getElementById('prod-category').value;
  const price = parseFloat(document.getElementById('prod-price').value);
  const unit = document.getElementById('prod-unit').value.trim();
  const stock = parseInt(document.getElementById('prod-stock').value, 10);
  const badge = document.getElementById('prod-badge').value;
  let image = document.getElementById('prod-img-url').value.trim();

  if (!image) {
    image = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
  }

  const productData = {
    name,
    category,
    price,
    unit,
    stock,
    badge,
    image
  };

  if (editingProductId) {
    productData.id = editingProductId;
  }

  await window.cloudDB.saveProduct(productData);
  closeModal('product-modal');
  showToast(editingProductId ? `Updated product "${name}"` : `Added new product "${name}"`, 'success');
  await refreshAdminDashboard();
}

async function deleteProductItem(id) {
  if (confirm(`Are you sure you want to delete product ${id} from Cloud DB?`)) {
    await window.cloudDB.deleteProduct(id);
    showToast(`Product ${id} deleted`, 'info');
    await refreshAdminDashboard();
  }
}

// Global modal helpers
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('show');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('show');
}
