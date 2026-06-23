import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJob } from '../../store/slices/jobsSlice';
import { selectCurrentJob, selectJobsLoading } from '../../store/slices/jobsSlice';
import { selectIsAuthenticated, selectUser } from '../../store/slices/authSlice';
import { FiMapPin, FiBriefcase, FiClock, FiUsers, FiCheckCircle, FiShare2, FiBookmark, FiExternalLink, FiAlertCircle, FiGrid } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi2';
import { formatSalary, timeAgo, STATUS_COLORS } from '../../utils/constants';
import api from '../../services/api';
import toast from 'react-hot-toast';

const JobDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const job = useSelector(selectCurrentJob);
  const loading = useSelector(selectJobsLoading);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const [applying, setApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [generatingCL, setGeneratingCL] = useState(false);

  useEffect(() => { dispatch(fetchJob(id)); }, [id]);

  if (loading || !job) {
    return (
      <div className="page-container py-12 animate-pulse">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-8 space-y-4">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
            <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
          <div className="card p-6 space-y-3">
            <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        </div>
      </div>
    );
  }

  const isExpired = new Date(job.applicationDeadline) < new Date();
  const canApply = isAuthenticated && user?.role === 'jobseeker' && !job.hasApplied && !isExpired;

  const handleGenerateCL = async () => {
    setGeneratingCL(true);
    try {
      const { data } = await api.post('/ai/generate-cover-letter', {
        jobTitle: job.title,
        companyName: job.company?.name,
        jobDescription: job.description,
        userSkills: user?.skills?.join(', '),
        experienceLevel: user?.experienceLevel,
      });
      setCoverLetter(data.data.coverLetter);
      toast.success('AI cover letter generated! ✨');
    } catch (error) {
      toast.error('Failed to generate cover letter');
    } finally {
      setGeneratingCL(false);
    }
  };

  const handleApply = async () => {
    if (!user?.resume?.url) {
      toast.error('Please upload your CV/Resume first');
      navigate('/dashboard/resume');
      return;
    }
    setApplying(true);
    try {
      await api.post('/applications', { jobId: job._id, coverLetter });
      toast.success('Application submitted successfully! 🎉');
      setShowApplyModal(false);
      dispatch(fetchJob(id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8">
      <div className="page-container">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job header */}
            <div className="card p-6">
              <div className="flex items-start gap-4">
                {job.company?.logo?.url ? (
                  <img src={job.company.logo.url} alt="" className="w-16 h-16 rounded-2xl object-cover border border-slate-100 dark:border-slate-800 flex-shrink-0" />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 flex items-center justify-center text-2xl font-bold text-primary-600 dark:text-primary-400 flex-shrink-0">
                    {job.company?.name?.[0]}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">{job.title}</h1>
                  <p className="text-primary-600 dark:text-primary-400 font-medium mt-1">{job.company?.name}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1"><FiMapPin size={14} />{job.location?.city}, {job.location?.region}</span>
                    <span className="flex items-center gap-1"><FiBriefcase size={14} />{job.jobType}</span>
                    <span className="flex items-center gap-1"><FiUsers size={14} />{job.experienceLevel}</span>
                    <span className="flex items-center gap-1"><FiClock size={14} />{timeAgo(job.publishedAt)}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <span className="badge-blue">{job.jobType}</span>
                <span className="badge-gray">{job.workMode}</span>
                {job.isUrgent && <span className="badge-red">Urgent Hire</span>}
                {job.isFeatured && <span className="badge bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300">Featured</span>}
              </div>
            </div>

            {/* Description */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">About this Role</h2>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{job.description}</p>
              </div>
            </div>

            {/* Responsibilities */}
            {job.responsibilities?.length > 0 && (
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Key Responsibilities</h2>
                <ul className="space-y-2">
                  {job.responsibilities.map((r, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                      <FiCheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Required Skills */}
            {job.requiredSkills?.length > 0 && (
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill) => (
                    <span key={skill} className="px-3 py-1.5 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm rounded-lg font-medium border border-primary-100 dark:border-primary-800/30">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Benefits */}
            {job.benefits?.length > 0 && (
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Benefits & Perks</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {job.benefits.map((b) => (
                    <div key={b} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <span className="text-green-500">✓</span>{b}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Company info */}
            {job.company && (
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">About {job.company.name}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{job.company.description}</p>
                <div className="flex flex-wrap gap-3 mt-4 text-sm text-slate-500 dark:text-slate-400">
                  {job.company.industry && <span className="flex items-center gap-1"><FiGrid size={14} /> {job.company.industry}</span>}
                  {job.company.size && <span className="flex items-center gap-1"><FiUsers size={14} /> {job.company.size} employees</span>}
                  {job.company.website && (
                    <a href={job.company.website} target="_blank" rel="noreferrer" className="text-primary-500 hover:text-primary-600 flex items-center gap-1">
                      <FiExternalLink size={12} /> Website
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Apply card */}
            <div className="card p-6 sticky top-24">
              <div className="mb-4">
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod, job.isNegotiable)}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Deadline: {new Date(job.applicationDeadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>

              {isExpired ? (
                <div className="w-full p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium text-center flex items-center justify-center gap-2">
                  <FiAlertCircle size={16} /> Application Closed
                </div>
              ) : job.hasApplied ? (
                <div className="w-full p-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl text-sm font-medium text-center flex items-center justify-center gap-2">
                  <FiCheckCircle size={16} /> Applied ✓
                </div>
              ) : !isAuthenticated ? (
                <div className="space-y-2">
                  <Link to="/login" className="btn-primary w-full py-3 text-sm text-center block">Sign In to Apply</Link>
                  <Link to="/register" className="btn-secondary w-full py-2.5 text-sm text-center block">Create Account</Link>
                </div>
              ) : user?.role !== 'jobseeker' ? (
                <p className="text-sm text-center text-slate-500 dark:text-slate-400">Only job seekers can apply</p>
              ) : (
                <button onClick={() => setShowApplyModal(true)} className="btn-primary w-full py-3 text-sm">
                  Apply Now →
                </button>
              )}

              <button onClick={handleShare} className="w-full mt-2 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <FiShare2 size={14} /> Share Job
              </button>

              <div className="border-t border-slate-100 dark:border-slate-800 mt-4 pt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Education</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{job.educationLevel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Experience</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{job.experienceLevel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Positions</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{job.numberOfPositions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Applicants</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{job.applicationCount || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Apply for {job.title}</h3>
                <button onClick={() => setShowApplyModal(false)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">✕</button>
              </div>

              {/* Resume check */}
              <div className={`p-3 rounded-xl mb-4 flex items-center gap-2 text-sm ${user?.resume?.url ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300' : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300'}`}>
                {user?.resume?.url ? (
                  <><FiCheckCircle size={16} /> Your CV: {user.resume.filename}</>
                ) : (
                  <><FiAlertCircle size={16} /> No CV uploaded. <Link to="/dashboard/resume" className="underline font-medium">Upload now</Link></>
                )}
              </div>

              {/* Cover letter */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="label">Cover Letter (Optional)</label>
                  {isAuthenticated && (
                    <button
                      onClick={handleGenerateCL}
                      disabled={generatingCL}
                      className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 font-medium disabled:opacity-50"
                    >
                      <HiSparkles size={12} className={generatingCL ? 'animate-spin' : ''} />
                      {generatingCL ? 'Generating...' : 'Generate with AI'}
                    </button>
                  )}
                </div>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={8}
                  className="input-field resize-none text-sm"
                  placeholder="Write your cover letter or use AI to generate one..."
                />
                <p className="text-xs text-slate-400 mt-1">{coverLetter.length}/3000 characters</p>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setShowApplyModal(false)} className="btn-secondary flex-1 py-3 text-sm">Cancel</button>
                <button
                  onClick={handleApply}
                  disabled={applying || !user?.resume?.url}
                  className="btn-primary flex-1 py-3 text-sm disabled:opacity-50"
                >
                  {applying ? 'Submitting...' : 'Submit Application →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetailPage;
