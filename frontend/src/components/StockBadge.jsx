export default function StockBadge({ item }) {
  if (item.quantity === 0)
    return <span className="badge badge-danger"><span className="badge-dot"/>Out of Stock</span>;
  if (item.quantity <= item.reorderLevel)
    return <span className="badge badge-warning"><span className="badge-dot"/>Low Stock</span>;
  return <span className="badge badge-success"><span className="badge-dot"/>In Stock</span>;
}