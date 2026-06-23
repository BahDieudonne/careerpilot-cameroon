import { useEffect, useState } from 'react';
import api from '../../../services/api';
import { Link } from 'react-router-dom';
import { STATUS_COLORS, timeAgo, APPLICATION_STATUSES } from '../../../utils/constants';
import { FiSearch, FiEye, FiX, FiInbox, FiMapPin, FiBriefcase, FiCalendar, FiTarget } from 'react-icons/fi';

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications/my', { params: { status: statusFilter, page, limit: 15 } });
      setApplications(data.data);
      setTotal(data.total);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { fetchApplications(); }, [statusFilter, page]);

  const handleWithdraw = async (id) => {
    if (!confirm('Are you sure you want to withdraw this application?')) return;
    try {
      await api.patch(`/applications/${id}/withdraw`);
      fetchApplications();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to withdraw');
    }
  };

  const filtered = search
    ? applications.filter((a) =>
        a.job?.title?.toLowerCase().includes(search.toLowerCase()) ||
        a.company?.name?.toLowerCase().includes(search.toLowerCase())
      )
    : applications;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">My Applications</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{total} total applications</p>
        </div>
        <Link to="/jobs" className="btn-primary text-sm py-2.5 px-5">Browse Jobs</Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex-1 min-w-48 relative">
          <FiSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by job or company..."
            className="input-field pl-9 py-2 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input-field py-2 text-sm w-auto"
        >
          <option value="">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Status summary pills */}
      <div className="flex flex-wrap gap-2">
        {APPLICATION_STATUSES.slice(0, 6).map((s) => {
          const count = applications.filter((a) => a.status === s).length;
          if (count === 0) return null;
          return (
            <button key={s} onClick={() => setStatusFilter(statusFilter === s ? '' : s)} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${statusFilter === s ? 'ring-2 ring-primary-500' : ''} ${STATUS_COLORS[s] || 'badge-gray'}`}>
              {s} <span className="font-bold">{count}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
                </div>
                <div className="w-20 h-6 bg-slate-200 dark:bg-slate-800 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <FiInbox size={48} className="text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">No applications yet</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Start applying to jobs that match your profile</p>
          <Link to="/jobs" className="btn-primary inline-flex py-3 px-6 text-sm">Browse Jobs →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <div key={app._id} className="card p-5 hover:border-primary-200 dark:hover:border-primary-800/50 transition-all">
              <div className="flex items-start gap-4">
                {/* Company icon */}
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold flex-shrink-0">
                  {app.company?.logo?.url ? (
                    <img src={app.company.logo.url} alt="" className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    app.company?.name?.[0] || '?'
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">{app.job?.title}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{app.company?.name}</p>
                    </div>
                    <span className={STATUS_COLORS[app.status] || 'badge-gray'}>{app.status}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-400 dark:text-slate-500">
                    <span className="flex items-center gap-1"><FiMapPin size={12} /> {app.job?.location?.city}, {app.job?.location?.region}</span>
                    <span className="flex items-center gap-1"><FiBriefcase size={12} /> {app.job?.jobType}</span>
                    <span className="flex items-center gap-1"><FiCalendar size={12} /> Applied {timeAgo(app.createdAt)}</span>
                    {app.matchScore > 0 && <span className="text-primary-500 font-semibold"><FiTarget size={12} className="inline mr-0.5" />{app.matchScore}% match</span>}
                  </div>

                  {/* Status history timeline */}
                  {app.statusHistory?.length > 1 && (
                    <div className="mt-3 flex items-center gap-1 overflow-x-auto">
                      {app.statusHistory.slice(-4).map((h, i) => (
                        <div key={i} className="flex items-center gap-1">
                          <span className="text-xs text-slate-400 whitespace-nowrap">{h.status}</span>
                          {i < app.statusHistory.slice(-4).length - 1 && <span className="text-slate-300 dark:text-slate-700">→</span>}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Interview info */}
                  {app.interview && app.status === 'Interview Scheduled' && (
                    <div className="mt-3 p-2.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100 dark:border-indigo-800/30">
                      <p className="text-xs text-indigo-700 dark:text-indigo-300 font-medium">
                        📅 Interview: {new Date(app.interview.scheduledDate).toLocaleString('en-GB')} · {app.interview.type}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 flex-shrink-0">
                  <Link to={`/jobs/${app.job?._id}`} className="p-2 rounded-lg text-slate-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors" title="View Job">
                    <FiEye size={16} />
                  </Link>
                  {!['Hired', 'Withdrawn', 'Rejected'].includes(app.status) && (
                    <button onClick={() => handleWithdraw(app._id)} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" title="Withdraw">
                      <FiX size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
