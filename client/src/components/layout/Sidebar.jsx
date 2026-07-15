import { NavLink, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "../../context/AuthContext";

const navItems = {
  admin: [
    {
      label: "Dashboard",
      to: "/admin",
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    },
    {
      label: "Manage Users",
      to: "/admin/users",
      icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
    },
    {
      label: "Departments",
      to: "/admin/departments",
      icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
    },
    {
      label: "Reports",
      to: "/admin/reports",
      icon: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0121 9.414V19a2 2 0 01-2 2z",
    },
    {
      label: "Lab Tests",
      to: "/admin/lab-tests",
      icon: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z",
    },
  ],
  doctor: [
    {
      label: "Dashboard",
      to: "/doctor",
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    },
    {
      label: "Today's Queue",
      to: "/doctor/queue",
      icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
    },
    {
      label: "My Patients",
      to: "/doctor/patients",
      icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
    },
  ],
  nurse: [
    {
      label: "Dashboard",
      to: "/nurse",
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    },
    {
      label: "Vitals Entry",
      to: "/nurse/vitals",
      icon: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
    },
  ],
  cashier: [
    {
      label: "Dashboard",
      to: "/cashier",
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    },
    {
      label: "Pending Bills",
      to: "/cashier/bills",
      icon: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z",
    },
  ],
  patient: [
    {
      label: "Dashboard",
      to: "/patient",
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    },
    {
      label: "Book Appointment",
      to: "/patient/appointments/new",
      icon: "M12 4v16m8-8H4",
    },
    {
      label: "My Appointments",
      to: "/patient/appointments",
      icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
    },
    {
      label: "My Records",
      to: "/patient/records",
      icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0121 9.414V19a2 2 0 01-2 2z",
    },
  ],
};

const NavIcon = ({ d }) => (
  <svg
    className='w-5 h-5 shrink-0'
    fill='none'
    viewBox='0 0 24 24'
    stroke='currentColor'>
    <path
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={1.8}
      d={d}
    />
  </svg>
);

const SidebarContent = ({ onClose }) => {
  const { user } = useAuth();
  const location = useLocation();
  const items = navItems[user?.role] || [];

  // Close drawer on route change (mobile)
  useEffect(() => {
    onClose?.();
  }, [location.pathname]);

  return (
    <div className='flex flex-col h-full'>
      <div className='px-4 py-5 border-b border-gray-100 md:pt-20'>
        <p className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>
          Navigation
        </p>
      </div>
      <nav className='flex-1 py-3 overflow-y-auto space-y-4'>
        {items.map((item) => {
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }>
              <NavIcon d={item.icon} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className='p-4 border-t border-gray-100'>
        <p className='text-xs text-gray-400 truncate'>{user?.email}</p>
      </div>
    </div>
  );
};

// Sidebar component — desktop: static panel; mobile: hidden (drawer controlled by AppLayout)
const Sidebar = ({ open, onClose }) => {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className='fixed inset-0 z-40 bg-black/40 lg:hidden'
          onClick={onClose}
          aria-hidden='true'
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-[85vw] max-w-[20rem] bg-white shadow-xl transform transition-transform duration-200 ease-in-out lg:hidden
          ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className='flex items-center justify-between px-4 py-3 border-b border-gray-200'>
          <div className='flex items-center gap-2'>
            <div className='w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center'>
              <span className='text-white text-xs font-bold'>FMC</span>
            </div>
            <span className='text-sm font-semibold text-gray-900'>OPMS</span>
          </div>
          <button
            onClick={onClose}
            className='p-1.5 rounded-lg text-gray-500 hover:bg-gray-100'>
            <svg
              className='w-5 h-5'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M6 18L18 6M6 6l12 12'
              />
            </svg>
          </button>
        </div>
        <SidebarContent onClose={onClose} />
      </aside>

      {/* Desktop sidebar — fixed on large screens */}
      <aside className='hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:flex-col lg:w-56 shrink-0 bg-white border-r border-gray-200 z-20'>
        <SidebarContent />
      </aside>
    </>
  );
};

export default Sidebar;
