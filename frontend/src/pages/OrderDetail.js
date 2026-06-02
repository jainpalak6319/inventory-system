import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getOrder } from '../services/api';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrder(id).then(r => setOrder(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading">Loading order...</div>;
  if (!order) return <div className="empty-state">Order not found.</div>;

  const statusBadge = (s) => {
    const map = { pending: 'badge-yellow', confirmed: 'badge-green', cancelled: 'badge-red' };
    return <span className={`badge ${map[s] || 'badge-blue'}`}>{s}</span>;
  };

  return (
    <div>
      <div className="section-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/orders')}><ArrowLeft size={16} /></button>
          <h2 className="section-title">Order #{order.id}</h2>
          {statusBadge(order.status)}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px,1fr))', gap: 16, marginBottom: 20 }}>
        <div className="card">
          <div className="stat-label" style={{ marginBottom: 8 }}>Customer</div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{order.customer?.full_name}</div>
          <div style={{ color: 'var(--text2)', fontSize: 13 }}>{order.customer?.email}</div>
          <div style={{ color: 'var(--text2)', fontSize: 13 }}>{order.customer?.phone}</div>
        </div>
        <div className="card">
          <div className="stat-label" style={{ marginBottom: 8 }}>Order Info</div>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Space Mono, monospace', color: 'var(--success)' }}>
            ${Number(order.total_amount).toFixed(2)}
          </div>
          <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 4 }}>
            Placed {new Date(order.created_at).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Order Items</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Product</th><th>SKU</th><th>Unit Price</th><th>Qty</th><th>Subtotal</th></tr>
            </thead>
            <tbody>
              {order.items.map(item => (
                <tr key={item.id}>
                  <td><strong>{item.product?.name || `Product #${item.product_id}`}</strong></td>
                  <td><span className="badge badge-blue">{item.product?.sku || '—'}</span></td>
                  <td>${Number(item.unit_price).toFixed(2)}</td>
                  <td>{item.quantity}</td>
                  <td><strong>${(item.unit_price * item.quantity).toFixed(2)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ textAlign: 'right', marginTop: 16, fontSize: 18, fontWeight: 700 }}>
          Total: <span style={{ color: 'var(--success)' }}>${Number(order.total_amount).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
