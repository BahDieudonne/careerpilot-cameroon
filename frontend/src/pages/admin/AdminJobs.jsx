import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiCheck, FiX, FiEye, FiSearch } from 'react-icons/fi';
import { timeAgo, JOB_CATEGORIES, CAMEROON_REGIONS } from '../../utils/constants';

const STATUS_BADGE = {
  approved: 'badge-green',
  pending: 'badge-yellow',
  rejected: 'badge-red',
  draft: 'badge-gray',
  closed: 'badge-gray',
  archived: 'badge-gray',
};

const AdminJobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const statusFilter = searchParams.get('status') || '';
  const [actioning, setActioning] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/jobs', { params: { status: statusFilter, search, page, limit: 20 } });
      setJobs(data.data);
      setTotal(data.total);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { const t = setTimeout(fetchJobs, 300); return () => clearTimeout(t); }, [statusFilter, search, page]);

  const handleApprove = async (id, title) => {
    setActioning(id);
    try {
      await api.patch(`/jobs/${id}/approve`);
      toast.success(`"${title}" approved and published! âœ…`);
      fetchJobs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve');
    } finally {
      setActioning(null);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Please provide a rejection reason'); return; }
    setActioning(rejectModal._id);
    try {
      await api.patch(`/jobs/${rejectModal._id}/reject`, { reason: rejectReason });
      toast.success('Job rejected. Employer notified.');
      setRejectModal(null);
      setRejectReason('');
      fetchJobs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject');
    } finally {
      setActioning(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Job Moderation</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{total.toLocaleString()} total jobs</p>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { value: '', label: 'All Jobs' },
          { value: 'pending', label: 'â³ Pending Review' },
          { value: 'approved', label: 'âœ… Approved' },
          { value: 'rejected', label: 'âŒ Rejected' },
        ].map(({ value, label }) => (
          <button
            key={value}
            onClick={() => { setSearchParams(value ? { status: value } : {}); setPage(1); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              statusFilter === value
                ? 'bg-gradient-to-r from-primary-500 to-secondary-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by title or company..." className="input-field pl-9 py-2 text-sm" />
      </div>

      {loading ? (
        <div className="space-y-3">{Array(6).fill(0).map((_, i) => <div key={i} className="card p-5 animate-pulse"><div className="space-y-2"><div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-1/3" /><div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4" /></div></div>)}</div>
      ) : jobs.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-4xl mb-3">ðŸ“‹</div>
          <p className="text-xl font-semibold text-slate-900 dark:text-white mb-1">No jobs to show</p>
          <p className="text-slate-500 dark:text-slate-400">
            {statusFilter === 'pending' ? 'No jobs waiting for review right now.' : 'No jobs match your current filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job._id} className={`card p-5 transition-all ${job.status === 'pending' ? 'border-yellow-200 dark:border-yellow-800/50' : ''}`}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-lg flex-shrink-0">
                  {job.company?.logo?.url
                    ? <img src={job.company.logo.url} alt="" className="w-full h-full object-cover rounded-xl" />
                    : job.company?.name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-semibold text-slate-900 dark:text-white">{job.title}</h3>
                    <span className={STATUS_BADGE[job.status] || 'badge-gray'}>{job.status}</span>
                    {job.isUrgent && <span className="badge-red">Urgent</span>}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span>ðŸ¢ {job.company?.name}</span>
                    <span>ðŸ“ {job.location?.city}, {job.location?.region}</span>
                    <span>ðŸ’¼ {job.jobType} Â· {job.experienceLevel}</span>
                    <span>ðŸ“… Submitted {timeAgo(job.createdAt)}</span>
                    <span>ðŸ“… Deadline: {new Date(job.applicationDeadline).toLocaleDateString('en-GB')}</span>
                  </div>

                  {job.adminReview?.reason && (
                    <div className="mt-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-1.5">
                      Rejection reason: {job.adminReview.reason}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link to={`/jobs/${job._id}`} target="_blank" className="p-2 rounded-lg text-slate-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors" title="Preview Job">
                    <FiEye size={16} />
                  </Link>
                  {job.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleApprove(job._id, job.title)}
                        disabled={actioning === job._id}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        <FiCheck size={14} /> Approve
                      </button>
                      <button
                        onClick={() => setRejectModal(job)}
                        disabled={actioning === job._id}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        <FiX size={14} /> Reject
                      </button>
                    </>
                  )}
                  {job.status === 'approved' && (
                    <button
                      onClick={() => setRejectModal(job)}
                      className="text-xs text-red-500 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      Unpublish
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {Math.ceil(total / 20) > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage(page - 1)} disabled={page === 1} className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Previous</button>
          <span className="flex items-center text-sm px-3 text-slate-600 dark:text-slate-400">Page {page} of {Math.ceil(total / 20)}</span>
          <button onClick={() => setPage(page + 1)} disabled={page >= Math.ceil(total / 20)} className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Next</button>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              {rejectModal.status === 'approved' ? 'Unpublish' : 'Reject'} Job
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              "{rejectModal.title}" by {rejectModal.company?.name}
            </p>
            <div className="mb-5">
              <label className="label">Reason *</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={4}
                className="input-field resize-none text-sm"
                placeholder="Explain why this job is being rejected (the employer will be notified)..."
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setRejectModal(null); setRejectReason(''); }} className="btn-secondary flex-1 py-3 text-sm">Cancel</button>
              <button onClick={handleReject} disabled={actioning} className="flex-1 py-3 text-sm font-semibold rounded-xl bg-red-500 hover:bg-red-600 text-white transition-colors disabled:opacity-60">
                {actioning ? 'Rejecting...' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminJobs;


