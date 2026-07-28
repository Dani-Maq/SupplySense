import { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Items from './pages/Items';
import Orders from './pages/Orders';
import Suppliers from './pages/Suppliers';
import { api } from './api/api';
import './index.css';

const pageMeta = {
  dashboard: { title: 'Dashboard',       sub: 'Live inventory overview' },
  items:     { title: 'Stock Items',     sub: 'Manage inventory' },
  orders:    { title: 'Purchase Orders', sub: 'Track procurement' },
  suppliers: { title: 'Suppliers',       sub: 'Manage supplier network' },
};

export default function App() {
  const [page, setPage]         = useState('dashboard');
  const [toast, setToast]       = useState({ msg:'', type:'success', show:false });
  const [lowStockCount, setLsc] = useState(0);
  const [pendingOrders, setPo]  = useState(0);
  const timerRef                = useRef(null);

  // Refresh sidebar badge counts whenever page changes
  useEffect(() => {
    Promise.all([api.getLowStock(), api.getOrders()]).then(([ls, ord]) => {
      setLsc(ls.length);
      setPo(ord.filter(o => o.status === 'PENDING' || o.status === 'APPROVED').length);
    });
  }, [page]);

  const showToast = useCallback((msg, type = 'success') => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ msg, type, show: true });
    timerRef.current = setTimeout(() => setToast(t => ({ ...t, show: false })), 3000);
  }, []);

  const meta  = pageMeta[page];
  const props = { toast: showToast };

  return (
    <>
      <Sidebar page={page} setPage={setPage} lowStockCount={lowStockCount} pendingOrders={pendingOrders}/>
      <div className="main">
        <div className="topbar">
          <div>
            <div className="topbar-title">{meta.title}</div>
            <div className="topbar-sub">{meta.sub} · React + Spring Boot</div>
          </div>
          <div style={{ display:'flex', gap:8 }}>
            <span style={{ fontSize:11, color:'var(--gray-400)', alignSelf:'center' }}>
              🔔 {lowStockCount} alerts
            </span>
            <button className="btn btn-sm btn-primary">API: localhost:8080</button>
          </div>
        </div>
        <div className="content">
          {page === 'dashboard' && <Dashboard {...props}/>}
          {page === 'items'     && <Items     {...props}/>}
          {page === 'orders'    && <Orders    {...props}/>}
          {page === 'suppliers' && <Suppliers {...props}/>}
        </div>
      </div>
      <Toast message={toast.msg} type={toast.type} show={toast.show}/>
    </>
  );
}