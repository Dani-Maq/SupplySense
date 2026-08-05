import { useState, useEffect } from 'react';
import { api } from '../api/api';
import OrderBadge from '../components/OrderBadge';

const STATUSES = ['PENDING','APPROVED','DELIVERED','CANCELLED'];

export default function Orders({ toast }) {
  const [orders, setOrders]       = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [filter, setFilter]       = useState('ALL');
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const [form, setForm]           = useState({});
  const [newStatus, setNewStatus] = useState('');
  const [saving, setSaving]       = useState(false);

  const load = async () => {
    try {
      const [o, s] = await Promise.all([api.getOrders(), api.getSuppliers()]);
      setOrders(o); setSuppliers(s);
    } catch { toast('Failed to load orders', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === 'ALL' ? orders : orders.filter(o => o.status === filter);

  const save = async () => {
    if (!form.supplierId) return toast('Select a supplier', 'error');
    setSaving(true);
    try {
      const supplier = suppliers.find(s => s.id === parseInt(form.supplierId));
      await api.createOrder({
        supplier,
        totalAmount: parseFloat(form.totalAmount) || null,
        orderDate: form.orderDate || new Date().toISOString().split('T')[0]
      });
      toast('Order created'); setModal(false); load();
    } catch(e) { toast(e.response?.data?.error || 'Failed', 'error'); }
    finally { setSaving(false); }
  };

  const updateStatus = async () => {
    try {
      await api.updateOrderStatus(statusTarget.id, newStatus);
      toast('Status updated'); setStatusTarget(null); load();
    } catch { toast('Failed to update', 'error'); }
  };

  const markDelivered = async (id) => {
    if (!confirm(`Mark order #${id} as delivered? Stock will update automatically.`)) return;
    try { await api.markDelivered(id); toast('Order delivered — stock updated'); load(); }
    catch(e) { toast(e.response?.data?.error || 'Failed', 'error'); }
  };

  if (loading) return <div className="loading">Loading orders...</div>;

  return (
    <>
      <div style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap', alignItems:'center' }}>
        {['ALL', ...STATUSES].map(t => (
          <button
            key={t}
            className={`btn btn-sm ${filter === t ? 'btn-primary' : ''}`}
            onClick={() => setFilter(t)}
          >
            {t}
            {t !== 'ALL' && (
              <span style={{ background:'rgba(255,255,255,.25)', padding:'0 5px', borderRadius:8, fontSize:10, marginLeft:4 }}>
                {orders.filter(o => o.status === t).length}
              </span>
            )}
          </button>
        ))}
        <button
          className="btn btn-primary btn-sm"
          style={{ marginLeft:'auto' }}
          onClick={() => {
            setForm({ orderDate: new Date().toISOString().split('T')[0] });
            setModal(true);
          }}
        >
          + New Order
        </button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Supplier</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan="6"><div className="empty">No orders found</div></td></tr>
                : filtered.map(o => (
                  <tr key={o.id}>
                    <td><strong>#{o.id}</strong></td>
                    <td>{o.supplier?.name || '—'}</td>
                    <td>{o.orderDate}</td>
                    <td>{o.totalAmount ? `₹${Number(o.totalAmount).toLocaleString('en-IN')}` : '—'}</td>
                    <td><OrderBadge status={o.status}/></td>
                    <td>
                      <div className="td-actions">
                        <button className="btn btn-sm" onClick={() => {
                          setStatusTarget(o);
                          setNewStatus(o.status);
                        }}>
                          Status
                        </button>
                        {o.status === 'APPROVED' && (
                          <button className="btn btn-sm btn-success"
                            onClick={() => markDelivered(o.id)}>
                            Mark Delivered
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* New Order Modal */}
      <div className={`modal-overlay ${modal ? 'open' : ''}`}>
        <div className="modal">
          <div className="modal-title">Create Purchase Order</div>
          <div className="form-group">
            <label>Supplier *</label>
            <select
              value={form.supplierId || ''}
              onChange={e => setForm(f => ({ ...f, supplierId: e.target.value }))}
            >
              <option value="">— Select supplier —</option>
              {suppliers.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name}{s.leadTimeDays ? `· ${s.leadTimeDays} days lead` : ''}</option>
              ))}
            </select>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label>Total Amount (₹)</label>
              <input
                type="number"
                value={form.totalAmount || ''}
                onChange={e => setForm(f => ({ ...f, totalAmount: e.target.value }))}
                placeholder="0.00"
              />
            </div>
            <div className="form-group">
              <label>Order Date</label>
              <input
                type="date"
                value={form.orderDate || ''}
                onChange={e => setForm(f => ({ ...f, orderDate: e.target.value }))}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? 'Creating...' : 'Create Order'}
            </button>
          </div>
        </div>
      </div>

      {/* Status Modal */}
      <div className={`modal-overlay ${statusTarget ? 'open' : ''}`}>
        <div className="modal" style={{ width: 320 }}>
          <div className="modal-title">Update Order Status</div>
          <p style={{ fontSize:12, color:'var(--gray-400)', marginBottom:14 }}>
            Order #{statusTarget?.id} · {statusTarget?.supplier?.name}
          </p>
          <div className="form-group">
            <label>New Status</label>
            <select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="modal-footer">
            <button className="btn" onClick={() => setStatusTarget(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={updateStatus}>Update</button>
          </div>
        </div>
      </div>
    </>
  );
}