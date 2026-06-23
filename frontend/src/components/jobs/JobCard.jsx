import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleSaveJob } from '../../store/slices/jobsSlice';
import { selectIsAuthenticated } from '../../store/slices/authSlice';
import { FiMapPin, FiClock, FiBriefcase, FiBookmark, FiTrendingUp, FiWifi, FiCheck } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi2';
import { formatSalary, timeAgo, getMatchScoreBg } from '../../utils/constants';
import toast from 'react-hot-toast';

const JOB_TYPE_COLORS = {
  'Full-Time': 'badge-blue',
  'Part-Time': 'badge-yellow',
  'Contract': 'badge-purple',
  'Internship': 'badge-green',
  'Freelance': 'badge bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300',
  'Volunteer': 'badge-gray',
  'Temporary': 'badge-gray',
};

const WORK_MODE_ICON = { Remote: FiWifi, Hybrid: FiTrendingUp, Onsite: FiBriefcase };

const JobCard = ({ job, showMatchScore = false, compact = false }) => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Sign in to save jobs'); return; }
    await dispatch(toggleSaveJob(job._id));
    toast.success(job.isSaved ? 'Job removed from saved' : 'Job saved!');
  };

  const WorkModeIcon = WORK_MODE_ICON[job.workMode] || FiBriefcase;
  const deadline = new Date(job.applicationDeadline);
  const isExpiring = (deadline - new Date()) < 3 * 24 * 60 * 60 * 1000;
  const isExpired = deadline < new Date();

  return (
    <Link to={`/jobs/${job._id}`} className={`card block hover:border-primary-200 dark:hover:border-primary-800/50 group ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex items-start gap-4">
        {/* Company logo */}
        <div className="flex-shrink-0">
          {job.company?.logo?.url || job.company?.logo ? (
            <img
              src={job.company.logo?.url || job.company.logo}
              alt={job.company.name}
              className={`rounded-xl object-cover border border-slate-100 dark:border-slate-800 ${compact ? 'w-10 h-10' : 'w-12 h-12'}`}
            />
          ) : (
            <div className={`rounded-xl bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-lg border border-primary-200 dark:border-primary-800/30 ${compact ? 'w-10 h-10 text-base' : 'w-12 h-12'}`}>
              {job.company?.name?.[0] || '?'}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className={`font-semibold text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate ${compact ? 'text-sm' : 'text-base'}`}>
                {job.title}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{job.company?.name}</p>
                {job.company?.isVerified && <FiCheck size={12} className="text-primary-500" />}
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              {showMatchScore && job.matchScore > 0 && (
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getMatchScoreBg(job.matchScore)}`}>
                  {job.matchScore}%
                </span>
              )}
              <button
                onClick={handleSave}
                className={`p-1.5 rounded-lg transition-colors ${job.isSaved ? 'text-primary-500 bg-primary-50 dark:bg-primary-900/30' : 'text-slate-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20'}`}
              >
                <FiBookmark size={15} fill={job.isSaved ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          {/* Tags */}
          <div className={`flex flex-wrap gap-1.5 ${compact ? 'mt-2' : 'mt-3'}`}>
            <span className={JOB_TYPE_COLORS[job.jobType] || 'badge-gray'}>{job.jobType}</span>
            <span className="badge-gray flex items-center gap-1">
              <WorkModeIcon size={10} />{job.workMode}
            </span>
            {job.isUrgent && (
              <span className="badge bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300">Urgent</span>
            )}
            {job.isFeatured && (
              <span className="badge bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300">
                <HiSparkles size={10} className="inline mr-0.5" />Featured
              </span>
            )}
          </div>

          {/* Meta */}
          <div className={`flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 ${compact ? 'mt-2' : 'mt-3'}`}>
            <span className="flex items-center gap-1">
              <FiMapPin size={11} />{job.location?.city}, {job.location?.region}
            </span>
            <span className="flex items-center gap-1">
              <FiBriefcase size={11} />{job.experienceLevel}
            </span>
            <span className="flex items-center gap-1">
              <FiClock size={11} />{timeAgo(job.publishedAt || job.createdAt)}
            </span>
          </div>

          {/* Salary */}
          {!compact && (
            <div className="mt-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod, job.isNegotiable)}
              </p>
              {isExpired ? (
                <span className="text-xs text-red-500 font-medium">Expired</span>
              ) : isExpiring ? (
                <span className="text-xs text-orange-500 font-medium">Closing soon!</span>
              ) : (
                <span className="text-xs text-slate-400">
                  {job.applicationCount || 0} applicant{job.applicationCount !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default JobCard;
