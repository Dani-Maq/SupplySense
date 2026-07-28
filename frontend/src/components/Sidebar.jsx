export default function Sidebar({ page, setPage, lowStockCount, pendingOrders }) {
  const NavItem = ({ id, label }) => (
    <div
      className={`nav-item ${page === id ? 'active' : ''}`}
      onClick={() => setPage(id)}
    >
      {label}
      {id === 'items'  && lowStockCount > 0 && <span className="nav-badge warn">{lowStockCount}</span>}
      {id === 'orders' && pendingOrders  > 0 && <span className="nav-badge">{pendingOrders}</span>}
    </div>
  );

  return (
    <aside className="sidebar">
      <div className="logo">
        <div className="logo-title">SUPPLY<span>SENSE</span></div>
        <div className="logo-sub">React · Spring Boot · MySQL</div>
      </div>

      <div className="nav-section">
        <div className="nav-label">Inventory</div>
        <NavItem id="dashboard" label="⬛ Dashboard" />
        <NavItem id="items"     label="⬛ Stock Items" />
      </div>

      <div className="nav-section">
        <div className="nav-label">Procurement</div>
        <NavItem id="orders"    label="⬛ Purchase Orders" />
        <NavItem id="suppliers" label="⬛ Suppliers" />
      </div>

      <div style={{ marginTop:'auto', padding:'14px 18px', borderTop:'1px solid rgba(255,255,255,.1)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:32, height:32, borderRadius:'50%', background:'#243058', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'#CADCFC' }}>AD</div>
          <div>
            <div style={{ fontSize:12, fontWeight:600, color:'#fff' }}>Admin</div>
            <div style={{ fontSize:10, color:'rgba(255,255,255,.4)' }}>Inventory Manager</div>
          </div>
        </div>
      </div>
    </aside>
  );
}