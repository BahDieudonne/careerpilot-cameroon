import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { setSidebarOpen } from '../../store/slices/uiSlice';
import { FiHome, FiUsers, FiBriefcase, FiBarChart2, FiBell, FiLogOut, FiShield } from 'react-icons/fi';

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: FiHome, exact: true },
  { to: '/admin/users', label: 'User Management', icon: FiUsers },
  { to: '/admin/jobs', label: 'Job Moderation', icon: FiBriefcase },
  { to: '/admin/analytics', label: 'Analytics', icon: FiBarChart2 },
  { to: '/admin/notifications', label: 'Notifications', icon: FiBell },
];

const AdminSidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const close = () => dispatch(setSidebarOpen(false));

  return (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center">
            <FiShield size={18} className="text-white" />
          </div>
          <div>
            <p className="font-display font-bold text-slate-900 dark:text-white text-sm">Admin Panel</p>
            <p className="text-xs text-red-500 font-medium">CareerPilot 🇨🇲</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {adminLinks.map(({ to, label, icon: Icon, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            onClick={close}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} className="flex-shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={async () => { await dispatch(logout()); navigate('/'); }}
          className="sidebar-link w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
        >
          <FiLogOut size={18} /> Sign Out
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;
