import { useState, useEffect } from 'react';
import { api } from '../api/api';
import StockBadge from '../components/StockBadge';

export default function Items({ toast }) {
  const [items, setItems]     = useState([]);
  const [cats, setCats]       = useState([]);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(null);   // null | 'form' | 'adjust'
  const [editing, setEditing] = useState(null);
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [form, setForm]       = useState({});
  const [adjVal, setAdjVal]   = useState('');
  const [saving, setSaving]   = useState(false);

  const load = async () => {
    try {
      const [i, c] = await Promise.all([api.getItems(), api.getCategories()]);
      setItems(i); setCats(c);
    } catch { toast('Failed to load items', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = items.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.sku.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditing(null);
    setForm({ sku:'', name:'', description:'', quantity:0, reorderLevel:10, unitPrice:'', categoryId:'' });
    setModal('form');
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      sku: item.sku, name: item.name,
      description: item.description || '',
      quantity: item.quantity, reorderLevel: item.reorderLevel,
      unitPrice: item.unitPrice || '', categoryId: item.category?.id || ''
    });
    setModal('form');
  };

  const openAdjust = (item) => {
    setAdjustTarget(item); setAdjVal(''); setModal('adjust');
  };

  const closeModal = () => { setModal(null); setEditing(null); setAdjustTarget(null); };

  const f = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));

  const save = async () => {
    if (!form.sku || !form.name) return toast('SKU and Name are required', 'error');
    setSaving(true);
    try {
      const cat = cats.find(c => c.id === parseInt(form.categoryId));
      const payload = {
        ...form,
        quantity:     parseInt(form.quantity)    || 0,
        reorderLevel: parseInt(form.reorderLevel)|| 10,
        unitPrice:    parseFloat(form.unitPrice)  || null,
        category:     cat || null,
      };
      if (editing) { await api.updateItem(editing.id, payload); toast('Item updated'); }
      else         { await api.createItem(payload);              toast('Item added');   }
      closeModal(); load();
    } catch(e) { toast(e.response?.data?.error || 'Failed to save', 'error'); }
    finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!confirm('Delete this item?')) return;
    try { await api.deleteItem(id); toast('Item deleted'); load(); }
    catch { toast('Failed to delete', 'error'); }
  };

  const adjust = async () => {
    const val = parseInt(adjVal);
    if (isNaN(val)) return toast('Enter a valid number', 'error');
    try {
      await api.adjustStock(adjustTarget.id, val);
      toast('Stock adjusted'); closeModal(); load();
    } catch(e) { toast(e.response?.data?.error || 'Failed', 'error'); }
  };

  if (loading) return <div className="loading">Loading items...</div>;

  return (
    <>
      <div className="card">
        <div className="search-bar">
          <span style={{ color:'var(--gray-400)' }}>🔍</span>
          <input
            placeholder="Search by name or SKU..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add Item</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>SKU</th><th>Name</th><th>Category</th>
                <th>Qty</th><th>Reorder</th><th>Price</th>
                <th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan="8"><div className="empty">No items found</div></td></tr>
                : filtered.map(item => (
                  <tr key={item.id}>
                    <td><code>{item.sku}</code></td>
                    <td style={{ fontWeight:500, color:'var(--gray-800)' }}>{item.name}</td>
                    <td>{item.category?.name || '—'}</td>
                    <td><strong>{item.quantity}</strong></td>
                    <td>{item.reorderLevel}</td>
                    <td>{item.unitPrice ? `₹${Number(item.unitPrice).toLocaleString('en-IN')}` : '—'}</td>
                    <td><StockBadge item={item}/></td>
                    <td>
                      <div className="td-actions">
                        <button className="btn btn-sm" onClick={() => openAdjust(item)}>Adjust</button>
                        <button className="btn btn-sm" onClick={() => openEdit(item)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => del(item.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <div className={`modal-overlay ${modal === 'form' ? 'open' : ''}`}>
        <div className="modal">
          <div className="modal-title">{editing ? 'Edit Item' : 'Add Item'}</div>
          <div className="form-grid">
            <div className="form-group"><label>SKU *</label><input value={form.sku||''} onChange={f('sku')} placeholder="SKU-0001"/></div>
            <div className="form-group"><label>Name *</label><input value={form.name||''} onChange={f('name')} placeholder="Item name"/></div>
            <div className="form-group"><label>Quantity</label><input type="number" value={form.quantity||0} onChange={f('quantity')}/></div>
            <div className="form-group"><label>Reorder Level</label><input type="number" value={form.reorderLevel||10} onChange={f('reorderLevel')}/></div>
            <div className="form-group"><label>Unit Price (₹)</label><input type="number" step="0.01" value={form.unitPrice||''} onChange={f('unitPrice')} placeholder="0.00"/></div>
            <div className="form-group"><label>Category</label>
              <select value={form.categoryId||''} onChange={f('categoryId')}>
                <option value="">— No category —</option>
                {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label>Description</label><input value={form.description||''} onChange={f('description')} placeholder="Optional"/></div>
          <div className="modal-footer">
            <button className="btn" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Item'}</button>
          </div>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      <div className={`modal-overlay ${modal === 'adjust' ? 'open' : ''}`}>
        <div className="modal" style={{ width:320 }}>
          <div className="modal-title">Adjust Stock</div>
          <p style={{ fontSize:12, color:'var(--gray-400)', marginBottom:14 }}>
            {adjustTarget?.name} · Current qty: <strong>{adjustTarget?.quantity}</strong>
          </p>
          <div className="form-group">
            <label>Adjustment (+ to add, − to remove)</label>
            <input type="number" value={adjVal} onChange={e => setAdjVal(e.target.value)} placeholder="e.g. 50 or -20" autoFocus/>
          </div>
          <div className="modal-footer">
            <button className="btn" onClick={closeModal}>Cancel</button>
            <button className="btn btn-success" onClick={adjust}>Apply</button>
          </div>
        </div>
      </div>
    </>
  );
}