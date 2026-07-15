import { useEffect, useState } from 'react';
import { appointmentsAPI } from '../../api/appointments';
import PageHeader from '../../components/shared/PageHeader';
import Spinner from '../../components/shared/Spinner';
import EmptyState from '../../components/shared/EmptyState';

const DoctorPatients = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appointmentsAPI.getAll({ status: 'completed' })
      .then(data => setAppointments(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  // De-duplicate by patient id
  const seen = new Set();
  const patients = appointments.filter(a => {
    const id = a.patient?._id;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });

  return (
    <div>
      <PageHeader title="My Patients" subtitle={`${patients.length} patient${patients.length !== 1 ? 's' : ''} seen`} />
      {loading ? <Spinner /> : patients.length === 0 ? (
        <EmptyState title="No patients yet" message="Patients will appear here after completed appointments." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm min-w-[400px]">
            <thead>
              <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                <th className="pb-2 font-medium">Patient ID</th>
                <th className="pb-2 font-medium">Name</th>
                <th className="pb-2 font-medium">Phone</th>
                <th className="pb-2 font-medium">Last Visit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {patients.map(a => (
                <tr key={a._id} className="hover:bg-gray-50">
                  <td className="py-2.5 text-xs text-gray-400">{a.patient?.patientId}</td>
                  <td className="py-2.5 font-medium">{a.patient?.firstName} {a.patient?.lastName}</td>
                  <td className="py-2.5 text-gray-500">{a.patient?.phone || '—'}</td>
                  <td className="py-2.5 text-gray-500">{a.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DoctorPatients;
