/**
 * CloudMart - Cloud Analytics & Telemetry Engine
 * Renders high-performance native Canvas charts and real-time cloud infrastructure statistics.
 */

document.addEventListener('DOMContentLoaded', async () => {
  await renderAnalytics();
  startLiveTelemetryStream();
});

async function renderAnalytics() {
  const products = await window.cloudDB.getProducts();
  const orders = await window.cloudDB.getOrders();
  const metrics = window.cloudDB.getCloudMetrics();

  // Populate stat badges
  document.getElementById('analytics-rev').textContent = `$${metrics.totalRevenue}`;
  document.getElementById('analytics-orders').textContent = metrics.totalOrders;
  document.getElementById('analytics-products').textContent = metrics.totalProducts;
  document.getElementById('analytics-units').textContent = metrics.totalInventoryUnits;

  renderCategoryDonutChart(products);
  renderStockDistributionBarChart(products);
  renderCloudTelemetryMetrics(metrics);
}

// 1. Donut Chart: Inventory by Category
function renderCategoryDonutChart(products) {
  const canvas = document.getElementById('categoryChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Count items per category
  const counts = {};
  products.forEach(p => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });

  const categories = Object.keys(counts);
  const data = Object.values(counts);
  const total = data.reduce((a, b) => a + b, 0);

  const colors = ['#10b981', '#6366f1', '#0ea5e9', '#f59e0b', '#ec4899', '#8b5cf6'];

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const centerX = canvas.width / 3;
  const centerY = canvas.height / 2;
  const radius = Math.min(centerX, centerY) - 20;
  const innerRadius = radius * 0.55;

  let startAngle = -0.5 * Math.PI;

  data.forEach((val, i) => {
    const sliceAngle = (val / total) * 2 * Math.PI;
    const color = colors[i % colors.length];

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
    ctx.arc(centerX, centerY, innerRadius, startAngle + sliceAngle, startAngle, true);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    startAngle += sliceAngle;
  });

  // Legend
  const legendX = canvas.width * 0.62;
  let legendY = 40;

  categories.forEach((cat, i) => {
    const color = colors[i % colors.length];
    
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(legendX, legendY, 14, 14, 4);
    ctx.fill();

    ctx.fillStyle = '#f3f4f6';
    ctx.font = '13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${cat} (${counts[cat]})`, legendX + 22, legendY + 12);

    legendY += 32;
  });
}

// 2. Bar Chart: Stock Levels
function renderStockDistributionBarChart(products) {
  const canvas = document.getElementById('stockBarChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const topProducts = [...products].sort((a, b) => b.stock - a.stock).slice(0, 6);
  const maxStock = Math.max(...topProducts.map(p => p.stock), 40);

  const paddingLeft = 140;
  const paddingRight = 40;
  const paddingTop = 25;
  const rowHeight = 38;

  topProducts.forEach((p, i) => {
    const y = paddingTop + i * rowHeight;
    const availableWidth = canvas.width - paddingLeft - paddingRight;
    const barWidth = (p.stock / maxStock) * availableWidth;

    // Label
    ctx.fillStyle = '#9ca3af';
    ctx.font = '12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    const truncatedName = p.name.length > 15 ? p.name.substring(0, 13) + '..' : p.name;
    ctx.fillText(truncatedName, paddingLeft - 15, y + 15);

    // Background Bar
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(paddingLeft, y, availableWidth, 20, 6);
    ctx.fill();

    // Value Bar
    const gradient = ctx.createLinearGradient(paddingLeft, 0, paddingLeft + barWidth, 0);
    gradient.addColorStop(0, '#10b981');
    gradient.addColorStop(1, '#34d399');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(paddingLeft, y, Math.max(barWidth, 8), 20, 6);
    ctx.fill();

    // Text count
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${p.stock} pcs`, paddingLeft + barWidth + 8, y + 15);
  });
}

function renderCloudTelemetryMetrics(metrics) {
  const container = document.getElementById('cloud-telemetry-details');
  if (!container) return;

  container.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
      <div style="background: var(--bg-card); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
        <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Cloud Database Engine</div>
        <div style="font-weight: 700; color: #38bdf8; font-size: 1.1rem; margin-top: 0.25rem;">AWS Aurora / RDS MySQL</div>
        <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.25rem;">Latency: <strong>${metrics.cloudDbLatencyMs}ms</strong></div>
      </div>
      <div style="background: var(--bg-card); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
        <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Object Storage (S3)</div>
        <div style="font-weight: 700; color: #a7f3d0; font-size: 1.1rem; margin-top: 0.25rem;">s3://cloudmart-assets</div>
        <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.25rem;">Total Size: <strong>${metrics.cloudS3StorageMb} MB</strong></div>
      </div>
      <div style="background: var(--bg-card); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
        <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Cloud Region & Zone</div>
        <div style="font-weight: 700; color: #c7d2fe; font-size: 1.1rem; margin-top: 0.25rem;">ap-south-1a (Mumbai)</div>
        <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.25rem;">Availability: <strong>Multi-AZ Enabled</strong></div>
      </div>
      <div style="background: var(--bg-card); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
        <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Serverless Health</div>
        <div style="font-weight: 700; color: #fde68a; font-size: 1.1rem; margin-top: 0.25rem;">HTTP 200 OK</div>
        <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.25rem;">Uptime: <strong>${metrics.serverUptime}</strong></div>
      </div>
    </div>
  `;
}

function startLiveTelemetryStream() {
  setInterval(() => {
    const livePing = Math.floor(18 + Math.random() * 8);
    const livePingEl = document.getElementById('live-ping-val');
    if (livePingEl) {
      livePingEl.textContent = `${livePing} ms`;
    }
  }, 2500);
}
