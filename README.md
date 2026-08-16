# 🛒 CloudMart - Cloud-Enabled Grocery Store Management System

A production-grade, responsive Grocery Store Management System designed for the **Cloud Computing** engineering mini-project.

---

## 🌟 Key Highlights & Modules
- **🛍️ Customer Storefront (`index.html`):**
  - Category filtering (Produce, Dairy, Bakery, Beverages, Snacks)
  - Real-time instant search & price sort
  - Slide-over dynamic shopping cart
  - Coupon code engine (`CLOUD10` for 10% off)
  - Simulated Cloud Order Dispatch with unique tracking ID
- **📊 Admin & Inventory Hub (`admin.html`):**
  - Live KPI metric cards (Revenue, Stock Units, Active Orders, Low Stock Alerts)
  - Full CRUD operations (Add, Edit, Delete grocery products)
  - Live Image URL preview & simulated AWS S3 bucket path generation
  - Order fulfillment management (Pending $\to$ Processing $\to$ Delivered)
  - One-click "Reset DB" button for easy demonstration
- **📈 Cloud Telemetry & Analytics (`analytics.html`):**
  - Interactive HTML5 Canvas Donut Chart (Category inventory distribution)
  - Interactive HTML5 Canvas Bar Chart (Top-stocked items)
  - Real-time Cloud Health Monitoring (AWS RDS latency, S3 storage consumption, Uptime)
- **☕ Java Cloud Server (`backend/GroceryServer.java`):**
  - Standalone multi-threaded Java HTTP Server
  - REST endpoints: `/api/health`, `/api/products`, `/api/orders`
  - Zero external dependencies!
- **🐳 Cloud Deployment Configurations:**
  - `Dockerfile` (Multi-stage lightweight Alpine image)
  - `docker-compose.yml` (Orchestration)
- **📚 Academic Submission:**
  - `PROJECT_REPORT.md` (Complete mini-project report & synopsis)
  - `VIVA_QUESTIONS.md` (Top 20 Cloud Computing Viva Q&A)

---

## 🚀 How to Run the Project

### Option 1: Direct Browser Launch (Instant - No setup required)
Simply double-click or open any of the following files in your web browser:
1. Double-click **`index.html`** to open the Customer Storefront.
2. Double-click **`admin.html`** to manage Inventory & Orders.
3. Double-click **`analytics.html`** to view live Cloud Analytics.

---

### Option 2: Run with Standalone Java Backend Server
If you want to demonstrate running a genuine Java backend to your professor:

1. Open PowerShell / Command Prompt in this folder:
   ```bash
   javac backend/GroceryServer.java
   java backend.GroceryServer
   ```
2. Open your browser and navigate to:
   - **Storefront:** [http://localhost:8080](http://localhost:8080)
   - **Admin Dashboard:** [http://localhost:8080/admin.html](http://localhost:8080/admin.html)
   - **Cloud Analytics:** [http://localhost:8080/analytics.html](http://localhost:8080/analytics.html)
   - **Cloud Health REST API:** [http://localhost:8080/api/health](http://localhost:8080/api/health)

---

### Option 3: Run with Docker (Cloud Container)
```bash
docker-compose up --build
```
Open [http://localhost:8080](http://localhost:8080)

---

## 📁 Project Directory Structure
```
cloud project2/
├── index.html                 # Customer Storefront
├── admin.html                 # Admin & Inventory Management
├── analytics.html             # Cloud Telemetry & Charts
├── css/
│   ├── style.css              # Global Design System & Variables
│   ├── store.css              # Storefront & Cart styling
│   └── dashboard.css          # Admin & Analytics styling
├── js/
│   ├── cloud-service.js       # Cloud DB, S3 Storage & Latency simulation
│   ├── store.js               # Storefront controller & Cart logic
│   ├── admin.js               # Inventory CRUD & Order stream
│   └── analytics.js           # Interactive Canvas Charts
├── backend/
│   └── GroceryServer.java     # Standalone Java HTTP REST Server
├── Dockerfile                 # Docker container image spec
├── docker-compose.yml         # Container orchestration
├── PROJECT_REPORT.md          # Full Academic Project Report
├── VIVA_QUESTIONS.md          # Top 20 Cloud Computing Viva Q&A
└── README.md                  # Quick start guide
```
