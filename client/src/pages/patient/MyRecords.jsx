import { useEffect, useState } from 'react';
import { medicalRecordsAPI } from '../../api/medicalRecords';
import { billsAPI } from '../../api/bills';
import PageHeader from '../../components/shared/PageHeader';
import Spinner from '../../components/shared/Spinner';
import EmptyState from '../../components/shared/EmptyState';
import StatusBadge from '../../components/shared/StatusBadge';
import LabTestsSection from '../../components/labTests/LabTestsSection';

const RecordCard = ({ record, bill }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="card">
      <div
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 cursor-pointer"
        onClick={() => setOpen(o => !o)}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <p className="font-semibold text-gray-900">
              {record.appointment?.date} at {record.appointment?.time}
            </p>
            {bill && <StatusBadge status={bill.status} />}
          </div>
          <p className="text-sm text-gray-500">
            Dr. {record.doctor?.firstName} {record.doctor?.lastName} · {record.doctor?.specialisation}
          </p>
          {record.diagnosis && (
            <p className="text-sm text-gray-700 mt-1">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wide mr-1">Dx:</span>
              {record.diagnosis}
            </p>
          )}
        </div>
        <span className="text-gray-400 text-sm shrink-0">{open ? '▲ Less' : '▼ Details'}</span>
      </div>

      {open && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
          {/* Vitals */}
          {record.vitals && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Vitals</p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  ['Weight', record.vitals.weight],
                  ['Height', record.vitals.height],
                  ['BP', record.vitals.bloodPressure],
                  ['Temp', record.vitals.temperature],
                  ['Pulse', record.vitals.pulse],
                ].map(([k, v]) => (
                  <div key={k} className="bg-gray-50 rounded-lg px-3 py-2 text-center">
                    <p className="text-xs text-gray-400">{k}</p>
                    <p className="text-sm font-semibold text-gray-800">{v || '—'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes (limited view for patient) */}
          {record.consultationNotes && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Doctor's Notes</p>
              <p className="text-sm text-gray-700 bg-gray-50 rounded-lg px-3 py-2">{record.consultationNotes}</p>
            </div>
          )}

          {/* Prescriptions */}
          {record.prescriptions?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Prescriptions</p>
              <div className="space-y-2">
                {record.prescriptions.map((rx, i) => (
                  <div key={i} className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2.5">
                    <p className="text-sm font-semibold text-blue-900">{rx.drug}</p>
                    <p className="text-xs text-blue-600 mt-0.5">
                      {rx.dosage} · {rx.frequency} · {rx.duration}
                    </p>
                    {rx.notes && <p className="text-xs text-blue-400 mt-0.5 italic">{rx.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bill summary */}
          {bill && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Bill</p>
              <div className="bg-gray-50 rounded-lg px-3 py-2.5 space-y-1">
                {bill.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.service}</span>
                    <span>₦{item.amount.toLocaleString()}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-sm border-t border-gray-200 pt-1 mt-1">
                  <span>Total</span>
                  <span className="text-brand-600">₦{bill.total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Lab test results — completed only for patient view */}
          {record.labTests?.length > 0 && (
            <LabTestsSection
              labTests={record.labTests}
              role="patient"
            />
          )}
        </div>
      )}
    </div>
  );
};

const MyRecords = () => {
  const [records, setRecords] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      medicalRecordsAPI.getMyRecords().catch(() => []),
      billsAPI.getMe().catch(() => []),
    ]).then(([r, b]) => {
      setRecords(Array.isArray(r) ? r : []);
      setBills(Array.isArray(b) ? b : []);
    }).finally(() => setLoading(false));
  }, []);

  // Map appointment id → bill for quick lookup
  const billMap = {};
  bills.forEach(b => { if (b.appointment) billMap[b.appointment._id || b.appointment] = b; });

  return (
    <div>
      <PageHeader
        title="My Medical Records"
        subtitle={`${records.length} consultation record${records.length !== 1 ? 's' : ''}`}
      />
      {loading ? <Spinner /> : records.length === 0 ? (
        <EmptyState title="No records yet" message="Your medical records will appear here after consultations." />
      ) : (
        <div className="space-y-3">
          {records.map(r => (
            <RecordCard
              key={r._id}
              record={r}
              bill={billMap[r.appointment?._id || r.appointment]}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyRecords;
