import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Protects a route. Redirects to /login if not authenticated.
 * Optionally checks that the user has one of the allowed roles.
 * Usage:
 *   <Route element={<PrivateRoute allowedRoles={['admin', 'doctor']} />}>
 *     <Route path="/admin" element={<AdminDashboard />} />
 *   </Route>
 */
const PrivateRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500 text-sm">Loading...</div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
