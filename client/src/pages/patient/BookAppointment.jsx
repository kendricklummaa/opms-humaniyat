import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { departmentsAPI } from '../../api/departments';
import { doctorsAPI } from '../../api/doctors';
import { appointmentsAPI } from '../../api/appointments';
import PageHeader from '../../components/shared/PageHeader';
import Spinner from '../../components/shared/Spinner';

const today = () => new Date().toISOString().split('T')[0];

const BookAppointment = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    departmentId: '', doctorId: '', date: today(), time: '', reasonForVisit: '',
  });

  useEffect(() => {
    departmentsAPI.getAll().then(setDepartments).catch(() => {});
  }, []);

  // Reload doctors when department changes
  useEffect(() => {
    if (!form.departmentId) { setDoctors([]); return; }
    doctorsAPI.getAll({ department: form.departmentId, available: true })
      .then(setDoctors).catch(() => {});
    setForm(f => ({ ...f, doctorId: '', time: '' }));
    setSlots([]);
  }, [form.departmentId]);

  // Reload slots when doctor or date changes
  useEffect(() => {
    if (!form.doctorId || !form.date) { setSlots([]); return; }
    setLoadingSlots(true);
    appointmentsAPI.getSlots(form.doctorId, form.date)
      .then(data => setSlots(data.available || []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
    setForm(f => ({ ...f, time: '' }));
  }, [form.doctorId, form.date]);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.time) { setError('Please select a time slot.'); return; }
    setSubmitting(true);
    try {
      await appointmentsAPI.create(form);
      setSuccess('Appointment booked successfully!');
      setTimeout(() => navigate('/patient/appointments'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <PageHeader title="Book Appointment" subtitle="Choose a department, doctor, and available slot" />

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{error}</div>}
          {success && <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-700">{success}</div>}

          {/* Department */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department <span className="text-red-500">*</span></label>
            <select name="departmentId" value={form.departmentId} onChange={handleChange} required className="input-field">
              <option value="">Select department</option>
              {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>

          {/* Doctor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Doctor <span className="text-red-500">*</span></label>
            <select name="doctorId" value={form.doctorId} onChange={handleChange} required disabled={!form.departmentId} className="input-field disabled:opacity-50">
              <option value="">Select doctor</option>
              {doctors.map(d => (
                <option key={d._id} value={d._id}>Dr. {d.firstName} {d.lastName} — {d.specialisation}</option>
              ))}
            </select>
            {form.departmentId && doctors.length === 0 && (
              <p className="text-xs text-orange-500 mt-1">No available doctors in this department.</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Preferred date <span className="text-red-500">*</span></label>
            <input type="date" name="date" value={form.date} min={today()} onChange={handleChange} required className="input-field" />
          </div>

          {/* Time slots */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Available time slots <span className="text-red-500">*</span>
            </label>
            {!form.doctorId ? (
              <p className="text-xs text-gray-400">Select a doctor first.</p>
            ) : loadingSlots ? (
              <p className="text-xs text-gray-400">Loading slots...</p>
            ) : slots.length === 0 ? (
              <p className="text-xs text-orange-500">No available slots for this date. Try another date.</p>
            ) : (
               <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {slots.map(slot => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, time: slot }))}
                    className={`py-2 rounded-lg text-sm font-medium border transition-colors ${
                      form.time === slot
                        ? 'bg-brand-500 text-white border-brand-500'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-brand-300 hover:text-brand-600'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason for visit</label>
            <textarea
              name="reasonForVisit"
              value={form.reasonForVisit}
              onChange={handleChange}
              rows={3}
              placeholder="Briefly describe your symptoms or reason..."
              className="input-field resize-none"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Booking...' : 'Confirm Appointment'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookAppointment;
