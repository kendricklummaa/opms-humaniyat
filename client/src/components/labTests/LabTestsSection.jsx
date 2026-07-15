/**
 * LabTestsSection
 * Reusable component rendered inside:
 *   - doctor/Consultation.jsx  (doctor can request + view tests for this appointment)
 *   - patient/MyRecords.jsx    (patient views completed results only)
 *
 * Props:
 *   appointmentId  – used by doctor to request new tests
 *   recordId       – MongoDB _id of the MedicalRecord (for admin result entry)
 *   labTests       – array of lab test sub-documents already on the record
 *   role           – 'doctor' | 'patient'   (controls what is rendered)
 *   onTestsUpdated – callback after a successful request (re-fetches parent record)
 */
import { useState } from 'react';
import { labTestsAPI } from '../../api/labTests';
import StatusBadge from '../shared/StatusBadge';

const COMMON_TESTS = [
  'Full Blood Count (FBC)',
  'Fasting Blood Sugar (FBS)',
  'Random Blood Sugar (RBS)',
  'Urine Analysis (U/A)',
  'Liver Function Test (LFT)',
  'Kidney Function Test (KFT)',
  'Malaria Parasite (MP)',
  'Widal Test',
  'HIV Screening',
  'Hepatitis B (HBsAg)',
  'Chest X-Ray',
  'Electrolytes (E/U/Cr)',
  'Lipid Profile',
  'Thyroid Function Test (TFT)',
  'Genotype',
  'Blood Group & Rhesus',
];

// ── Sub-component: Doctor's request form ─────────────────────────────────────
const RequestForm = ({ appointmentId, onTestsUpdated }) => {
  const [selected, setSelected]   = useState([]);
  const [custom, setCustom]       = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');

  const toggle = name => setSelected(prev =>
    prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
  );

  const addCustom = () => {
    const val = custom.trim();
    if (!val) return;
    if (!selected.includes(val)) setSelected(prev => [...prev, val]);
    setCustom('');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (selected.length === 0) { setError('Select or enter at least one test.'); return; }
    setSubmitting(true);
    try {
      await labTestsAPI.requestTests(appointmentId, selected.map(testName => ({ testName })));
      setSuccess(`${selected.length} test(s) requested successfully.`);
      setSelected([]);
      onTestsUpdated?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request tests.');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-3">
      {error   && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-700">{success}</div>}

      {/* Common test grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {COMMON_TESTS.map(name => (
          <button
            key={name} type="button"
            onClick={() => toggle(name)}
            className={`text-left px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
              selected.includes(name)
                ? 'bg-brand-500 text-white border-brand-500'
                : 'bg-white text-gray-700 border-gray-200 hover:border-brand-300 hover:text-brand-600'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Custom test input */}
      <div className="flex gap-2">
        <input
          value={custom}
          onChange={e => setCustom(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustom())}
          placeholder="Other test (type and press Enter or Add)"
          className="input-field flex-1 text-sm"
        />
        <button type="button" onClick={addCustom} className="btn-secondary text-xs px-3 shrink-0">
          Add
        </button>
      </div>

      {/* Selected summary */}
      {selected.length > 0 && (
        <div className="bg-brand-50 border border-brand-100 rounded-lg px-4 py-3">
          <p className="text-xs font-semibold text-brand-700 mb-2">
            {selected.length} test(s) selected:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {selected.map(name => (
              <span key={name}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-white border border-brand-200 text-brand-700">
                {name}
                <button type="button" onClick={() => toggle(name)}
                  className="text-brand-400 hover:text-red-500 ml-0.5 leading-none">✕</button>
              </span>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={submitting || selected.length === 0}
        className="btn-primary w-full"
      >
        {submitting ? 'Requesting…' : `Request ${selected.length > 0 ? selected.length : ''} Test(s)`}
      </button>
    </div>
  );
};

// ── Sub-component: test list (read-only, filtered by role) ───────────────────
const TestList = ({ tests, role }) => {
  const visible = role === 'patient'
    ? tests.filter(t => t.status === 'completed')
    : tests;

  if (visible.length === 0) {
    return (
      <p className="text-sm text-gray-400 text-center py-3">
        {role === 'patient' ? 'No completed lab results yet.' : 'No tests requested yet.'}
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {visible.map((t, i) => (
        <div key={t._id || i}
          className={`rounded-lg border px-4 py-3 ${
            t.status === 'completed'
              ? 'bg-green-50 border-green-100'
              : 'bg-yellow-50 border-yellow-100'
          }`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <p className="font-semibold text-gray-900 text-sm">{t.testName}</p>
            <StatusBadge status={t.status} />
          </div>
          <p className="text-xs text-gray-400">
            Requested: {t.requestDate ? new Date(t.requestDate).toLocaleDateString() : '—'}
          </p>
          {t.status === 'completed' && (
            <div className="mt-2 pt-2 border-t border-green-200 space-y-1">
              {t.result && (
                <p className="text-sm text-gray-800">
                  <span className="font-medium text-gray-500 text-xs uppercase tracking-wide mr-1">Result:</span>
                  {t.result}
                </p>
              )}
              {t.notes && (
                <p className="text-xs text-gray-500 italic">{t.notes}</p>
              )}
              <p className="text-xs text-gray-400">
                Completed: {t.completedDate ? new Date(t.completedDate).toLocaleDateString() : '—'}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// ── Main export ───────────────────────────────────────────────────────────────
const LabTestsSection = ({ appointmentId, labTests = [], role, onTestsUpdated }) => {
  const [showForm, setShowForm] = useState(false);

  const handleUpdated = () => {
    setShowForm(false);
    onTestsUpdated?.();
  };

  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-gray-900">Laboratory Tests</h2>
          {labTests.length > 0 && (
            <p className="text-xs text-gray-400 mt-0.5">
              {labTests.filter(t => t.status === 'completed').length} completed ·{' '}
              {labTests.filter(t => t.status === 'pending').length} pending
            </p>
          )}
        </div>
        {role === 'doctor' && (
          <button
            type="button"
            onClick={() => setShowForm(f => !f)}
            className="btn-secondary text-xs px-3 py-1.5"
          >
            {showForm ? 'Cancel' : '+ Request Test'}
          </button>
        )}
      </div>

      {role === 'doctor' && showForm && (
        <div className="border-t border-gray-100 pt-3">
          <RequestForm appointmentId={appointmentId} onTestsUpdated={handleUpdated} />
        </div>
      )}

      <TestList tests={labTests} role={role} />
    </div>
  );
};

export default LabTestsSection;
