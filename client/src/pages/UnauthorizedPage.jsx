import { Link } from 'react-router-dom';

const UnauthorizedPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <p className="text-5xl font-bold text-brand-500 mb-2">403</p>
      <h1 className="text-xl font-semibold text-gray-900 mb-2">Access denied</h1>
      <p className="text-gray-500 text-sm mb-6">You don't have permission to view this page.</p>
      <Link to="/" className="btn-primary">Go home</Link>
    </div>
  </div>
);

export default UnauthorizedPage;
