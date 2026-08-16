/**
 * CloudMart - Cloud Service Layer
 * Simulates Cloud Database (RDS / MongoDB Atlas), Cloud Object Storage (AWS S3),
 * and Cloud Telemetry / Metrics for the Cloud Computing Mini-Project.
 */

const CLOUD_STORAGE_KEY_PRODUCTS = 'cloudmart_products';
const CLOUD_STORAGE_KEY_ORDERS = 'cloudmart_orders';
const CLOUD_STORAGE_KEY_METRICS = 'cloudmart_metrics';

// Default initial grocery catalog with realistic cloud-hosted data
const INITIAL_PRODUCTS = [
  {
    id: 'PRD-101',
    name: 'Fresh Organic Avocados',
    category: 'Produce',
    price: 3.49,
    unit: 'Pack of 3',
    stock: 24,
    badge: 'Organic',
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=600&q=80',
    cloudStorageBucket: 's3://cloudmart-assets/produce/avocados.webp'
  },
  {
    id: 'PRD-102',
    name: 'Organic Whole Milk',
    category: 'Dairy',
    price: 4.29,
    unit: '1 Gallon',
    stock: 15,
    badge: 'Popular',
    image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',
    cloudStorageBucket: 's3://cloudmart-assets/dairy/milk.webp'
  },
  {
    id: 'PRD-103',
    name: 'Artisan Sourdough Bread',
    category: 'Bakery',
    price: 5.99,
    unit: '1 Loaf (500g)',
    stock: 8,
    badge: 'Sale',
    image: 'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?auto=format&fit=crop&w=600&q=80',
    cloudStorageBucket: 's3://cloudmart-assets/bakery/sourdough.webp'
  },
  {
    id: 'PRD-104',
    name: 'Cold Pressed Orange Juice',
    category: 'Beverages',
    price: 4.99,
    unit: '1 Liter',
    stock: 18,
    badge: 'Organic',
    image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=600&q=80',
    cloudStorageBucket: 's3://cloudmart-assets/beverages/orange_juice.webp'
  },
  {
    id: 'PRD-105',
    name: 'Farm Fresh Brown Eggs',
    category: 'Dairy',
    price: 3.89,
    unit: '12 Large Eggs',
    stock: 4,
    badge: 'Low Stock',
    image: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=600&q=80',
    cloudStorageBucket: 's3://cloudmart-assets/dairy/brown_eggs.webp'
  },
  {
    id: 'PRD-106',
    name: 'Crisp Honeycrisp Apples',
    category: 'Produce',
    price: 2.99,
    unit: '1 lb (approx 3 pcs)',
    stock: 32,
    badge: 'Organic',
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
    cloudStorageBucket: 's3://cloudmart-assets/produce/apples.webp'
  },
  {
    id: 'PRD-107',
    name: 'Roasted Almond Crunch Granola',
    category: 'Snacks',
    price: 6.49,
    unit: '350g Box',
    stock: 14,
    badge: 'Popular',
    image: 'https://images.unsplash.com/photo-1517093708020-f59b66236b28?auto=format&fit=crop&w=600&q=80',
    cloudStorageBucket: 's3://cloudmart-assets/snacks/granola.webp'
  },
  {
    id: 'PRD-108',
    name: 'Sparkling Mineral Water',
    category: 'Beverages',
    price: 2.49,
    unit: '750ml Glass Bottle',
    stock: 40,
    badge: 'Sale',
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80',
    cloudStorageBucket: 's3://cloudmart-assets/beverages/water.webp'
  }
];

// Initial realistic simulated orders
const INITIAL_ORDERS = [
  {
    orderId: 'ORD-9821',
    customerName: 'Aarav Sharma',
    email: 'aarav@cloudmart.com',
    itemsCount: 4,
    total: 18.26,
    status: 'Delivered',
    timestamp: '2026-08-15 14:20:10',
    cloudRegion: 'us-east-1 (AWS N. Virginia)'
  },
  {
    orderId: 'ORD-9822',
    customerName: 'Priya Patel',
    email: 'priya@cloudmart.com',
    itemsCount: 2,
    total: 9.48,
    status: 'Processing',
    timestamp: '2026-08-16 08:45:00',
    cloudRegion: 'ap-south-1 (AWS Mumbai)'
  },
  {
    orderId: 'ORD-9823',
    customerName: 'Vikram Mehta',
    email: 'vikram@cloudmart.com',
    itemsCount: 6,
    total: 29.85,
    status: 'Pending',
    timestamp: '2026-08-16 09:30:12',
    cloudRegion: 'ap-south-1 (AWS Mumbai)'
  }
];

class CloudService {
  constructor() {
    this.initDatabase();
  }

  initDatabase() {
    if (!localStorage.getItem(CLOUD_STORAGE_KEY_PRODUCTS)) {
      localStorage.setItem(CLOUD_STORAGE_KEY_PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    }
    if (!localStorage.getItem(CLOUD_STORAGE_KEY_ORDERS)) {
      localStorage.setItem(CLOUD_STORAGE_KEY_ORDERS, JSON.stringify(INITIAL_ORDERS));
    }
  }

  // Retrieve all products from Cloud DB
  async getProducts() {
    await this.simulateCloudLatency();
    const data = localStorage.getItem(CLOUD_STORAGE_KEY_PRODUCTS);
    return data ? JSON.parse(data) : [];
  }

  // Save or update product
  async saveProduct(product) {
    await this.simulateCloudLatency();
    const products = await this.getProducts();
    const existingIndex = products.findIndex(p => p.id === product.id);

    if (existingIndex >= 0) {
      products[existingIndex] = { ...products[existingIndex], ...product };
    } else {
      if (!product.id) {
        product.id = 'PRD-' + Math.floor(100 + Math.random() * 900);
      }
      if (!product.cloudStorageBucket) {
        product.cloudStorageBucket = `s3://cloudmart-assets/${product.category.toLowerCase()}/${product.name.toLowerCase().replace(/\\s+/g, '_')}.webp`;
      }
      products.unshift(product);
    }

    localStorage.setItem(CLOUD_STORAGE_KEY_PRODUCTS, JSON.stringify(products));
    return product;
  }

  // Delete product
  async deleteProduct(productId) {
    await this.simulateCloudLatency();
    let products = await this.getProducts();
    products = products.filter(p => p.id !== productId);
    localStorage.setItem(CLOUD_STORAGE_KEY_PRODUCTS, JSON.stringify(products));
    return true;
  }

  // Save new order to Cloud DB
  async createOrder(orderData) {
    await this.simulateCloudLatency();
    const orders = await this.getOrders();
    const newOrder = {
      orderId: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
      customerName: orderData.name,
      email: orderData.email,
      itemsCount: orderData.items.reduce((acc, item) => acc + item.quantity, 0),
      total: orderData.total,
      items: orderData.items,
      status: 'Processing',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      cloudRegion: 'ap-south-1 (AWS Mumbai)'
    };

    orders.unshift(newOrder);
    localStorage.setItem(CLOUD_STORAGE_KEY_ORDERS, JSON.stringify(orders));

    // Deduct stock in Cloud DB
    const products = await this.getProducts();
    for (const item of orderData.items) {
      const prod = products.find(p => p.id === item.id);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
      }
    }
    localStorage.setItem(CLOUD_STORAGE_KEY_PRODUCTS, JSON.stringify(products));

    return newOrder;
  }

  // Get orders
  async getOrders() {
    await this.simulateCloudLatency();
    const data = localStorage.getItem(CLOUD_STORAGE_KEY_ORDERS);
    return data ? JSON.parse(data) : [];
  }

  // Update order status
  async updateOrderStatus(orderId, newStatus) {
    await this.simulateCloudLatency();
    const orders = await this.getOrders();
    const order = orders.find(o => o.orderId === orderId);
    if (order) {
      order.status = newStatus;
      localStorage.setItem(CLOUD_STORAGE_KEY_ORDERS, JSON.stringify(orders));
    }
    return order;
  }

  // Get simulated Cloud Infrastructure metrics
  getCloudMetrics() {
    const products = JSON.parse(localStorage.getItem(CLOUD_STORAGE_KEY_PRODUCTS) || '[]');
    const orders = JSON.parse(localStorage.getItem(CLOUD_STORAGE_KEY_ORDERS) || '[]');
    const totalRevenue = orders.reduce((sum, ord) => sum + (ord.total || 0), 0);
    const lowStockCount = products.filter(p => p.stock <= 5).length;
    const totalItemsStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);

    return {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalRevenue: totalRevenue.toFixed(2),
      lowStockCount: lowStockCount,
      totalInventoryUnits: totalItemsStock,
      cloudDbLatencyMs: Math.floor(18 + Math.random() * 12),
      cloudS3StorageMb: (products.length * 1.45 + 12.8).toFixed(1),
      serverUptime: '99.98%',
      cloudRegion: 'ap-south-1 (Mumbai)'
    };
  }

  // Reset database back to default state
  resetToDefault() {
    localStorage.setItem(CLOUD_STORAGE_KEY_PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    localStorage.setItem(CLOUD_STORAGE_KEY_ORDERS, JSON.stringify(INITIAL_ORDERS));
  }

  // Simulates cloud network roundtrip latency (30-80ms)
  simulateCloudLatency() {
    return new Promise(resolve => setTimeout(resolve, 60));
  }
}

// Global singleton instance
window.cloudDB = new CloudService();

// Toast helper utility
function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const iconMap = {
    success: '✅',
    error: '❌',
    info: '☁️'
  };

  toast.innerHTML = `
    <span>${iconMap[type] || '🔔'}</span>
    <div>${message}</div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
