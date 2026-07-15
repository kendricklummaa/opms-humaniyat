import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentsAPI } from '../../api/appointments';
import PageHeader from '../../components/shared/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import Spinner from '../../components/shared/Spinner';

const CashierDashboard = () => {
  const [completed, setCompleted] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appointmentsAPI.getAll({ status: 'completed' })
      .then(data => setCompleted(Array.isArray(data) ? data.slice(0, 10) : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        title="Cashier Dashboard"
        subtitle="Process payments for completed consultations"
        action={<Link to="/cashier/bills" className="btn-primary">View All Bills</Link>}
      />

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Recent Completed Consultations</h2>
        {loading ? <Spinner /> : completed.length === 0 ? (
          <p className="text-sm text-gray-400 py-6 text-center">No completed consultations yet.</p>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-sm min-w-[460px]">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Patient</th>
                  <th className="pb-2 font-medium">Doctor</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {completed.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50">
                    <td className="py-2.5">{a.date}</td>
                    <td className="py-2.5">{a.patient?.firstName} {a.patient?.lastName}</td>
                    <td className="py-2.5">Dr. {a.doctor?.firstName} {a.doctor?.lastName}</td>
                    <td className="py-2.5"><StatusBadge status={a.status} /></td>
                    <td className="py-2.5">
                      <Link to="/cashier/bills" className="text-xs text-brand-500 hover:underline font-medium">Process bill</Link>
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

export default CashierDashboard;
