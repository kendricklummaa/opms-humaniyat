import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts & guards
import AppLayout from './components/layout/AppLayout';
import PrivateRoute from './components/shared/PrivateRoute';

// Auth
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import LandingPage from './pages/LandingPage';

// Admin
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminDepartments from './pages/admin/Departments';
import AdminReports from './pages/admin/Reports';
import AdminLabTests from './pages/admin/LabTests';

// Doctor
import DoctorDashboard from './pages/doctor/Dashboard';
import Queue from './pages/doctor/Queue';
import DoctorPatients from './pages/doctor/Patients';
import Consultation from './pages/doctor/Consultation';

// Nurse
import NurseDashboard from './pages/nurse/Dashboard';
import VitalsEntry from './pages/nurse/VitalsEntry';

// Cashier
import CashierDashboard from './pages/cashier/Dashboard';
import Bills from './pages/cashier/Bills';

// Patient
import PatientDashboard from './pages/patient/Dashboard';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';
import MyRecords from './pages/patient/MyRecords';

const RootEntry = () => {
  const { user } = useAuth();
  const dest = { admin:'/admin', doctor:'/doctor', nurse:'/nurse', cashier:'/cashier', patient:'/patient' };
  if (!user) return <LandingPage />;
  return <Navigate to={dest[user.role] || '/login'} replace />;
};

const App = () => (
  <Routes>
    {/* Public */}
    <Route path="/login"        element={<LoginPage />} />
    <Route path="/register"     element={<RegisterPage />} />
    <Route path="/unauthorized" element={<UnauthorizedPage />} />
    <Route path="/"             element={<RootEntry />} />

    {/* Protected */}
    <Route element={<AppLayout />}>

      {/* ── Admin ── */}
      <Route element={<PrivateRoute allowedRoles={['admin']} />}>
        <Route path="/admin"               element={<AdminDashboard />} />
        <Route path="/admin/users"         element={<AdminUsers />} />
        <Route path="/admin/departments"   element={<AdminDepartments />} />
        <Route path="/admin/reports"       element={<AdminReports />} />
        <Route path="/admin/lab-tests"    element={<AdminLabTests />} />
      </Route>

      {/* ── Doctor ── */}
      <Route element={<PrivateRoute allowedRoles={['doctor']} />}>
        <Route path="/doctor"                          element={<DoctorDashboard />} />
        <Route path="/doctor/queue"                    element={<Queue />} />
        <Route path="/doctor/patients"                 element={<DoctorPatients />} />
        <Route path="/doctor/consultation/:appointmentId" element={<Consultation />} />
      </Route>

      {/* ── Nurse ── */}
      <Route element={<PrivateRoute allowedRoles={['nurse']} />}>
        <Route path="/nurse"        element={<NurseDashboard />} />
        <Route path="/nurse/vitals" element={<VitalsEntry />} />
      </Route>

      {/* ── Cashier ── */}
      <Route element={<PrivateRoute allowedRoles={['cashier']} />}>
        <Route path="/cashier"       element={<CashierDashboard />} />
        <Route path="/cashier/bills" element={<Bills />} />
      </Route>

      {/* ── Patient ── */}
      <Route element={<PrivateRoute allowedRoles={['patient']} />}>
        <Route path="/patient"                    element={<PatientDashboard />} />
        <Route path="/patient/appointments/new"   element={<BookAppointment />} />
        <Route path="/patient/appointments"       element={<MyAppointments />} />
        <Route path="/patient/records"            element={<MyRecords />} />
      </Route>

    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
