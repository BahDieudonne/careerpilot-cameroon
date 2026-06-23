// AdminJobReview.jsx â€” full single-job review page
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiCheck, FiX, FiMapPin, FiBriefcase, FiUsers, FiCalendar } from 'react-icons/fi';
import { formatSalary, timeAgo } from '../../utils/constants';

const AdminJobReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    api.get(`/jobs/${id}`).then(({ data }) => setJob(data.data)).finally(() => setLoading(false));
  }, [id]);

  const handleApprove = async () => {
    setApproving(true);
    try {
      await api.patch(`/jobs/${id}/approve`);
      toast.success('Job approved and published! âœ…');
      navigate('/admin/jobs');
    } catch (_) { toast.error('Failed'); setApproving(false); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Please provide a reason'); return; }
    setRejecting(true);
    try {
      await api.patch(`/jobs/${id}/reject`, { reason: rejectReason });
      toast.success('Job rejected. Employer notified.');
      navigate('/admin/jobs');
    } catch (_) { toast.error('Failed'); setRejecting(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full w-10 h-10 border-4 border-primary-500 border-t-transparent" /></div>;
  if (!job) return <div className="card p-8 text-center text-slate-500">Job not found</div>;

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <button onClick={() => navigate('/admin/jobs')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6">
        <FiArrowLeft size={16} /> Back to Job List
      </button>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">Job Review</h1>
        <span className={`badge-yellow`}>{job.status}</span>
      </div>

      <div className="space-y-5">
        <div className="card p-6">
          <div className="flex items-start gap-4 mb-5">
            {job.company?.logo?.url ? (
              <img src={job.company.logo.url} alt="" className="w-16 h-16 rounded-2xl object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 flex items-center justify-center text-2xl font-bold text-primary-600 dark:text-primary-400">
                {job.company?.name?.[0]}
              </div>
            )}
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{job.title}</h2>
              <p className="text-primary-600 dark:text-primary-400 font-medium">{job.company?.name}</p>
              <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                <span className="flex items-center gap-1"><FiMapPin size={11} />{job.location?.city}, {job.location?.region}</span>
                <span className="flex items-center gap-1"><FiBriefcase size={11} />{job.jobType} Â· {job.workMode}</span>
                <span className="flex items-center gap-1"><FiUsers size={11} />{job.experienceLevel}</span>
                <span className="flex items-center gap-1"><FiCalendar size={11} />Submitted {timeAgo(job.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm mb-5">
            <div><span className="text-slate-400">Education:</span> <span className="font-medium text-slate-700 dark:text-slate-300 ml-1">{job.educationLevel}</span></div>
            <div><span className="text-slate-400">Positions:</span> <span className="font-medium text-slate-700 dark:text-slate-300 ml-1">{job.numberOfPositions}</span></div>
            <div><span className="text-slate-400">Salary:</span> <span className="font-medium text-slate-700 dark:text-slate-300 ml-1">{formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod, job.isNegotiable)}</span></div>
            <div><span className="text-slate-400">Deadline:</span> <span className="font-medium text-slate-700 dark:text-slate-300 ml-1">{new Date(job.applicationDeadline).toLocaleDateString('en-GB')}</span></div>
          </div>

          <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Description</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed mb-4">{job.description}</p>

          {job.requiredSkills?.length > 0 && (
            <>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Required Skills</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {job.requiredSkills.map((s) => <span key={s} className="px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs rounded-full border border-primary-100 dark:border-primary-800/30">{s}</span>)}
              </div>
            </>
          )}

          {job.responsibilities?.length > 0 && (
            <>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Responsibilities</h3>
              <ul className="space-y-1 mb-4">{job.responsibilities.map((r, i) => <li key={i} className="text-sm text-slate-600 dark:text-slate-300 flex gap-2"><span className="text-green-500 mt-0.5">â€¢</span>{r}</li>)}</ul>
            </>
          )}
        </div>

        {/* Decision panel */}
        {job.status === 'pending' && (
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Moderation Decision</h3>
            <div className="mb-4">
              <label className="label">Rejection Reason (if rejecting)</label>
              <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} className="input-field resize-none text-sm" placeholder="Required only if rejecting. The employer will be notified." />
            </div>
            <div className="flex gap-3">
              <button onClick={handleReject} disabled={rejecting || approving} className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 border border-red-200 dark:border-red-800/50 transition-colors disabled:opacity-50">
                <FiX size={16} /> {rejecting ? 'Rejecting...' : 'Reject Job'}
              </button>
              <button onClick={handleApprove} disabled={approving || rejecting} className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl bg-green-500 hover:bg-green-600 text-white transition-colors disabled:opacity-50">
                <FiCheck size={16} /> {approving ? 'Approving...' : 'Approve & Publish'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminJobReview;


