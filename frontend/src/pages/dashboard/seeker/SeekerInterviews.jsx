// SeekerInterviews.jsx
import { useEffect, useState } from 'react';
import api from '../../../services/api';
import { timeAgo } from '../../../utils/constants';
import { FiCalendar, FiVideo, FiPhone, FiMapPin, FiExternalLink, FiClock } from 'react-icons/fi';

const TYPE_ICONS = { Video: FiVideo, Phone: FiPhone, 'In-Person': FiMapPin };

const SeekerInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/interviews/my').then(({ data }) => setInterviews(data.data)).finally(() => setLoading(false));
  }, []);

  const upcoming = interviews.filter((i) => new Date(i.scheduledDate) >= new Date() && i.status !== 'Cancelled');
  const past = interviews.filter((i) => new Date(i.scheduledDate) < new Date() || i.status === 'Cancelled');

  const InterviewCard = ({ interview }) => {
    const Icon = TYPE_ICONS[interview.type] || FiCalendar;
    const isPast = new Date(interview.scheduledDate) < new Date();
    return (
      <div className={`card p-5 ${interview.status === 'Cancelled' ? 'opacity-60' : ''}`}>
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${isPast ? 'bg-slate-100 dark:bg-slate-800 text-slate-400' : 'bg-primary-50 dark:bg-primary-900/30 text-primary-500'}`}>
            <Icon size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="font-semibold text-slate-900 dark:text-white">{interview.job?.title}</h3>
              <span className={`badge ${interview.status === 'Scheduled' ? 'badge-blue' : interview.status === 'Completed' ? 'badge-green' : 'badge-red'}`}>
                {interview.status}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{interview.company?.name}</p>
            <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1"><FiCalendar size={11} />{new Date(interview.scheduledDate).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
              <span>{interview.type} Interview</span>
              {interview.duration && <span className="flex items-center gap-1"><FiClock size={12} /> {interview.duration} mins</span>}
            </div>
            {interview.meetingLink && interview.status === 'Scheduled' && (
              <a href={interview.meetingLink} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                <FiExternalLink size={12} /> Join Meeting Link
              </a>
            )}
            {interview.location && <p className="text-xs text-slate-400 mt-1 flex items-center gap-1"><FiMapPin size={12} /> {interview.location}</p>}
            {interview.notes && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 italic">Note: {interview.notes}</p>}
          </div>
        </div>
      </div>
    );
  };

  if (loading) return (
    <div className="space-y-3">
      {Array(3).fill(0).map((_, i) => <div key={i} className="card p-5 animate-pulse"><div className="flex gap-4"><div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800" /><div className="flex-1 space-y-2"><div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" /><div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/4" /></div></div></div>)}
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">My Interviews</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">{upcoming.length} upcoming · {past.length} past</p>
      </div>

      {interviews.length === 0 ? (
        <div className="card p-12 text-center">
          <FiCalendar size={48} className="text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">No interviews yet</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Employers will schedule interviews here when your application advances</p>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Upcoming</h2>
              <div className="space-y-3">{upcoming.map((i) => <InterviewCard key={i._id} interview={i} />)}</div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Past</h2>
              <div className="space-y-3">{past.map((i) => <InterviewCard key={i._id} interview={i} />)}</div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SeekerInterviews;
