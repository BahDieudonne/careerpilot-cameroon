// EmployerDashboard.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { FiBriefcase, FiUsers, FiCalendar, FiTrendingUp, FiPlusCircle, FiArrowRight, FiGrid, FiClock } from 'react-icons/fi';
import { STATUS_COLORS, timeAgo } from '../../../utils/constants';

const StatCard = ({ icon: Icon, label, value, sub, color, link }) => (
  <Link to={link || '#'} className="stat-card group hover:border-primary-200 dark:hover:border-primary-800/50">
    <div className={`stat-icon ${color}`}><Icon size={22} /></div>
    <div>
      <p className="text-2xl font-display font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      {sub && <p className="text-xs text-primary-500 font-medium">{sub}</p>}
    </div>
  </Link>
);

const EmployerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/employers/dashboard').then((res) => setData(res.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full w-10 h-10 border-4 border-primary-500 border-t-transparent" /></div>;

  if (!data?.hasCompany) {
    return (
      <div className="card p-12 text-center max-w-lg mx-auto">
        <FiGrid size={48} className="text-slate-300 dark:text-slate-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Set Up Your Company</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">Create your company profile to start posting jobs and attracting talent.</p>
        <Link to="/employer/company" className="btn-primary inline-flex py-3 px-8 text-sm">Create Company Profile →</Link>
      </div>
    );
  }

  const { jobs, applications, recentApplications, company } = data;

  const appBarData = Object.entries(applications.statusBreakdown || {}).map(([name, value]) => ({ name: name.replace(' ', '\n'), value }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-secondary-600 to-primary-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/5 rounded-full -translate-y-12 translate-x-12" />
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-secondary-100 text-sm mb-1">Employer Dashboard</p>
            <h1 className="text-2xl font-display font-bold">{company?.name}</h1>
            <p className="text-secondary-100 text-sm mt-1">{jobs?.approved || 0} live jobs · {applications?.new || 0} new applicants</p>
          </div>
          <Link to="/employer/post-job" className="bg-white/20 hover:bg-white/30 text-white font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm transition-colors">
            <FiPlusCircle size={16} /> Post New Job
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiBriefcase} label="Live Jobs" value={jobs?.approved || 0} sub={`${jobs?.pending || 0} pending review`} color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" link="/employer/jobs" />
        <StatCard icon={FiUsers} label="Total Applicants" value={applications?.total || 0} sub={`${applications?.new || 0} unread`} color="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" link="/employer/applicants" />
        <StatCard icon={FiCalendar} label="Interviewing" value={applications?.interviewing || 0} color="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" link="/employer/interviews" />
        <StatCard icon={FiTrendingUp} label="Hired" value={applications?.hired || 0} color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" />
      </div>

      {/* Charts */}
      {appBarData.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Application Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={appBarData}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="value" fill="url(#employerBarGrad)" radius={[6, 6, 0, 0]} name="Applicants" />
              <defs>
                <linearGradient id="employerBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Applicants */}
      {recentApplications?.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 dark:text-white">Recent Applicants</h3>
            <Link to="/employer/applicants" className="text-sm text-primary-600 dark:text-primary-400 flex items-center gap-1">View all <FiArrowRight size={14} /></Link>
          </div>
          <div className="space-y-3">
            {recentApplications.map((app) => (
              <div key={app._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-secondary-100 to-primary-100 dark:from-secondary-900/30 dark:to-primary-900/30 flex items-center justify-center font-bold text-secondary-600 dark:text-secondary-400">
                  {app.applicant?.fullName?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white text-sm">{app.applicant?.fullName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{app.job?.title} · {timeAgo(app.createdAt)}</p>
                </div>
                <span className={STATUS_COLORS[app.status] || 'badge-gray'}>{app.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Job approval notice */}
      {jobs?.pending > 0 && (
        <div className="card p-5 border-l-4 border-yellow-400 bg-yellow-50 dark:bg-yellow-900/10">
          <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
            You have <strong>{jobs.pending}</strong> job{jobs.pending > 1 ? 's' : ''} awaiting admin approval.
          </p>
          <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">Jobs are reviewed within 24 hours before being published.</p>
        </div>
      )}
    </div>
  );
};

export default EmployerDashboard;
