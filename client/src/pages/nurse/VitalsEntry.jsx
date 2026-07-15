import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { appointmentsAPI } from '../../api/appointments';
import { medicalRecordsAPI } from '../../api/medicalRecords';
import PageHeader from '../../components/shared/PageHeader';
import Spinner from '../../components/shared/Spinner';

const today = () => new Date().toISOString().split('T')[0];

const VitalsEntry = () => {
  const [searchParams] = useSearchParams();
  const preselectedId = searchParams.get('apptId') || '';

  const [appointments, setAppointments] = useState([]);
  const [selectedAppt, setSelectedAppt] = useState(preselectedId);
  const [existing, setExisting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    weight: '', height: '', bloodPressure: '', temperature: '', pulse: '',
  });

  useEffect(() => {
    appointmentsAPI.getAll({ date: today(), status: 'confirmed' })
      .then(data => setAppointments(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  // Load existing vitals when appointment is selected
  useEffect(() => {
    if (!selectedAppt) return;
    medicalRecordsAPI.getByAppointment(selectedAppt)
      .then(rec => {
        if (rec?.vitals) {
          setExisting(rec.vitals);
          setForm({
            weight: rec.vitals.weight || '',
            height: rec.vitals.height || '',
            bloodPressure: rec.vitals.bloodPressure || '',
            temperature: rec.vitals.temperature || '',
            pulse: rec.vitals.pulse || '',
          });
        } else {
          setExisting(null);
          setForm({ weight: '', height: '', bloodPressure: '', temperature: '', pulse: '' });
        }
      })
      .catch(() => {});
  }, [selectedAppt]);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    setSubmitting(true);
    try {
      await medicalRecordsAPI.recordVitals({ appointmentId: selectedAppt, ...form });
      setSuccess('Vitals recorded successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record vitals.');
    } finally {
      setSubmitting(false);
    }
  };

  const appt = appointments.find(a => a._id === selectedAppt);

  return (
    <div className="max-w-xl mx-auto">
      <PageHeader title="Vitals Entry" subtitle="Record patient vitals before doctor consultation" />

      {loading ? <Spinner /> : (
        <div className="space-y-4">
          {/* Appointment selector */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select appointment <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedAppt}
              onChange={e => setSelectedAppt(e.target.value)}
              className="input-field"
            >
              <option value="">Choose confirmed appointment…</option>
              {appointments.map(a => (
                <option key={a._id} value={a._id}>
                  {a.time} — {a.patient?.firstName} {a.patient?.lastName} ({a.patient?.patientId})
                  {' '}· Dr. {a.doctor?.firstName} {a.doctor?.lastName}
                </option>
              ))}
            </select>
            {appointments.length === 0 && (
              <p className="text-xs text-orange-500 mt-1">No confirmed appointments today.</p>
            )}
          </div>

          {/* Patient info strip */}
          {appt && (
            <div className="bg-brand-50 border border-brand-100 rounded-xl px-4 py-3">
              <p className="text-sm font-semibold text-brand-700">
                {appt.patient?.firstName} {appt.patient?.lastName}
              </p>
              <p className="text-xs text-brand-500 mt-0.5">
                {appt.patient?.patientId} · {appt.time} · Dr. {appt.doctor?.firstName} {appt.doctor?.lastName}
              </p>
              {existing && (
                <p className="text-xs text-green-600 mt-1 font-medium">✓ Vitals already recorded — you can update below.</p>
              )}
            </div>
          )}

          {/* Vitals form */}
          {selectedAppt && (
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-4">Patient Vitals</h2>
              {error   && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 mb-4">{error}</div>}
              {success && <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-700 mb-4">{success}</div>}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { name: 'weight',       label: 'Weight',           placeholder: 'e.g. 72kg' },
                    { name: 'height',       label: 'Height',           placeholder: 'e.g. 175cm' },
                    { name: 'bloodPressure',label: 'Blood Pressure',   placeholder: 'e.g. 120/80 mmHg' },
                    { name: 'temperature',  label: 'Temperature',      placeholder: 'e.g. 37.2°C' },
                    { name: 'pulse',        label: 'Pulse Rate',       placeholder: 'e.g. 78 bpm' },
                  ].map(f => (
                    <div key={f.name} className={f.name === 'pulse' ? 'col-span-2 sm:col-span-1' : ''}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                      <input
                        name={f.name}
                        value={form[f.name]}
                        onChange={handleChange}
                        placeholder={f.placeholder}
                        className="input-field"
                      />
                    </div>
                  ))}
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  {submitting ? 'Saving…' : existing ? 'Update Vitals' : 'Save Vitals'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VitalsEntry;
