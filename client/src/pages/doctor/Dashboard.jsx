import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { doctorsAPI } from '../../api/doctors';
import { appointmentsAPI } from '../../api/appointments';
import PageHeader from '../../components/shared/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import Spinner from '../../components/shared/Spinner';

const today = () => new Date().toISOString().split('T')[0];

const DoctorDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      doctorsAPI.getMe().catch(() => null),
      appointmentsAPI.getAll({ date: today() }).catch(() => []),
    ]).then(([p, q]) => {
      setProfile(p);
      setQueue(Array.isArray(q) ? q : []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async () => {
    setToggling(true);
    try {
      const res = await doctorsAPI.toggleAvailability();
      setProfile(prev => ({ ...prev, isAvailable: res.isAvailable }));
    } finally {
      setToggling(false);
    }
  };

  const markComplete = async (id) => {
    try {
      await appointmentsAPI.updateStatus(id, 'completed');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update status.');
    }
  };

  if (loading) return <Spinner />;

  const pending = queue.filter(a => a.status === 'pending').length;
  const confirmed = queue.filter(a => a.status === 'confirmed').length;

  return (
    <div>
      <PageHeader
        title={profile ? `Dr. ${profile.firstName} ${profile.lastName}` : 'Doctor Dashboard'}
        subtitle={profile ? `${profile.specialisation} · ${profile.department?.name}` : ''}
        action={
          <button
            onClick={handleToggle}
            disabled={toggling}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
              profile?.isAvailable
                ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
            }`}
          >
            {toggling ? '...' : profile?.isAvailable ? '🟢 Available' : '🔴 Unavailable'}
          </button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="card"><p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Today's Queue</p><p className="text-3xl font-bold text-brand-500">{queue.length}</p></div>
        <div className="card"><p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Pending</p><p className="text-3xl font-bold text-yellow-500">{pending}</p></div>
        <div className="card col-span-2 lg:col-span-1"><p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Confirmed</p><p className="text-3xl font-bold text-blue-500">{confirmed}</p></div>
      </div>

      {/* Today's queue */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Today's Appointments — {today()}</h2>
          <Link to="/doctor/queue" className="text-xs text-brand-500 hover:underline">Full queue</Link>
        </div>
        {queue.length === 0 ? (
          <p className="text-sm text-gray-400 py-6 text-center">No appointments scheduled for today.</p>
        ) : (
          <div className="overflow-x-auto -mx-4 px-4 sm:-mx-6 sm:px-6">
            <table className="w-full text-sm min-w-[520px]">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                  <th className="pb-2 font-medium">Time</th>
                  <th className="pb-2 font-medium">Patient</th>
                  <th className="pb-2 font-medium">Patient ID</th>
                  <th className="pb-2 font-medium">Reason</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {queue.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50">
                    <td className="py-2.5 font-medium">{a.time}</td>
                    <td className="py-2.5">{a.patient?.firstName} {a.patient?.lastName}</td>
                    <td className="py-2.5 text-gray-400 text-xs">{a.patient?.patientId}</td>
                    <td className="py-2.5 text-gray-500 max-w-[160px] truncate">{a.reasonForVisit || '—'}</td>
                    <td className="py-2.5"><StatusBadge status={a.status} /></td>
                    <td className="py-2.5">
                      {a.status === 'confirmed' && (
                        <button onClick={() => markComplete(a._id)} className="text-xs text-green-600 hover:underline font-medium">
                          Mark complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
