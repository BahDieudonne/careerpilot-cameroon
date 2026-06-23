import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { STATUS_COLORS, APPLICATION_STATUSES, timeAgo } from '../../../utils/constants';
import { FiSearch, FiDownload, FiMail, FiChevronDown, FiArrowLeft, FiUsers, FiBriefcase, FiCalendar, FiAward } from 'react-icons/fi';

const STATUS_FLOW = [
  'Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled',
  'Interview Completed', 'Offered', 'Hired', 'Rejected',
];

const Applicants = () => {
  const { jobId } = useParams();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(jobId || '');
  const [expandedApp, setExpandedApp] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  useEffect(() => {
    api.get('/jobs/employer/my', { params: { status: 'approved' } })
      .then(({ data }) => setJobs(data.data));
  }, []);

  const fetchApps = async () => {
    if (!selectedJob) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/applications/job/${selectedJob}`, {
        params: { status: statusFilter, page: 1, limit: 50 },
      });
      setApplications(data.data);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { fetchApps(); }, [selectedJob, statusFilter]);

  const updateStatus = async (appId, newStatus, interviewNote = '') => {
    setUpdatingStatus(appId);
    try {
      await api.patch(`/applications/${appId}/status`, { status: newStatus, note: interviewNote });
      toast.success(`Status updated to "${newStatus}"`);
      fetchApps();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const filtered = applications.filter((app) => {
    const q = search.toLowerCase();
    return (
      app.applicant?.fullName?.toLowerCase().includes(q) ||
      app.applicant?.email?.toLowerCase().includes(q)
    );
  });

  const statusCounts = APPLICATION_STATUSES.reduce((acc, s) => {
    acc[s] = applications.filter((a) => a.status === s).length;
    return acc;
  }, {});

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Applicant Tracker</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{applications.length} total applicants</p>
        </div>
      </div>

      {/* Job selector */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-48">
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="input-field py-2 text-sm"
            >
              <option value="">Select a Job</option>
              {jobs.map((j) => <option key={j._id} value={j._id}>{j.title} ({j.applicationCount || 0} applicants)</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-48 relative">
            <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="input-field pl-9 py-2 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field py-2 text-sm w-auto"
          >
            <option value="">All Statuses</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>{s} ({statusCounts[s] || 0})</option>
            ))}
          </select>
        </div>
      </div>

      {!selectedJob ? (
        <div className="card p-12 text-center">
          <FiUsers size={40} className="text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 dark:text-slate-400">Select a job to view its applicants</p>
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-xl font-semibold text-slate-900 dark:text-white mb-1">No applicants yet</p>
          <p className="text-slate-500 dark:text-slate-400">Applicants will appear here once they apply</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <div key={app._id} className="card overflow-hidden hover:border-primary-200 dark:hover:border-primary-800/50 transition-all">
              {/* Applicant row */}
              <div
                className="p-5 flex items-start gap-4 cursor-pointer"
                onClick={() => setExpandedApp(expandedApp === app._id ? null : app._id)}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-secondary-100 to-primary-100 dark:from-secondary-900/30 dark:to-primary-900/30 flex items-center justify-center font-bold text-secondary-600 dark:text-secondary-400 flex-shrink-0">
                  {app.applicant?.avatar ? (
                    <img src={app.applicant.avatar} alt="" className="w-full h-full object-cover rounded-xl" />
                  ) : app.applicant?.fullName?.[0]}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="font-semibold text-slate-900 dark:text-white">{app.applicant?.fullName}</h3>
                    {app.matchScore > 0 && (
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${app.matchScore >= 80 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : app.matchScore >= 60 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'}`}>
                        🎯 {app.matchScore}% match
                      </span>
                    )}
                    <span className={STATUS_COLORS[app.status] || 'badge-gray'}>{app.status}</span>
                  </div>
                  <div className="flex flex-wrap gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1"><FiMail size={12} /> {app.applicant?.email}</span>
                    <span className="flex items-center gap-1"><FiAward size={12} /> {app.applicant?.educationLevel}</span>
                    <span className="flex items-center gap-1"><FiBriefcase size={12} /> {app.applicant?.experienceLevel}</span>
                    <span className="flex items-center gap-1"><FiCalendar size={12} /> Applied {timeAgo(app.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {app.resume?.url && (
                    <a href={app.resume.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="p-2 rounded-lg text-slate-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors" title="Download CV">
                      <FiDownload size={16} />
                    </a>
                  )}
                  <FiChevronDown size={16} className={`text-slate-400 transition-transform duration-200 ${expandedApp === app._id ? 'rotate-180' : ''}`} />
                </div>
              </div>

              {/* Expanded details */}
              {expandedApp === app._id && (
                <div className="border-t border-slate-100 dark:border-slate-800 p-5 space-y-4 bg-slate-50 dark:bg-slate-800/50">
                  {/* Skills */}
                  {app.applicant?.skills?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {app.applicant.skills.map((s) => <span key={s} className="text-xs px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-slate-700 dark:text-slate-300">{s}</span>)}
                      </div>
                    </div>
                  )}

                  {/* Cover Letter */}
                  {app.coverLetter && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Cover Letter</p>
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
                        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-6">{app.coverLetter}</p>
                      </div>
                    </div>
                  )}

                  {/* Update status */}
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Update Status</p>
                    <div className="flex flex-wrap gap-2">
                      {STATUS_FLOW.map((s) => (
                        <button
                          key={s}
                          disabled={app.status === s || updatingStatus === app._id}
                          onClick={() => updateStatus(app._id, s)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border disabled:opacity-40 disabled:cursor-not-allowed ${
                            app.status === s
                              ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 border-primary-300 dark:border-primary-700'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-primary-300 dark:hover:border-primary-700 hover:text-primary-600 dark:hover:text-primary-400'
                          }`}
                        >
                          {updatingStatus === app._id ? '...' : s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Applicants;
