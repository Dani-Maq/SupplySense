export default function OrderBadge({ status }) {
  const map = {
    PENDING:   'badge-warning',
    APPROVED:  'badge-info',
    DELIVERED: 'badge-success',
    CANCELLED: 'badge-danger'
  };
  return <span className={`badge ${map[status] || ''}`}><span className="badge-dot"/>{status}</span>;
}