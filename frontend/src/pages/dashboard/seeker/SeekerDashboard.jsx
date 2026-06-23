import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '../../../store/slices/authSlice';
import { selectRecommendedJobs } from '../../../store/slices/jobsSlice';
import { useDispatch } from 'react-redux';
import { fetchRecommendedJobs } from '../../../store/slices/jobsSlice';
import api from '../../../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { FiBriefcase, FiCalendar, FiTrendingUp, FiBookmark, FiArrowRight, FiUser } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi2';
import JobCard from '../../../components/jobs/JobCard';
import { STATUS_COLORS, timeAgo } from '../../../utils/constants';

const PIE_COLORS = ['#0ea5e9', '#f59e0b', '#a855f7', '#22c55e', '#ef4444', '#6366f1', '#14b8a6', '#f97316'];

const StatCard = ({ icon: Icon, label, value, color, link }) => (
  <Link to={link || '#'} className="stat-card group hover:border-primary-200 dark:hover:border-primary-800/50">
    <div className={`stat-icon ${color}`}>
      <Icon size={22} />
    </div>
    <div>
      <p className="text-2xl font-display font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  </Link>
);

const SeekerDashboard = () => {
  const user = useSelector(selectUser);
  const recommendedJobs = useSelector(selectRecommendedJobs);
  const dispatch = useDispatch();
  const [dashStats, setDashStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/users/dashboard/stats'),
      dispatch(fetchRecommendedJobs()),
    ]).then(([statsRes]) => {
      setDashStats(statsRes.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const statusData = dashStats?.statusBreakdown
    ? Object.entries(dashStats.statusBreakdown).map(([name, value]) => ({ name, value }))
    : [];

  const barData = dashStats?.recentApplications?.reduce((acc, app) => {
    const month = new Date(app.createdAt).toLocaleDateString('en-GB', { month: 'short' });
    const existing = acc.find((a) => a.month === month);
    if (existing) existing.count++;
    else acc.push({ month, count: 1 });
    return acc;
  }, []) || [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/5 rounded-full -translate-y-12 translate-x-12" />
        <div className="relative">
          <p className="text-primary-100 text-sm mb-1">Welcome back,</p>
          <h1 className="text-2xl font-display font-bold">{user?.fullName}</h1>
          <p className="text-primary-100 text-sm mt-1">
            {dashStats?.totalApplications || 0} applications total · Profile {user?.profileCompleteness || 0}% complete
          </p>
          {(user?.profileCompleteness || 0) < 80 && (
            <Link to="/dashboard/profile" className="mt-3 inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors">
              <FiUser size={12} /> Complete Your Profile → {100 - (user?.profileCompleteness || 0)}% remaining
            </Link>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiBriefcase} label="Total Applications" value={dashStats?.totalApplications || 0} color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" link="/dashboard/applications" />
        <StatCard icon={FiCalendar} label="Interviews" value={dashStats?.interviews || 0} color="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" link="/dashboard/interviews" />
        <StatCard icon={FiTrendingUp} label="Offers" value={dashStats?.offers || 0} color="bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400" link="/dashboard/applications?status=Offered" />
        <StatCard icon={FiBookmark} label="Saved Jobs" value={dashStats?.savedJobs || 0} color="bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400" link="/dashboard/saved-jobs" />
      </div>

      {/* Charts */}
      {dashStats?.totalApplications > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {statusData.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Application Status Breakdown</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                    {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          {barData.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Recent Application Activity</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData}>
                  <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="count" fill="url(#barGradient)" radius={[6, 6, 0, 0]} name="Applications" />
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0ea5e9" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Recent Applications */}
      {dashStats?.recentApplications?.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 dark:text-white">Recent Applications</h3>
            <Link to="/dashboard/applications" className="text-sm text-primary-600 dark:text-primary-400 flex items-center gap-1 hover:underline">
              View all <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="space-y-3">
            {dashStats.recentApplications.map((app) => (
              <div key={app._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold flex-shrink-0">
                  {app.company?.name?.[0] || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{app.job?.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{app.company?.name} · {timeAgo(app.createdAt)}</p>
                </div>
                <span className={STATUS_COLORS[app.status] || 'badge-gray'}>{app.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Tools CTA */}
      <div className="card p-6 bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 border-primary-200 dark:border-primary-800/50">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <HiSparkles className="text-primary-500" size={18} />
              <h3 className="font-semibold text-slate-900 dark:text-white">AI Career Tools</h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">Analyze your resume, generate cover letters, and prep for interviews with AI.</p>
          </div>
          <Link to="/dashboard/ai-tools" className="btn-primary text-sm py-2.5 px-5 whitespace-nowrap flex-shrink-0">
            Try AI Tools
          </Link>
        </div>
      </div>

      {/* Recommended Jobs */}
      {recommendedJobs.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Recommended for You</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Based on your skills and interests</p>
            </div>
            <Link to="/jobs" className="text-sm text-primary-600 dark:text-primary-400 flex items-center gap-1">Browse all <FiArrowRight size={14} /></Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendedJobs.slice(0, 4).map((job) => <JobCard key={job._id} job={job} showMatchScore />)}
          </div>
        </div>
      )}
    </div>
  );
};

export default SeekerDashboard;
