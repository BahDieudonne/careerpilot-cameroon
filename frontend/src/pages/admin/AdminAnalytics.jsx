import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import { FiUsers, FiBriefcase, FiClipboard, FiGrid } from 'react-icons/fi';

const PIE_COLORS = ['#0ea5e9', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#6366f1', '#14b8a6', '#f97316'];

const AdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics').then(({ data }) => setData(data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full w-10 h-10 border-4 border-primary-500 border-t-transparent" /></div>;
  if (!data) return null;

  const topCats = data.topCategories?.slice(0, 8).map((c) => ({ name: c._id, value: c.count })) || [];
  const topRegions = data.topRegions?.map((r) => ({ name: r._id, value: r.count })) || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Platform Analytics</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Comprehensive view of CareerPilot Cameroon's performance</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: data.totalUsers?.toLocaleString(), icon: FiUsers, color: 'from-blue-500 to-indigo-600' },
          { label: 'Jobs Posted', value: data.totalJobs?.toLocaleString(), icon: FiBriefcase, color: 'from-purple-500 to-pink-600' },
          { label: 'Applications', value: data.totalApplications?.toLocaleString(), icon: FiClipboard, color: 'from-green-500 to-teal-600' },
          { label: 'Companies', value: data.totalCompanies?.toLocaleString(), icon: FiGrid, color: 'from-orange-500 to-red-600' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className={`card p-5 bg-gradient-to-br ${color} text-white border-0`}>
            <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mb-3">
              <Icon size={20} />
            </div>
            <div className="text-2xl font-display font-bold">{value}</div>
            <div className="text-white/80 text-sm">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly growth */}
        {data.monthlyGrowth?.length > 0 && (
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Monthly User Growth</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.monthlyGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="users" stroke="#0ea5e9" strokeWidth={2.5} dot={{ r: 4, fill: '#0ea5e9' }} name="Users" />
                <Line type="monotone" dataKey="jobs" stroke="#a855f7" strokeWidth={2.5} dot={{ r: 4, fill: '#a855f7' }} name="Jobs" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Top categories */}
        {topCats.length > 0 && (
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Top Job Categories</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topCats} layout="vertical">
                <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={110} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                <Bar dataKey="value" fill="url(#catGrad)" radius={[0, 6, 6, 0]} name="Jobs" />
                <defs>
                  <linearGradient id="catGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#0ea5e9" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Jobs by region */}
        {topRegions.length > 0 && (
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Jobs by Region</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={topRegions} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {topRegions.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Application conversion */}
        {data.applicationsByStatus?.length > 0 && (
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Application Funnel</h3>
            <div className="space-y-3">
              {data.applicationsByStatus.slice(0, 6).map((item, i) => {
                const max = data.applicationsByStatus[0]?.count || 1;
                const pct = (item.count / max) * 100;
                return (
                  <div key={item._id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600 dark:text-slate-300">{item._id}</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{item.count.toLocaleString()}</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAnalytics;

