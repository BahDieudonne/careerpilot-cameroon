import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectUserRole } from '../../store/slices/authSlice';
import { selectSidebarOpen, setSidebarOpen } from '../../store/slices/uiSlice';
import DashboardNavbar from '../navigation/DashboardNavbar';
import Sidebar from '../navigation/Sidebar';

const DashboardLayout = () => {
  const userRole = useSelector(selectUserRole);
  const sidebarOpen = useSelector(selectSidebarOpen);
  const dispatch = useDispatch();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => dispatch(setSidebarOpen(false))}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        <Sidebar role={userRole} />
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col lg:ml-0">
        <DashboardNavbar />
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
