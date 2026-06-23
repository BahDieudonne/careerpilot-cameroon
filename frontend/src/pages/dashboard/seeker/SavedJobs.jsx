// SavedJobs.jsx
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSavedJobs, selectSavedJobs } from '../../../store/slices/jobsSlice';
import { Link } from 'react-router-dom';
import JobCard from '../../../components/jobs/JobCard';
import { FiBookmark } from 'react-icons/fi';

const SavedJobs = () => {
  const dispatch = useDispatch();
  const savedJobs = useSelector(selectSavedJobs);

  useEffect(() => { dispatch(fetchSavedJobs()); }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Saved Jobs</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">{savedJobs.length} saved jobs</p>
      </div>
      {savedJobs.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <FiBookmark size={28} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">No saved jobs</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">Bookmark jobs you're interested in to review later</p>
          <Link to="/jobs" className="btn-primary inline-flex py-3 px-6 text-sm">Browse Jobs</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedJobs.map((job) => <JobCard key={job._id} job={{ ...job, isSaved: true }} />)}
        </div>
      )}
    </div>
  );
};

export default SavedJobs;
