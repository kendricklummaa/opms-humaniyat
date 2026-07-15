import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { patientsAPI } from '../../api/patients';
import { appointmentsAPI } from '../../api/appointments';
import PageHeader from '../../components/shared/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import Spinner from '../../components/shared/Spinner';

const StatCard = ({ label, value, color = 'brand' }) => (
  <div className="card flex flex-col gap-1">
    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
    <p className={`text-3xl font-bold text-${color}-500`}>{value}</p>
  </div>
);

const PatientDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      patientsAPI.getMe().catch(() => null),
      appointmentsAPI.getAll().catch(() => []),
    ]).then(([p, a]) => {
      setProfile(p);
      setAppointments(Array.isArray(a) ? a : []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const upcoming = appointments.filter(a => ['pending','confirmed'].includes(a.status)).length;
  const completed = appointments.filter(a => a.status === 'completed').length;
  const recent = [...appointments].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0,5);

  return (
    <div>
      <PageHeader
        title={profile ? `Welcome, ${profile.firstName}` : 'Patient Dashboard'}
        subtitle={profile ? `Patient ID: ${profile.patientId}` : user?.email}
        action={
          <Link to="/patient/appointments/new" className="btn-primary">
            + Book Appointment
          </Link>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Visits" value={appointments.length} />
        <StatCard label="Upcoming" value={upcoming} color="blue" />
        <StatCard label="Completed" value={completed} color="green" />
        {profile && <StatCard label="Blood Group" value={profile.bloodGroup} color="red" />}
      </div>

      {/* Profile summary */}
      {profile && (
        <div className="card mb-6">
          <h2 className="font-semibold text-gray-900 mb-3">My Profile</h2>
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 sm:gap-y-3 text-sm">
            {[
              ['Full name', `${profile.firstName} ${profile.lastName}`],
              ['Gender', profile.gender],
              ['Phone', profile.phone],
              ['Address', profile.address || '—'],
              ['Next of kin', profile.nextOfKin?.name || '—'],
              ['NOK phone', profile.nextOfKin?.phone || '—'],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-gray-400 text-xs">{k}</p>
                <p className="text-gray-900 font-medium mt-0.5 capitalize">{v}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent appointments */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Recent Appointments</h2>
          <Link to="/patient/appointments" className="text-xs text-brand-500 hover:underline">View all</Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-gray-400 py-6 text-center">No appointments yet.</p>
        ) : (
          <div className="overflow-x-auto -mx-4 px-4 sm:-mx-6 sm:px-6">
            <table className="w-full text-sm min-w-[480px]">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Time</th>
                  <th className="pb-2 font-medium">Doctor</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recent.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50">
                    <td className="py-2.5">{a.date}</td>
                    <td className="py-2.5">{a.time}</td>
                    <td className="py-2.5">Dr. {a.doctor?.firstName} {a.doctor?.lastName}</td>
                    <td className="py-2.5"><StatusBadge status={a.status} /></td>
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

export default PatientDashboard;
