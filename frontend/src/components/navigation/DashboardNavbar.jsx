import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme, selectTheme, toggleSidebar } from '../../store/slices/uiSlice';
import { selectUnreadCount } from '../../store/slices/notificationsSlice';
import { selectUser, selectUserRole } from '../../store/slices/authSlice';
import { FiMenu, FiSun, FiMoon, FiBell } from 'react-icons/fi';
import { useEffect } from 'react';
import { fetchUnreadCount } from '../../store/slices/notificationsSlice';

const DashboardNavbar = () => {
  const dispatch = useDispatch();
  const theme = useSelector(selectTheme);
  const unreadCount = useSelector(selectUnreadCount);
  const user = useSelector(selectUser);
  const role = useSelector(selectUserRole);

  const notifPath = role === 'admin' ? '/admin/notifications' : role === 'employer' ? '/employer/notifications' : '/dashboard/notifications';

  useEffect(() => {
    dispatch(fetchUnreadCount());
    const interval = setInterval(() => dispatch(fetchUnreadCount()), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-6 flex-shrink-0">
      <button
        onClick={() => dispatch(toggleSidebar())}
        className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <FiMenu size={20} />
      </button>

      <div className="hidden lg:flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span>🇨🇲</span>
        <span>CareerPilot Cameroon</span>
        <span className="text-slate-300 dark:text-slate-700">|</span>
        <span className="capitalize font-medium text-slate-700 dark:text-slate-300">{role} Portal</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => dispatch(toggleTheme())}
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>

        <Link to={notifPath} className="relative p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <FiBell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {user?.avatar ? (
          <img src={user.avatar} alt="" className="w-8 h-8 rounded-xl object-cover" />
        ) : (
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">{user?.fullName?.[0]}</span>
          </div>
        )}
      </div>
    </header>
  );
};

export default DashboardNavbar;
