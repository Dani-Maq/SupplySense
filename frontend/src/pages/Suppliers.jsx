import { useState, useEffect } from 'react';
import { api } from '../api/api';

export default function Suppliers({ toast }) {
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch]       = useState('');
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState({});
  const [saving, setSaving]       = useState(false);

  const load = async () => {
    try { setSuppliers(await api.getSuppliers()); }
    catch { toast('Failed to load suppliers','error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = suppliers.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.contactEmail||'').toLowerCase().includes(search.toLowerCase())
  );

  const openAdd  = () => { setEditing(null); setForm({}); setModal(true); };
  const openEdit = (s) => { setEditing(s); setForm({ name:s.name, contactEmail:s.contactEmail||'', phone:s.phone||'', address:s.address||'' }); setModal(true); };
  const f = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));

  const save = async () => {
    if (!form.name?.trim()) return toast('Name is required', 'error');
    setSaving(true);
    try {
      if (editing) { await api.updateSupplier(editing.id, form); toast('Supplier updated'); }
      else         { await api.createSupplier(form);              toast('Supplier added');   }
      setModal(false); load();
    } catch(e) { toast(e.response?.data?.error || 'Failed', 'error'); }
    finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!confirm('Delete this supplier?')) return;
    try { await api.deleteSupplier(id); toast('Supplier deleted'); load(); }
    catch { toast('Failed to delete', 'error'); }
  };

  if (loading) return <div className="loading">Loading suppliers...</div>;

  return (
    <>
      <div className="card">
        <div className="search-bar">
          <span style={{ color:'var(--gray-400)' }}>🔍</span>
          <input placeholder="Search suppliers..." value={search} onChange={e => setSearch(e.target.value)}/>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add Supplier</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan="6"><div className="empty">No suppliers found</div></td></tr>
                : filtered.map(s => (
                  <tr key={s.id}>
                    <td><strong>#{s.id}</strong></td>
                    <td style={{ fontWeight:500, color:'var(--gray-800)' }}>{s.name}</td>
                    <td>{s.contactEmail || '—'}</td>
                    <td>{s.phone || '—'}</td>
                    <td>{s.address || '—'}</td>
                    <td>
                      <div className="td-actions">
                        <button className="btn btn-sm" onClick={() => openEdit(s)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => del(s.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>

      <div className={`modal-overlay ${modal ? 'open' : ''}`}>
        <div className="modal">
          <div className="modal-title">{editing ? 'Edit Supplier' : 'Add Supplier'}</div>
          <div className="form-group"><label>Company Name *</label><input value={form.name||''} onChange={f('name')} placeholder="e.g. Tata Steel Ltd"/></div>
          <div className="form-grid">
            <div className="form-group"><label>Contact Email</label><input type="email" value={form.contactEmail||''} onChange={f('contactEmail')} placeholder="orders@company.com"/></div>
            <div className="form-group"><label>Phone</label><input value={form.phone||''} onChange={f('phone')} placeholder="9876543210"/></div>
          </div>
          <div className="form-group"><label>Address</label><input value={form.address||''} onChange={f('address')} placeholder="City, State"/></div>
          <div className="modal-footer">
            <button className="btn" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Supplier'}</button>
          </div>
        </div>
      </div>
    </>
  );
}