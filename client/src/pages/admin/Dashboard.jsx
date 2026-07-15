import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentsAPI } from '../../api/appointments';
import { patientsAPI } from '../../api/patients';
import PageHeader from '../../components/shared/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import Spinner from '../../components/shared/Spinner';

const today = () => new Date().toISOString().split('T')[0];

const AdminDashboard = () => {
  const [stats, setStats] = useState({ patients: 0, todayAppts: 0, pending: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      patientsAPI.getAll(1).catch(() => ({ total: 0 })),
      appointmentsAPI.getAll({ date: today() }).catch(() => []),
      appointmentsAPI.getAll({ status: 'pending' }).catch(() => []),
    ]).then(([pData, todayA, pendingA]) => {
      setStats({
        patients: pData.total || 0,
        todayAppts: Array.isArray(todayA) ? todayA.length : 0,
        pending: Array.isArray(pendingA) ? pendingA.length : 0,
      });
      const all = Array.isArray(todayA) ? todayA : [];
      setRecent(all.slice(0, 8));
    }).finally(() => setLoading(false));
  }, []);

  const confirmAppt = async (id) => {
    try {
      await appointmentsAPI.updateStatus(id, 'confirmed');
      setRecent(prev => prev.map(a => a._id === id ? { ...a, status: 'confirmed' } : a));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed.');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Overview of today's hospital activity" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="card"><p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Total Patients</p><p className="text-3xl font-bold text-brand-500">{stats.patients}</p></div>
        <div className="card"><p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Today's Appointments</p><p className="text-3xl font-bold text-blue-500">{stats.todayAppts}</p></div>
        <div className="card col-span-2 lg:col-span-1"><p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Pending Confirmation</p><p className="text-3xl font-bold text-yellow-500">{stats.pending}</p></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Manage Users', to: '/admin/users', icon: '👥' },
          { label: 'Departments', to: '/admin/departments', icon: '🏥' },
          { label: 'Reports', to: '/admin/reports', icon: '📊' },
        ].map(link => (
          <Link key={link.to} to={link.to} className="card hover:shadow-md transition-shadow flex items-center gap-3 group">
            <span className="text-2xl">{link.icon}</span>
            <span className="text-sm font-medium text-gray-700 group-hover:text-brand-600">{link.label}</span>
          </Link>
        ))}
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Today's Appointments — {today()}</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">No appointments today.</p>
        ) : (
          <div className="overflow-x-auto -mx-4 px-4 sm:-mx-6 sm:px-6">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                  <th className="pb-2 font-medium">Time</th>
                  <th className="pb-2 font-medium">Patient</th>
                  <th className="pb-2 font-medium">Doctor</th>
                  <th className="pb-2 font-medium">Dept</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recent.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50">
                    <td className="py-2.5 font-medium">{a.time}</td>
                    <td className="py-2.5">{a.patient?.firstName} {a.patient?.lastName}</td>
                    <td className="py-2.5">Dr. {a.doctor?.lastName}</td>
                    <td className="py-2.5 text-gray-400 text-xs">{a.department?.name}</td>
                    <td className="py-2.5"><StatusBadge status={a.status} /></td>
                    <td className="py-2.5">
                      {a.status === 'pending' && (
                        <button onClick={() => confirmAppt(a._id)} className="text-xs text-blue-600 hover:underline font-medium">Confirm</button>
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

export default AdminDashboard;
