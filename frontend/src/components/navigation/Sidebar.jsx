import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, selectUser } from '../../store/slices/authSlice';
import { setSidebarOpen } from '../../store/slices/uiSlice';
import { selectUnreadCount } from '../../store/slices/notificationsSlice';
import {
  FiHome, FiBriefcase, FiBookmark, FiUser, FiFileText,
  FiCalendar, FiCpu, FiBell, FiLogOut, FiPlusCircle,
  FiUsers, FiBarChart2, FiFlag,
} from 'react-icons/fi';

const seekerLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: FiHome, exact: true },
  { to: '/dashboard/applications', label: 'My Applications', icon: FiBriefcase },
  { to: '/dashboard/saved-jobs', label: 'Saved Jobs', icon: FiBookmark },
  { to: '/dashboard/interviews', label: 'Interviews', icon: FiCalendar },
  { to: '/dashboard/resume', label: 'Resume & CV', icon: FiFileText },
  { to: '/dashboard/ai-tools', label: 'AI Career Tools', icon: FiCpu, badge: 'AI' },
  { to: '/dashboard/profile', label: 'My Profile', icon: FiUser },
  { to: '/dashboard/notifications', label: 'Notifications', icon: FiBell, showBadge: true },
];

const employerLinks = [
  { to: '/employer', label: 'Dashboard', icon: FiHome, exact: true },
  { to: '/employer/post-job', label: 'Post a Job', icon: FiPlusCircle },
  { to: '/employer/jobs', label: 'Manage Jobs', icon: FiBriefcase },
  { to: '/employer/applicants', label: 'Applicants', icon: FiUsers },
  { to: '/employer/interviews', label: 'Interviews', icon: FiCalendar },
  { to: '/employer/company', label: 'Company Profile', icon: FiFlag },
  { to: '/employer/notifications', label: 'Notifications', icon: FiBell, showBadge: true },
];

const Sidebar = ({ role }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const unreadCount = useSelector(selectUnreadCount);

  const links = role === 'employer' ? employerLinks : seekerLinks;

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/');
  };

  const close = () => dispatch(setSidebarOpen(false));

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center">
            <span className="text-lg">✈️</span>
          </div>
          <div>
            <p className="font-display font-bold text-slate-900 dark:text-white text-sm">CareerPilot</p>
            <p className="text-xs text-primary-500 font-medium">Cameroon 🇨🇲</p>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          {user?.avatar ? (
            <img src={user.avatar} alt="" className="w-10 h-10 rounded-xl object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold">{user?.fullName?.[0]}</span>
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user?.fullName}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user?.role}</p>
          </div>
        </div>
        {role === 'jobseeker' && user?.profileCompleteness < 100 && (
          <div className="mt-3">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-500 dark:text-slate-400">Profile</span>
              <span className="font-semibold text-primary-500">{user?.profileCompleteness || 0}%</span>
            </div>
            <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-500"
                style={{ width: `${user?.profileCompleteness || 0}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {links.map(({ to, label, icon: Icon, exact, badge, showBadge }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            onClick={close}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            <span className="flex-1">{label}</span>
            {badge && (
              <span className="text-xs bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-1.5 py-0.5 rounded-md font-bold">
                {badge}
              </span>
            )}
            {showBadge && unreadCount > 0 && (
              <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full min-w-[18px] text-center font-bold">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
        >
          <FiLogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
