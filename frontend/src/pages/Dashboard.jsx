import { useState, useEffect } from 'react';
import { api } from '../api/api';
import StockBadge from '../components/StockBadge';
import OrderBadge from '../components/OrderBadge';

export default function Dashboard({ toast }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all([
      api.getItems(),
      api.getLowStock(),
      api.getSuppliers(),
      api.getOrders()
    ])
    .then(([items, lowStock, suppliers, orders]) => {
      setData({ items, lowStock, suppliers, orders });
    })
    .catch(() => toast('Failed to load dashboard', 'error'));
  }, []);

  if (!data) return <div className="loading">Loading dashboard...</div>;

  const { items, lowStock, suppliers, orders } = data;
  const openOrders = orders.filter(o => o.status === 'PENDING' || o.status === 'APPROVED');
  const recent = [...orders].reverse().slice(0, 4);

  // Category breakdown
  const categories = {};
  items.forEach(i => {
    const cat = i.category?.name || 'Uncategorised';
    if (!categories[cat]) categories[cat] = { total: 0, inStock: 0 };
    categories[cat].total++;
    if (i.quantity > i.reorderLevel) categories[cat].inStock++;
  });
  const catColors = ['#4E9AF1','#0D9488','#D97706','#DC2626','#7C3AED'];

  return (
    <>
      {/* Metric cards */}
      <div className="metrics">
        <div className="metric-card">
          <div className="metric-label">Total SKUs</div>
          <div className="metric-value" style={{ color:'var(--navy)' }}>{items.length}</div>
          <div className="metric-sub">unique stock items</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Low Stock Alerts</div>
          <div className="metric-value" style={{ color:'var(--red)' }}>{lowStock.length}</div>
          <div className="metric-sub">need reorder</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Active Suppliers</div>
          <div className="metric-value" style={{ color:'var(--teal)' }}>{suppliers.length}</div>
          <div className="metric-sub">in directory</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Open Orders</div>
          <div className="metric-value" style={{ color:'var(--amber)' }}>{openOrders.length}</div>
          <div className="metric-sub">pending / approved</div>
        </div>
      </div>

      {/* Low stock + category breakdown */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Low Stock Alerts</span>
          </div>
          {lowStock.length === 0
            ? <div className="empty">✅ All items well stocked</div>
            : <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>SKU</th><th>Name</th><th>Qty</th><th>Min</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {lowStock.map(item => (
                      <tr key={item.id}>
                        <td><code>{item.sku}</code></td>
                        <td style={{ fontWeight:500, color:'var(--gray-800)' }}>{item.name}</td>
                        <td><strong>{item.quantity}</strong></td>
                        <td>{item.reorderLevel}</td>
                        <td><StockBadge item={item}/></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
          }
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Stock by Category</span></div>
          <div style={{ padding:'16px 18px' }}>
            {Object.entries(categories).map(([cat, vals], i) => {
              const pct = vals.total ? Math.round(vals.inStock / vals.total * 100) : 0;
              return (
                <div key={cat} className="prog-row">
                  <div className="prog-label"><span>{cat}</span><span>{pct}%</span></div>
                  <div className="prog-track">
                    <div className="prog-fill" style={{ width:`${pct}%`, background: catColors[i % catColors.length] }}/>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ borderTop:'1px solid var(--gray-200)', padding:'14px 18px' }}>
            <div style={{ fontSize:11, color:'var(--gray-400)', marginBottom:8, textTransform:'uppercase', letterSpacing:'.06em' }}>Recent Orders</div>
            {recent.map(o => (
              <div key={o.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid var(--gray-100)' }}>
                <div>
                  <div style={{ fontSize:12, fontWeight:600 }}>#{o.id} · {o.supplier?.name}</div>
                  <div style={{ fontSize:11, color:'var(--gray-400)' }}>{o.orderDate}</div>
                </div>
                <OrderBadge status={o.status}/>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alerts panel */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">System Alerts</span>
        </div>
        {lowStock.length === 0
          ? <div className="empty">No active alerts</div>
          : lowStock.map(item => {
            const suggested = item.reorderQuantity
              ? item.reorderQuantity
              : Math.max((item.reorderLevel * 2) - item.quantity, item.reorderLevel);

            return (
              <div key={item.id} className="alert-item">
                <div className="alert-dot" style={{ background: item.quantity === 0 ? 'var(--red)' : 'var(--amber)' }}/>
                <div>
                  <div className="alert-text">
                    <strong>{item.name}</strong>
                    {item.quantity === 0
                      ? ' is out of stock. Raise purchase order immediately.'
                      : ` below reorder threshold (${item.quantity} / min ${item.reorderLevel}).`}
                    {item.supplier?.leadTimeDays != null && (
                      <span style={{ color: 'var(--gray-400)' }}>
                        {' '}Expected restock in {item.supplier.leadTimeDays} day{item.supplier.leadTimeDays !== 1 ? 's' : ''} (supplier lead time).
                      </span>
                    )}
                    <span style={{
                      marginLeft:6, fontSize:11,
                      background:'#EFF6FF', color:'#1D4ED8',
                      padding:'1px 7px', borderRadius:10, fontWeight:600
                    }}>
                      Suggest: order {suggested} units
                    </span>
                  </div>
                  <div className="alert-time">
                    {item.quantity === 0 ? 'AUTO-PO raised' : 'Manual review needed'}
                  </div>
                </div>
              </div>
            );
          })
        }
      </div>
    </>
  );
}