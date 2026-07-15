import { useEffect, useState } from 'react';
import { adminAPI } from '../../api/admin';
import PageHeader from '../../components/shared/PageHeader';
import Spinner from '../../components/shared/Spinner';
import EmptyState from '../../components/shared/EmptyState';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);

  const load = () => {
    setLoading(true);
    adminAPI.getDepartments()
      .then(data => setDepartments(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async e => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      await adminAPI.createDepartment(form);
      setForm({ name: '', description: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create department.');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department? This cannot be undone.')) return;
    setDeleting(id);
    try { await adminAPI.deleteDepartment(id); load(); }
    catch (err) { alert(err.response?.data?.message || 'Delete failed.'); }
    finally { setDeleting(null); }
  };

  return (
    <div>
      <PageHeader title="Departments" subtitle={`${departments.length} department${departments.length !== 1 ? 's' : ''}`} />

      {/* Create form */}
      <div className="card mb-5">
        <h2 className="font-semibold text-gray-900 mb-3">Add Department</h2>
        {error && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 mb-3">{error}</div>}
        <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3">
          <input
            value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            required placeholder="Department name" className="input-field flex-1" />
          <input
            value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Description (optional)" className="input-field flex-1" />
          <button type="submit" disabled={submitting} className="btn-primary shrink-0">
            {submitting ? 'Adding…' : 'Add'}
          </button>
        </form>
      </div>

      {/* List */}
      {loading ? <Spinner /> : departments.length === 0 ? (
        <EmptyState title="No departments" message="Add the first department above." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm min-w-[380px]">
            <thead>
              <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                <th className="pb-2 font-medium">Name</th>
                <th className="pb-2 font-medium">Description</th>
                <th className="pb-2 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {departments.map(d => (
                <tr key={d._id} className="hover:bg-gray-50">
                  <td className="py-2.5 font-medium">{d.name}</td>
                  <td className="py-2.5 text-gray-500">{d.description || '—'}</td>
                  <td className="py-2.5">
                    <button
                      onClick={() => handleDelete(d._id)}
                      disabled={deleting === d._id}
                      className="text-xs text-red-500 hover:underline font-medium"
                    >
                      {deleting === d._id ? '…' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Departments;
