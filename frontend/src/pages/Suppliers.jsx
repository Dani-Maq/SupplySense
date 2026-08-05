import { useState, useEffect } from 'react';
import { api } from '../api/api';

export default function Suppliers({ toast, user }) {

  // Role-based access control
  const canEdit   = user?.role === 'ADMIN' || user?.role === 'MANAGER';
  const canDelete = user?.role === 'ADMIN';

  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch]       = useState('');
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState({});
  const [saving, setSaving]       = useState(false);

  const load = async () => {
    try {
      setSuppliers(await api.getSuppliers());
    } catch {
      toast('Failed to load suppliers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = suppliers.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.contactEmail || '').toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditing(null);
    setForm({ name:'', contactEmail:'', phone:'', address:'', leadTimeDays:'' });
    setModal(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({
      name:         s.name,
      contactEmail: s.contactEmail  || '',
      phone:        s.phone         || '',
      address:      s.address       || '',
      leadTimeDays: s.leadTimeDays  || '',
    });
    setModal(true);
  };

  const f = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));

  const save = async () => {
    if (!form.name?.trim()) return toast('Supplier name is required', 'error');
    setSaving(true);
    try {
      const payload = {
        name:         form.name,
        contactEmail: form.contactEmail,
        phone:        form.phone,
        address:      form.address,
        leadTimeDays: parseInt(form.leadTimeDays) || null,
      };
      if (editing) {
        await api.updateSupplier(editing.id, payload);
        toast('Supplier updated');
      } else {
        await api.createSupplier(payload);
        toast('Supplier added');
      }
      setModal(false);
      load();
    } catch(e) {
      toast(e.response?.data?.error || 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  };

  const del = async (id) => {
    if (!confirm('Delete this supplier?')) return;
    try {
      await api.deleteSupplier(id);
      toast('Supplier deleted');
      load();
    } catch {
      toast('Failed to delete', 'error');
    }
  };

  if (loading) return <div className="loading">Loading suppliers...</div>;

  return (
    <>
      <div className="card">
        <div className="search-bar">
          <span style={{ color:'var(--gray-400)' }}>🔍</span>
          <input
            placeholder="Search suppliers..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {/* Only show Add button to ADMIN and MANAGER */}
          {canEdit && (
            <button className="btn btn-primary btn-sm" onClick={openAdd}>
              + Add Supplier
            </button>
          )}
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Lead Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan="7"><div className="empty">No suppliers found</div></td></tr>
                : filtered.map(s => (
                  <tr key={s.id}>
                    <td><strong>#{s.id}</strong></td>
                    <td style={{ fontWeight:500, color:'var(--gray-800)' }}>
                      {s.name}
                    </td>
                    <td>{s.contactEmail || '—'}</td>
                    <td>{s.phone || '—'}</td>
                    <td>{s.address || '—'}</td>
                    <td>
                      {s.leadTimeDays
                        ? <span style={{
                            background:'var(--blue-bg)', color:'#1D4ED8',
                            padding:'2px 8px', borderRadius:20,
                            fontSize:11, fontWeight:600
                          }}>
                            {s.leadTimeDays} days
                          </span>
                        : '—'
                      }
                    </td>
                    <td>
                      <div className="td-actions">

                        {/* Only show Edit to ADMIN and MANAGER */}
                        {canEdit && (
                          <button
                            className="btn btn-sm"
                            onClick={() => openEdit(s)}
                          >
                            Edit
                          </button>
                        )}

                        {/* Only show Delete to ADMIN */}
                        {canDelete && (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => del(s.id)}
                          >
                            Delete
                          </button>
                        )}

                        {/* VIEWER sees a view-only label */}
                        {!canEdit && (
                          <span style={{
                            fontSize:11,
                            color:'var(--gray-400)',
                            fontStyle:'italic'
                          }}>
                            View only
                          </span>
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

      {/* Add / Edit Modal */}
      <div className={`modal-overlay ${modal ? 'open' : ''}`}>
        <div className="modal">
          <div className="modal-title">
            {editing ? 'Edit Supplier' : 'Add Supplier'}
          </div>

          <div className="form-group">
            <label>Company Name *</label>
            <input
              value={form.name||''}
              onChange={f('name')}
              placeholder="e.g. Tata Steel Ltd"
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Contact Email</label>
              <input
                type="email"
                value={form.contactEmail||''}
                onChange={f('contactEmail')}
                placeholder="orders@company.com"
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                value={form.phone||''}
                onChange={f('phone')}
                placeholder="9876543210"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Address</label>
            <input
              value={form.address||''}
              onChange={f('address')}
              placeholder="City, State"
            />
          </div>

          <div className="form-group">
            <label>Lead Time (days)</label>
            <input
              type="number"
              min="1"
              value={form.leadTimeDays||''}
              onChange={f('leadTimeDays')}
              placeholder="e.g. 7"
            />
          </div>

          <div className="modal-footer">
            <button className="btn" onClick={() => setModal(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={save}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Supplier'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}