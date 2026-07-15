import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const roleLabel = {
  admin: 'Administrator', doctor: 'Doctor',
  nurse: 'Nurse', cashier: 'Cashier', patient: 'Patient',
};

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        {/* Mobile hamburger */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 focus:outline-none"
          aria-label="Open menu"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-bold">FMC</span>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-900 leading-tight">OPMS</p>
            <p className="text-xs text-gray-500 leading-tight">FMC Keffi</p>
          </div>
        </Link>
      </div>

      {user && (
        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-gray-900 truncate max-w-[160px]">{user.email}</p>
            <p className="text-xs text-brand-500 font-medium">{roleLabel[user.role]}</p>
          </div>
          {/* Mobile: role chip */}
          <span className="sm:hidden text-xs font-medium text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
            {roleLabel[user.role]}
          </span>
          <button onClick={handleLogout} className="btn-secondary text-xs px-3 py-1.5">
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
