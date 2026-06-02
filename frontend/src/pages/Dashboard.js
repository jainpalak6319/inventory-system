import React, { useEffect, useState } from 'react';
import { getDashboard } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (!stats) return <div className="empty-state">Could not load dashboard. Is the backend running?</div>;

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">Dashboard</h2>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{stats.total_products}</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Total Customers</div>
          <div className="stat-value">{stats.total_customers}</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{stats.total_orders}</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-label">Low Stock Items</div>
          <div className="stat-value">{stats.low_stock_products.length}</div>
        </div>
      </div>

      {stats.low_stock_products.length > 0 && (
        <div className="card">
          <div className="section-header">
            <h3 className="section-title" style={{ fontSize: 16 }}>⚠️ Low Stock Alerts</h3>
          </div>
          <div className="low-stock-list">
            {stats.low_stock_products.map(p => (
              <div className="low-stock-item" key={p.id}>
                <span><strong>{p.name}</strong> <span style={{ color: 'var(--text2)', fontSize: 12 }}>({p.sku})</span></span>
                <span className="badge badge-yellow">{p.quantity} left</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {stats.low_stock_products.length === 0 && (
        <div className="card">
          <div style={{ textAlign: 'center', padding: '28px', color: 'var(--success)' }}>
            ✅ All products are well-stocked!
          </div>
        </div>
      )}
    </div>
  );
}
