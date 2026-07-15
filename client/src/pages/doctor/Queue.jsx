import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentsAPI } from '../../api/appointments';
import PageHeader from '../../components/shared/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import Spinner from '../../components/shared/Spinner';
import EmptyState from '../../components/shared/EmptyState';

const today = () => new Date().toISOString().split('T')[0];

const Queue = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(today());
  const [updating, setUpdating] = useState(null);

  const load = () => {
    setLoading(true);
    appointmentsAPI.getAll({ date })
      .then(data => setAppointments(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [date]);

  const changeStatus = async (id, status) => {
    setUpdating(id);
    try { await appointmentsAPI.updateStatus(id, status); load(); }
    catch (err) { alert(err.response?.data?.message || 'Update failed.'); }
    finally { setUpdating(null); }
  };

  return (
    <div>
      <PageHeader
        title="Appointment Queue"
        subtitle="Manage your daily schedule"
        action={
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            className="input-field w-auto text-sm" />
        }
      />

      {loading ? <Spinner /> : appointments.length === 0 ? (
        <EmptyState title="No appointments" message={`No appointments scheduled for ${date}.`} />
      ) : (
        <div className="space-y-3">
          {appointments.map(a => (
            <div key={a._id} className="card">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-bold text-gray-900 text-lg">{a.time}</span>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="font-medium text-gray-800">
                    {a.patient?.firstName} {a.patient?.lastName}
                    <span className="ml-2 text-xs text-gray-400 font-normal">{a.patient?.patientId}</span>
                  </p>
                  {a.reasonForVisit && <p className="text-sm text-gray-500 mt-0.5 truncate">{a.reasonForVisit}</p>}
                </div>
                <div className="flex gap-2 flex-wrap shrink-0">
                  {a.status === 'confirmed' && (
                    <Link to={`/doctor/consultation/${a._id}`} className="btn-primary text-xs px-3 py-1.5">
                      Start Consultation
                    </Link>
                  )}
                  {a.status === 'pending' && (
                    <span className="text-xs text-gray-400 italic">Awaiting confirmation by admin</span>
                  )}
                  {a.status === 'completed' && (
                    <Link to={`/doctor/consultation/${a._id}`} className="btn-secondary text-xs px-3 py-1.5">
                      View Record
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Queue;
