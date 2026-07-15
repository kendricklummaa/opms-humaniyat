import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentsAPI } from '../../api/appointments';
import PageHeader from '../../components/shared/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import Spinner from '../../components/shared/Spinner';

const today = () => new Date().toISOString().split('T')[0];

const NurseDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appointmentsAPI.getAll({ date: today(), status: 'confirmed' })
      .then(data => setAppointments(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        title="Nurse Dashboard"
        subtitle={`${appointments.length} confirmed appointment${appointments.length !== 1 ? 's' : ''} today`}
        action={<Link to="/nurse/vitals" className="btn-primary">Enter Vitals</Link>}
      />

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Today's Confirmed Appointments</h2>
        {loading ? <Spinner /> : appointments.length === 0 ? (
          <p className="text-sm text-gray-400 py-6 text-center">No confirmed appointments for today.</p>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-sm min-w-[480px]">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                  <th className="pb-2 font-medium">Time</th>
                  <th className="pb-2 font-medium">Patient</th>
                  <th className="pb-2 font-medium">Patient ID</th>
                  <th className="pb-2 font-medium">Doctor</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {appointments.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50">
                    <td className="py-2.5 font-medium">{a.time}</td>
                    <td className="py-2.5">{a.patient?.firstName} {a.patient?.lastName}</td>
                    <td className="py-2.5 text-xs text-gray-400">{a.patient?.patientId}</td>
                    <td className="py-2.5">Dr. {a.doctor?.firstName} {a.doctor?.lastName}</td>
                    <td className="py-2.5"><StatusBadge status={a.status} /></td>
                    <td className="py-2.5">
                      <Link to={`/nurse/vitals?apptId=${a._id}`} className="text-xs text-brand-500 hover:underline font-medium">
                        Enter vitals
                      </Link>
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

export default NurseDashboard;
