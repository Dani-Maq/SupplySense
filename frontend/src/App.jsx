import { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Items from './pages/Items';
import Orders from './pages/Orders';
import Suppliers from './pages/Suppliers';
import Login from './pages/Login';
import { api } from './api/api';
import './index.css';

const pageMeta = {
  dashboard: { title: 'Dashboard',       sub: 'Live inventory overview' },
  items:     { title: 'Stock Items',     sub: 'Manage inventory' },
  orders:    { title: 'Purchase Orders', sub: 'Track procurement' },
  suppliers: { title: 'Suppliers',       sub: 'Manage supplier network' },
};

export default function App() {
  const [page, setPage]           = useState('dashboard');
  const [toast, setToast]         = useState({ msg: '', type: 'success', show: false });
  const [lowStockCount, setLsc]   = useState(0);
  const [pendingOrders, setPo]    = useState(0);
  const [user, setUser]           = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const timerRef = useRef(null);

  // Refresh sidebar badge counts whenever page changes
  useEffect(() => {
    if (!user) return;
    Promise.all([
      api.getLowStock(),
      api.getOrders()
    ]).then(([ls, ord]) => {
      setLsc(ls.length);
      setPo(ord.filter(o =>
        o.status === 'PENDING' || o.status === 'APPROVED'
      ).length);
    }).catch(() => {});
  }, [page, user]);

  const showToast = useCallback((msg, type = 'success') => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ msg, type, show: true });
    timerRef.current = setTimeout(
      () => setToast(t => ({ ...t, show: false })),
      3000
    );
  }, []);

  const handleLogin = (loggedInUser) => {
    localStorage.setItem('user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setPage('dashboard');
  };

  // Show login page if not logged in
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const meta  = pageMeta[page];
  const props = { toast: showToast, user };

  return (
    <>
      <Sidebar
        page={page}
        setPage={setPage}
        lowStockCount={lowStockCount}
        pendingOrders={pendingOrders}
        user={user}
      />

      <div className="main">
        <div className="topbar">
          <div>
            <div className="topbar-title">{meta.title}</div>
            <div className="topbar-sub">
              {meta.sub} · React + Spring Boot
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {/* Alert count */}
            <span style={{ fontSize: 11, color: 'var(--gray-400)' }}>
              🔔 {lowStockCount} alert{lowStockCount !== 1 ? 's' : ''}
            </span>

            {/* Logged-in user */}
            <span style={{ fontSize: 12, color: 'var(--gray-600)' }}>
              👤 {user.username}
            </span>

            {/* Role badge */}
            <span style={{
              fontSize: 10,
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: 20,
              background:
                user.role === 'ADMIN'   ? 'var(--navy)'     :
                user.role === 'MANAGER' ? 'var(--blue-bg)'  :
                                          'var(--gray-100)',
              color:
                user.role === 'ADMIN'   ? '#fff'            :
                user.role === 'MANAGER' ? '#1D4ED8'         :
                                          'var(--gray-600)',
            }}>
              {user.role}
            </span>

            {/* Logout */}
            <button
              className="btn btn-sm btn-danger"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>

        <div className="content">
          {page === 'dashboard' && <Dashboard {...props} />}
          {page === 'items'     && <Items     {...props} />}
          {page === 'orders'    && <Orders    {...props} />}
          {page === 'suppliers' && <Suppliers {...props} />}
        </div>
      </div>

      <Toast message={toast.msg} type={toast.type} show={toast.show} />
    </>
  );
}