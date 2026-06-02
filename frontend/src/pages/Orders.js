import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Eye, Trash2, X, PlusCircle, MinusCircle } from 'lucide-react';
import { getOrders, createOrder, deleteOrder, getCustomers, getProducts } from '../services/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ customer_id: '', items: [{ product_id: '', quantity: 1 }] });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const load = () =>
    Promise.all([
      getOrders().then(r => setOrders(r.data)),
      getCustomers().then(r => setCustomers(r.data)),
      getProducts().then(r => setProducts(r.data)),
    ]).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const openModal = () => {
    setForm({ customer_id: '', items: [{ product_id: '', quantity: 1 }] });
    setErrors({});
    setModal(true);
  };

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, { product_id: '', quantity: 1 }] }));
  const removeItem = (i) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));
  const updateItem = (i, k, v) => setForm(f => ({
    ...f,
    items: f.items.map((it, idx) => idx === i ? { ...it, [k]: v } : it)
  }));

  const validate = () => {
    const e = {};
    if (!form.customer_id) e.customer_id = 'Select a customer';
    form.items.forEach((it, i) => {
      if (!it.product_id) e[`item_${i}_product`] = 'Select a product';
      if (!it.quantity || it.quantity < 1) e[`item_${i}_qty`] = 'Min 1';
    });
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    try {
      await createOrder({
        customer_id: Number(form.customer_id),
        items: form.items.map(it => ({ product_id: Number(it.product_id), quantity: Number(it.quantity) }))
      });
      toast.success('Order created');
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error creating order');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (o) => {
    if (!window.confirm(`Cancel order #${o.id}?`)) return;
    try {
      await deleteOrder(o.id);
      toast.success('Order cancelled and stock restored');
      load();
    } catch (err) {
      toast.error('Could not cancel order');
    }
  };

  const statusBadge = (s) => {
    const map = { pending: 'badge-yellow', confirmed: 'badge-green', cancelled: 'badge-red' };
    return <span className={`badge ${map[s] || 'badge-blue'}`}>{s}</span>;
  };

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">Orders</h2>
        <button className="btn btn-primary" onClick={openModal}><Plus size={16} /> New Order</button>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : orders.length === 0 ? (
          <div className="empty-state">No orders yet.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>#</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td style={{ fontFamily: 'Space Mono, monospace', fontSize: 13 }}>#{o.id}</td>
                    <td>{o.customer?.full_name || `Customer #${o.customer_id}`}</td>
                    <td><strong>${Number(o.total_amount).toFixed(2)}</strong></td>
                    <td>{statusBadge(o.status)}</td>
                    <td style={{ fontSize: 12, color: 'var(--text2)' }}>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/orders/${o.id}`)}><Eye size={14} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal" style={{ maxWidth: 560 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 className="modal-title" style={{ margin: 0 }}>New Order</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(false)}><X size={16} /></button>
            </div>

            <div className="form-group">
              <label className="form-label">Customer</label>
              <select className="form-input" value={form.customer_id} onChange={e => setForm(f => ({ ...f, customer_id: e.target.value }))}>
                <option value="">— Select customer —</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>)}
              </select>
              {errors.customer_id && <div className="form-error">{errors.customer_id}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Items</label>
              <div className="order-items-editor">
                {form.items.map((item, i) => (
                  <div className="order-item-row" key={i}>
                    <div>
                      <select className="form-input" value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)} style={{ marginBottom: errors[`item_${i}_product`] ? 2 : 0 }}>
                        <option value="">— Product —</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name} (${p.price}, {p.quantity} in stock)</option>)}
                      </select>
                      {errors[`item_${i}_product`] && <div className="form-error">{errors[`item_${i}_product`]}</div>}
                    </div>
                    <div>
                      <input className="form-input" type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} />
                      {errors[`item_${i}_qty`] && <div className="form-error">{errors[`item_${i}_qty`]}</div>}
                    </div>
                    <button style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }} onClick={() => removeItem(i)} disabled={form.items.length === 1}>
                      <MinusCircle size={18} />
                    </button>
                  </div>
                ))}
                <button className="add-item-btn" onClick={addItem}>
                  <PlusCircle size={14} style={{ display: 'inline', marginRight: 4 }} /> Add Item
                </button>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? 'Creating...' : 'Create Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
