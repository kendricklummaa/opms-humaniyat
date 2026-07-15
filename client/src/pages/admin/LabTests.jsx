import { useEffect, useState } from 'react';
import { labTestsAPI } from '../../api/labTests';
import PageHeader from '../../components/shared/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import Spinner from '../../components/shared/Spinner';
import EmptyState from '../../components/shared/EmptyState';

// ── Result entry modal ────────────────────────────────────────────────────────
const ResultModal = ({ item, onClose, onSaved }) => {
  const [form, setForm]       = useState({ result: '', notes: '', status: 'completed' });
  const [submitting, setSub]  = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSub(true);
    try {
      await labTestsAPI.updateResult(item.recordId, item.testId, form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.');
    } finally { setSub(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">Enter Lab Result</h3>
            <p className="text-xs text-gray-400 mt-0.5">{item.testName}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">✕</button>
        </div>

        <div className="p-6">
          {/* Patient info strip */}
          <div className="bg-gray-50 rounded-xl px-4 py-3 mb-4">
            <p className="font-medium text-gray-900 text-sm">{item.patientName}</p>
            <p className="text-xs text-gray-400 mt-0.5">
              {item.patientId} · Visit: {item.visitDate || '—'} ·
              Requested: {item.requestDate ? new Date(item.requestDate).toLocaleDateString() : '—'}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Result <span className="text-red-500">*</span>
              </label>
              <textarea
                value={form.result}
                onChange={e => setForm(f => ({ ...f, result: e.target.value }))}
                required rows={3}
                placeholder="e.g. Haemoglobin: 13.5 g/dL, WBC: 6.2 × 10³/μL …"
                className="input-field resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lab Notes / Remarks
              </label>
              <input
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="e.g. Normal range, repeat in 3 months"
                className="input-field"
              />
            </div>
            <div className="flex gap-3 pt-1">
              <button type="button" onClick={onClose} className="btn-secondary flex-1">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn-primary flex-1">
                {submitting ? 'Saving…' : 'Save & Mark Completed'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────────
const LabTests = () => {
  const [tests, setTests]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [active, setActive]     = useState(null); // item being entered
  const [search, setSearch]     = useState('');

  const load = () => {
    setLoading(true);
    labTestsAPI.getPending()
      .then(data => setTests(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = tests.filter(t =>
    !search ||
    t.patientName?.toLowerCase().includes(search.toLowerCase()) ||
    t.patientId?.toLowerCase().includes(search.toLowerCase()) ||
    t.testName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        title="Lab Tests"
        subtitle={`${tests.length} pending result${tests.length !== 1 ? 's' : ''}`}
      />

      {/* Search */}
      <div className="mb-5">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by patient name, ID, or test name…"
          className="input-field max-w-sm"
        />
      </div>

      {loading ? <Spinner /> : filtered.length === 0 ? (
        <EmptyState
          title="No pending tests"
          message={search ? 'No results match your search.' : 'All lab tests have been completed.'}
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm min-w-[540px]">
            <thead>
              <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                <th className="pb-2 font-medium">Test</th>
                <th className="pb-2 font-medium">Patient</th>
                <th className="pb-2 font-medium">Patient ID</th>
                <th className="pb-2 font-medium">Visit Date</th>
                <th className="pb-2 font-medium">Requested</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((t, i) => (
                <tr key={`${t.recordId}-${t.testId}-${i}`} className="hover:bg-gray-50">
                  <td className="py-2.5 font-medium text-gray-900">{t.testName}</td>
                  <td className="py-2.5">{t.patientName}</td>
                  <td className="py-2.5 text-xs text-gray-400">{t.patientId}</td>
                  <td className="py-2.5 text-gray-500">{t.visitDate || '—'}</td>
                  <td className="py-2.5 text-gray-400 text-xs">
                    {t.requestDate ? new Date(t.requestDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="py-2.5"><StatusBadge status={t.status} /></td>
                  <td className="py-2.5">
                    <button
                      onClick={() => setActive(t)}
                      className="text-xs font-medium text-brand-500 hover:underline"
                    >
                      Enter Result
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {active && (
        <ResultModal
          item={active}
          onClose={() => setActive(null)}
          onSaved={() => { setActive(null); load(); }}
        />
      )}
    </div>
  );
};

export default LabTests;
