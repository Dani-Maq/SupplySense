import { useState } from 'react';
import { api } from '../api/api';

export default function Login({ onLogin }) {
  const [form, setForm]     = useState({ username: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!form.username || !form.password) {
      return setError('Please enter username and password');
    }
    setLoading(true);
    setError('');
    try {
      const user = await api.login(form.username, form.password);
      localStorage.setItem('user', JSON.stringify(user));
      onLogin(user);
    } catch(e) {
      setError(e.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: 'var(--gray-100)'
    }}>
      <div style={{
        background: '#fff', borderRadius: 12, padding: 40,
        width: 380, boxShadow: '0 4px 24px rgba(0,0,0,.1)',
        border: '1px solid var(--gray-200)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--navy)' }}>
            SUPPLY<span style={{ color: 'var(--accent)' }}>SENSE</span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--gray-400)', marginTop: 4 }}>
            Sign in to your account
          </div>
        </div>

        {error && (
          <div style={{
            background: 'var(--red-bg)', color: 'var(--red)',
            padding: '10px 14px', borderRadius: 8,
            fontSize: 13, marginBottom: 16
          }}>
            {error}
          </div>
        )}

        <div className="form-group">
          <label>Username</label>
          <input
            type="text"
            placeholder="Enter username"
            value={form.username}
            onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
        </div>

        <button
          className="btn btn-primary"
          style={{ width: '100%', padding: '10px', marginTop: 8, fontSize: 14 }}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <div style={{
          marginTop: 24, padding: 14, background: 'var(--gray-50)',
          borderRadius: 8, fontSize: 12, color: 'var(--gray-400)'
        }}>
          <div style={{ fontWeight: 600, marginBottom: 6, color: 'var(--gray-600)' }}>
            Test accounts:
          </div>
          <div>👑 admin / admin123 — Full access</div>
          <div>📋 manager1 / manager123 — View + approve</div>
          <div>👁 viewer1 / viewer123 — View only</div>
        </div>
      </div>
    </div>
  );
}