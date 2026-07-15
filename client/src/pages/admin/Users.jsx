import { useEffect, useState } from 'react';
import { adminAPI } from '../../api/admin';
import { departmentsAPI } from '../../api/departments';
import PageHeader from '../../components/shared/PageHeader';
import Spinner from '../../components/shared/Spinner';
import EmptyState from '../../components/shared/EmptyState';

const roleBadge = {
  admin:   'bg-purple-100 text-purple-700',
  doctor:  'bg-blue-100 text-blue-700',
  nurse:   'bg-pink-100 text-pink-700',
  cashier: 'bg-orange-100 text-orange-700',
};

const CreateModal = ({ departments, onClose, onCreated }) => {
  const [form, setForm] = useState({ email:'', password:'', role:'nurse', firstName:'', lastName:'', specialisation:'', qualification:'', departmentId:'', phone:'' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      const user = await adminAPI.createStaff(form);
      onCreated(user);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account.');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
          <h3 className="font-semibold text-gray-900">Create Staff Account</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select name="role" value={form.role} onChange={handleChange} className="input-field">
                {['doctor','nurse','cashier','admin'].map(r => (
                  <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required className="input-field" placeholder="staff@fmckeffi.gov.ng" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} className="input-field" />
            </div>
            {['doctor','nurse'].includes(form.role) && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                  <input name="firstName" value={form.firstName} onChange={handleChange} required className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                  <input name="lastName" value={form.lastName} onChange={handleChange} required className="input-field" />
                </div>
              </>
            )}
            {form.role === 'doctor' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Specialisation</label>
                  <input name="specialisation" value={form.specialisation} onChange={handleChange} required className="input-field" placeholder="e.g. General Medicine" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
                  <input name="qualification" value={form.qualification} onChange={handleChange} className="input-field" placeholder="e.g. MBBS, FMCP" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <select name="departmentId" value={form.departmentId} onChange={handleChange} className="input-field">
                    <option value="">Select department</option>
                    {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                  </select>
                </div>
              </>
            )}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input-field" placeholder="080XXXXXXXX" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Creating…' : 'Create Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Users = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [filterRole, setFilterRole] = useState('all');

  const load = () => {
    setLoading(true);
    const params = filterRole !== 'all' ? { role: filterRole } : {};
    Promise.all([
      adminAPI.getUsers(params),
      departmentsAPI.getAll(),
    ]).then(([u, d]) => {
      setUsers(Array.isArray(u) ? u : []);
      setDepartments(Array.isArray(d) ? d : []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterRole]);

  const handleToggle = async (id) => {
    setToggling(id);
    try {
      await adminAPI.toggleUserStatus(id);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !u.isActive } : u));
    } finally { setToggling(null); }
  };

  return (
    <div>
      <PageHeader
        title="Manage Users"
        subtitle={`${users.length} staff account${users.length !== 1 ? 's' : ''}`}
        action={<button onClick={() => setShowCreate(true)} className="btn-primary">+ Create Account</button>}
      />

      {/* Role filter */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {['all','doctor','nurse','cashier','admin'].map(r => (
          <button key={r} onClick={() => setFilterRole(r)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filterRole === r ? 'bg-brand-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-300'
            }`}>
            {r.charAt(0).toUpperCase() + r.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : users.length === 0 ? (
        <EmptyState title="No users found" message="Create a staff account to get started." />
      ) : (
        <div className="card overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-6">
          <table className="w-full text-sm min-w-[480px]">
            <thead>
              <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                <th className="pb-2 font-medium">Email</th>
                <th className="pb-2 font-medium">Role</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Created</th>
                <th className="pb-2 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(u => (
                <tr key={u._id} className="hover:bg-gray-50">
                  <td className="py-2.5 font-medium truncate max-w-[180px]">{u.email}</td>
                  <td className="py-2.5">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${roleBadge[u.role] || ''}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      u.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-2.5 text-gray-400 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="py-2.5">
                    <button
                      onClick={() => handleToggle(u._id)}
                      disabled={toggling === u._id}
                      className={`text-xs font-medium hover:underline ${u.isActive ? 'text-red-500' : 'text-green-600'}`}
                    >
                      {toggling === u._id ? '…' : u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <CreateModal
          departments={departments}
          onClose={() => setShowCreate(false)}
          onCreated={newUser => { setShowCreate(false); load(); }}
        />
      )}
    </div>
  );
};

export default Users;
