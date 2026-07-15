import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentsAPI } from '../../api/appointments';
import PageHeader from '../../components/shared/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import Spinner from '../../components/shared/Spinner';
import EmptyState from '../../components/shared/EmptyState';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);
  const [filter, setFilter] = useState('all');

  const load = () => {
    setLoading(true);
    appointmentsAPI.getAll()
      .then(data => setAppointments(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    setCancelling(id);
    try {
      await appointmentsAPI.updateStatus(id, 'cancelled');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel appointment.');
    } finally {
      setCancelling(null);
    }
  };

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

  return (
    <div>
      <PageHeader
        title="My Appointments"
        subtitle={`${appointments.length} total appointment${appointments.length !== 1 ? 's' : ''}`}
        action={<Link to="/patient/appointments/new" className="btn-primary">+ Book New</Link>}
      />

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {['all','pending','confirmed','completed','cancelled'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === s ? 'bg-brand-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-300'
            }`}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : filtered.length === 0 ? (
        <EmptyState
          title="No appointments found"
          message={filter !== 'all' ? `No ${filter} appointments.` : 'Book your first appointment to get started.'}
          action={<Link to="/patient/appointments/new" className="btn-primary">Book Appointment</Link>}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(a => (
            <div key={a._id} className="card hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <p className="font-semibold text-gray-900">
                      Dr. {a.doctor?.firstName} {a.doctor?.lastName}
                    </p>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="text-sm text-gray-500">{a.department?.name}</p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    📅 {a.date} &nbsp; 🕐 {a.time}
                  </p>
                  {a.reasonForVisit && (
                    <p className="text-xs text-gray-400 mt-1 truncate">Reason: {a.reasonForVisit}</p>
                  )}
                </div>
                {['pending','confirmed'].includes(a.status) && (
                  <button
                    onClick={() => handleCancel(a._id)}
                    disabled={cancelling === a._id}
                    className="btn-secondary text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50 text-xs self-start"
                  >
                    {cancelling === a._id ? 'Cancelling…' : 'Cancel'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
