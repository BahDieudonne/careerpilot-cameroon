import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { FiUsers, FiBriefcase, FiCheckCircle, FiClock, FiTrendingUp, FiAlertTriangle, FiBarChart2, FiBell } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const StatCard = ({ icon: Icon, label, value, color, sub, link }) => (
  <Link to={link || '#'} className="stat-card hover:border-primary-200 dark:hover:border-primary-800/50">
    <div className={`stat-icon ${color}`}><Icon size={22} /></div>
    <div>
      <p className="text-2xl font-display font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      {sub && <p className="text-xs text-primary-500">{sub}</p>}
    </div>
  </Link>
);

const quickActions = [
  { label: 'Manage Users', desc: 'View, suspend, activate', icon: FiUsers, color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400', link: '/admin/users' },
  { label: 'Job Moderation', desc: 'Approve/reject listings', icon: FiCheckCircle, color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400', link: '/admin/jobs' },
  { label: 'Analytics', desc: 'Platform insights', icon: FiBarChart2, color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400', link: '/admin/analytics' },
  { label: 'Notifications', desc: 'System alerts', icon: FiBell, color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400', link: '/admin/notifications' },
];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setData(data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full w-10 h-10 border-4 border-primary-500 border-t-transparent" /></div>;
  if (!data) return null;

  const { stats, monthlyData } = data;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/5 rounded-full -translate-y-12 translate-x-12" />
        <div className="relative">
          <p className="text-red-100 text-sm mb-1">Admin Panel</p>
          <h1 className="text-2xl font-display font-bold">CareerPilot Dashboard</h1>
          <p className="text-red-100 text-sm mt-1">Platform overview and moderation controls</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiUsers} label="Total Users" value={stats?.totalUsers?.toLocaleString() || 0} sub={`+${stats?.newUsersToday || 0} today`} color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" link="/admin/users" />
        <StatCard icon={FiBriefcase} label="Total Jobs" value={stats?.totalJobs?.toLocaleString() || 0} sub={`${stats?.pendingJobs || 0} pending`} color="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" link="/admin/jobs" />
        <StatCard icon={FiClock} label="Pending Review" value={stats?.pendingJobs || 0} color="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400" link="/admin/jobs?status=pending" />
        <StatCard icon={FiTrendingUp} label="Applications" value={stats?.totalApplications?.toLocaleString() || 0} color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" />
      </div>

      {monthlyData?.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Monthly New Users</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData}>
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="users" fill="url(#adminUserGrad)" radius={[6, 6, 0, 0]} name="New Users" />
                <defs>
                  <linearGradient id="adminUserGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Monthly Job Postings</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="jobs" stroke="#a855f7" strokeWidth={2.5} dot={{ r: 4, fill: '#a855f7' }} name="Jobs Posted" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {stats?.pendingJobs > 0 && (
        <div className="card p-5 border-l-4 border-yellow-400 bg-yellow-50 dark:bg-yellow-900/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FiAlertTriangle className="text-yellow-500 flex-shrink-0" size={20} />
            <div>
              <p className="font-medium text-yellow-800 dark:text-yellow-300">
                {stats.pendingJobs} job{stats.pendingJobs > 1 ? 's' : ''} awaiting review
              </p>
              <p className="text-xs text-yellow-600 dark:text-yellow-400">Review and approve or reject these job listings</p>
            </div>
          </div>
          <Link to="/admin/jobs?status=pending" className="btn-primary text-sm py-2 px-4 whitespace-nowrap flex-shrink-0">Review Now</Link>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map(({ label, desc, icon: Icon, color, link }) => (
          <Link key={label} to={link} className="card p-5 hover:border-primary-200 dark:hover:border-primary-800/50 group text-center">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${color}`}>
              <Icon size={20} />
            </div>
            <p className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400">{label}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
