import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, X } from 'lucide-react';
import { getCustomers, createCustomer, deleteCustomer } from '../services/api';

const empty = { full_name: '', email: '', phone: '' };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = () => getCustomers().then(r => setCustomers(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const validate = () => {
    const e = {};
    if (!form.full_name.trim()) e.full_name = 'Required';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.phone.trim()) e.phone = 'Required';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    try {
      await createCustomer(form);
      toast.success('Customer created');
      setModal(false);
      setForm(empty);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error creating customer');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete "${c.full_name}"?`)) return;
    try {
      await deleteCustomer(c.id);
      toast.success('Customer deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not delete customer');
    }
  };

  const field = (k, label, type = 'text', placeholder = '') => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        className="form-input"
        type={type}
        placeholder={placeholder}
        value={form[k]}
        onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
      />
      {errors[k] && <div className="form-error">{errors[k]}</div>}
    </div>
  );

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">Customers</h2>
        <button className="btn btn-primary" onClick={() => { setForm(empty); setErrors({}); setModal(true); }}>
          <Plus size={16} /> Add Customer
        </button>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : customers.length === 0 ? (
          <div className="empty-state">No customers yet.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {customers.map(c => (
                  <tr key={c.id}>
                    <td><strong>{c.full_name}</strong></td>
                    <td style={{ color: 'var(--text2)' }}>{c.email}</td>
                    <td style={{ color: 'var(--text2)' }}>{c.phone}</td>
                    <td style={{ fontSize: 12, color: 'var(--text2)' }}>{new Date(c.created_at).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c)}><Trash2 size={14} /></button>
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
          <div className="modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 className="modal-title" style={{ margin: 0 }}>Add Customer</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(false)}><X size={16} /></button>
            </div>
            {field('full_name', 'Full Name', 'text', 'Jane Doe')}
            {field('email', 'Email Address', 'email', 'jane@example.com')}
            {field('phone', 'Phone Number', 'tel', '+1 555 000 0000')}
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
