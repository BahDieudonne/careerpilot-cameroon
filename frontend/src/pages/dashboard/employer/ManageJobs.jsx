import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { FiEdit2, FiTrash2, FiUsers, FiEye, FiPlus, FiClock } from 'react-icons/fi';
import { STATUS_COLORS, timeAgo } from '../../../utils/constants';

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const navigate = useNavigate();

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs/employer/my', { params: { status: statusFilter } });
      setJobs(data.data);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { fetchJobs(); }, [statusFilter]);

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/jobs/${id}`);
      toast.success('Job deleted');
      setJobs(jobs.filter((j) => j._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      approved: 'badge-green',
      pending: 'badge-yellow',
      rejected: 'badge-red',
      draft: 'badge-gray',
      closed: 'badge-gray',
      archived: 'badge-gray',
    };
    return map[status] || 'badge-gray';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Manage Jobs</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{jobs.length} job listings</p>
        </div>
        <Link to="/employer/post-job" className="btn-primary text-sm py-2.5 px-5 flex items-center gap-2">
          <FiPlus size={16} /> Post New Job
        </Link>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['', 'approved', 'pending', 'rejected', 'closed'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              statusFilter === s
                ? 'bg-gradient-to-r from-primary-500 to-secondary-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-primary-300 dark:hover:border-primary-700'
            }`}
          >
            {s === '' ? 'All Jobs' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="flex justify-between">
                <div className="space-y-2 flex-1">
                  <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
                </div>
                <div className="flex gap-2">
                  <div className="w-8 h-8 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                  <div className="w-8 h-8 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">📋</div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">No jobs yet</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Start hiring by posting your first job listing</p>
          <Link to="/employer/post-job" className="btn-primary inline-flex py-3 px-8 text-sm items-center gap-2">
            <FiPlus size={16} /> Post a Job
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job._id} className="card p-5 hover:border-primary-200 dark:hover:border-primary-800/50 transition-all">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap mb-1">
                    <h3 className="font-semibold text-slate-900 dark:text-white">{job.title}</h3>
                    <span className={getStatusBadge(job.status)}>{job.status}</span>
                    {job.isUrgent && <span className="badge-red">Urgent</span>}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span>💼 {job.jobType} · {job.workMode}</span>
                    <span>📍 {job.location?.city}, {job.location?.region}</span>
                    <span className="flex items-center gap-1"><FiClock size={11} /> {timeAgo(job.createdAt)}</span>
                    <span>📅 Deadline: {new Date(job.applicationDeadline).toLocaleDateString('en-GB')}</span>
                  </div>

                  {job.status === 'rejected' && job.adminReview?.reason && (
                    <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                      <p className="text-xs text-red-600 dark:text-red-400">
                        <strong>Rejection reason:</strong> {job.adminReview.reason}
                      </p>
                    </div>
                  )}

                  {job.status === 'pending' && (
                    <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1 flex items-center gap-1">
                      ⏳ Under review — usually approved within 24 hours
                    </p>
                  )}
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 flex-shrink-0">
                  <Link to={`/employer/applicants/${job._id}`} className="flex items-center gap-1.5 hover:text-primary-500 transition-colors font-medium">
                    <FiUsers size={15} /> {job.applicationCount || 0}
                  </Link>
                  <Link to={`/jobs/${job._id}`} target="_blank" className="p-1.5 rounded-lg hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                    <FiEye size={16} />
                  </Link>
                  <Link to={`/employer/post-job/${job._id}`} className="p-1.5 rounded-lg hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                    <FiEdit2 size={16} />
                  </Link>
                  <button onClick={() => handleDelete(job._id, job.title)} className="p-1.5 rounded-lg hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageJobs;
