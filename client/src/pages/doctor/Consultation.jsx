import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { appointmentsAPI } from '../../api/appointments';
import { medicalRecordsAPI } from '../../api/medicalRecords';
import PageHeader from '../../components/shared/PageHeader';
import Spinner from '../../components/shared/Spinner';
import LabTestsSection from '../../components/labTests/LabTestsSection';

const emptyRx = () => ({ drug: '', dosage: '', frequency: '', duration: '', notes: '' });

const Consultation = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appt, setAppt] = useState(null);
  const [existing, setExisting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    diagnosis: '',
    consultationNotes: '',
    prescriptions: [],
  });

  useEffect(() => {
    Promise.all([
      appointmentsAPI.getById(appointmentId),
      medicalRecordsAPI.getByAppointment(appointmentId).catch(() => null),
    ]).then(([a, rec]) => {
      setAppt(a);
      if (rec) {
        setExisting(rec);
        setForm({
          diagnosis: rec.diagnosis || '',
          consultationNotes: rec.consultationNotes || '',
          prescriptions: rec.prescriptions?.length ? rec.prescriptions : [],
        });
      }
    }).finally(() => setLoading(false));
  }, [appointmentId]);

  const reloadRecord = () => {
    medicalRecordsAPI.getByAppointment(appointmentId)
      .then(rec => { if (rec) setExisting(rec); })
      .catch(() => {});
  };

  const addRx = () => setForm(f => ({ ...f, prescriptions: [...f.prescriptions, emptyRx()] }));
  const removeRx = i => setForm(f => ({ ...f, prescriptions: f.prescriptions.filter((_, idx) => idx !== i) }));
  const updateRx = (i, field, value) => setForm(f => ({
    ...f,
    prescriptions: f.prescriptions.map((rx, idx) => idx === i ? { ...rx, [field]: value } : rx),
  }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!form.diagnosis.trim()) { setError('Diagnosis is required.'); return; }
    setSubmitting(true);
    try {
      await medicalRecordsAPI.saveConsultation({ appointmentId, ...form });
      navigate('/doctor/queue');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save consultation.');
    } finally { setSubmitting(false); }
  };

  if (loading) return <Spinner />;
  if (!appt)   return <div className="card text-sm text-red-600">Appointment not found.</div>;

  const patient = appt.patient;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Consultation"
        subtitle={`${appt.date} at ${appt.time}`}
      />

      {/* Patient card */}
      <div className="card mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
            <span className="text-brand-600 font-bold text-lg">
              {patient?.firstName?.[0]}{patient?.lastName?.[0]}
            </span>
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900 text-lg">
              {patient?.firstName} {patient?.lastName}
            </p>
            <p className="text-sm text-gray-500">{patient?.patientId} · {patient?.gender} · DOB: {patient?.dateOfBirth?.split('T')[0]}</p>
          </div>
          <div className="flex gap-3 text-sm">
            <div className="text-center">
              <p className="text-xs text-gray-400">Blood Group</p>
              <p className="font-semibold text-red-600">{patient?.bloodGroup || '—'}</p>
            </div>
          </div>
        </div>

        {/* Vitals strip */}
        {existing?.vitals && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              ['Weight', existing.vitals.weight],
              ['Height', existing.vitals.height],
              ['BP', existing.vitals.bloodPressure],
              ['Temp', existing.vitals.temperature],
              ['Pulse', existing.vitals.pulse],
            ].map(([k, v]) => (
              <div key={k} className="bg-gray-50 rounded-lg px-3 py-2 text-center">
                <p className="text-xs text-gray-400">{k}</p>
                <p className="text-sm font-semibold text-gray-800">{v || '—'}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Consultation form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">Findings & Notes</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis <span className="text-red-500">*</span></label>
            <input
              value={form.diagnosis}
              onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))}
              placeholder="Primary diagnosis"
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Notes</label>
            <textarea
              value={form.consultationNotes}
              onChange={e => setForm(f => ({ ...f, consultationNotes: e.target.value }))}
              rows={4}
              placeholder="Clinical observations, history, examination findings…"
              className="input-field resize-none"
            />
          </div>
        </div>

        {/* Prescriptions */}
        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Prescriptions</h2>
            <button type="button" onClick={addRx} className="btn-secondary text-xs px-3 py-1.5">
              + Add Drug
            </button>
          </div>

          {form.prescriptions.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-3">No prescriptions added.</p>
          )}

          {form.prescriptions.map((rx, i) => (
            <div key={i} className="border border-gray-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Drug {i + 1}</span>
                <button type="button" onClick={() => removeRx(i)} className="text-xs text-red-500 hover:text-red-700">
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Drug name <span className="text-red-500">*</span></label>
                  <input value={rx.drug} onChange={e => updateRx(i,'drug',e.target.value)} placeholder="e.g. Paracetamol 500mg" className="input-field" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Dosage <span className="text-red-500">*</span></label>
                  <input value={rx.dosage} onChange={e => updateRx(i,'dosage',e.target.value)} placeholder="e.g. 1 tablet" className="input-field" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Frequency <span className="text-red-500">*</span></label>
                  <select value={rx.frequency} onChange={e => updateRx(i,'frequency',e.target.value)} className="input-field" required>
                    <option value="">Select</option>
                    {['Once daily','Twice daily','Three times daily','Every 8 hours','Every 6 hours','As needed','At bedtime'].map(f=>(
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Duration <span className="text-red-500">*</span></label>
                  <input value={rx.duration} onChange={e => updateRx(i,'duration',e.target.value)} placeholder="e.g. 5 days" className="input-field" required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Special instructions</label>
                <input value={rx.notes} onChange={e => updateRx(i,'notes',e.target.value)} placeholder="e.g. Take after meals" className="input-field" />
              </div>
            </div>
          ))}
        </div>

        <LabTestsSection
          appointmentId={appointmentId}
          labTests={existing?.labTests || []}
          role="doctor"
          onTestsUpdated={reloadRecord}
        />

        <div className="flex flex-col sm:flex-row gap-3 pb-4">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary flex-1">
            {submitting ? 'Saving…' : 'Save Consultation & Generate Bill'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Consultation;
