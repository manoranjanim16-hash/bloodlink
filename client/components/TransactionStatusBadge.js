export default function TransactionStatusBadge({ status }) {
  return <span className={`status-badge status-${String(status || '').toLowerCase()}`}>{status}</span>;
}
