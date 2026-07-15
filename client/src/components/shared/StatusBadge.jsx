const map = {
  pending:   'badge-pending',
  confirmed: 'badge-confirmed',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
  unpaid:    'badge-unpaid',
  paid:      'badge-paid',
};

const StatusBadge = ({ status }) => (
  <span className={map[status] || 'badge-pending'}>
    {status ? status.charAt(0).toUpperCase() + status.slice(1) : '—'}
  </span>
);

export default StatusBadge;
