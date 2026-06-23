// EmployerInterviews.jsx
import { useEffect, useState } from 'react';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { FiCalendar, FiVideo, FiPhone, FiMapPin, FiEdit2, FiX, FiPlus } from 'react-icons/fi';
import { INTERVIEW_TYPES } from '../../../utils/constants';

const EmployerInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState({
    applicationId: '',
    scheduledDate: '',
    type: 'Video',
    duration: 60,
    meetingLink: '',
    location: '',
    notes: '',
  });

  useEffect(() => {
    Promise.all([
      api.get('/interviews/my').then(({ data }) => setInterviews(data.data)),
      api.get('/applications/employer/all', { params: { status: 'Shortlisted', limit: 50 } }).then(({ data }) => setApplications(data?.data || [])),
    ]).finally(() => setLoading(false));
  }, []);

  const handleSchedule = async () => {
    if (!form.applicationId || !form.scheduledDate) { toast.error('Please fill required fields'); return; }
    setScheduling(true);
    try {
      const { data } = await api.post('/interviews', form);
      setInterviews([data.data, ...interviews]);
      toast.success('Interview scheduled! Candidate notified. 📅');
      setShowModal(false);
      setForm({ applicationId: '', scheduledDate: '', type: 'Video', duration: 60, meetingLink: '', location: '', notes: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to schedule');
    } finally {
      setScheduling(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Interview Scheduler</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{interviews.length} total interviews</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary text-sm py-2.5 px-5 flex items-center gap-2">
          <FiPlus size={16} /> Schedule Interview
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="card p-5 animate-pulse h-20" />)}</div>
      ) : interviews.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-3">📅</div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">No interviews scheduled</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">Schedule interviews with shortlisted candidates</p>
          <button onClick={() => setShowModal(true)} className="btn-primary text-sm py-3 px-6">Schedule First Interview</button>
        </div>
      ) : (
        <div className="space-y-3">
          {interviews.map((iv) => {
            const isPast = new Date(iv.scheduledDate) < new Date();
            return (
              <div key={iv._id} className={`card p-5 ${isPast ? 'opacity-70' : ''}`}>
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${isPast ? 'bg-slate-100 dark:bg-slate-800 text-slate-400' : 'bg-secondary-50 dark:bg-secondary-900/30 text-secondary-500'}`}>
                    <FiCalendar size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-slate-900 dark:text-white">{iv.candidate?.fullName}</h3>
                      <span className={`badge ${iv.status === 'Scheduled' ? 'badge-blue' : iv.status === 'Completed' ? 'badge-green' : 'badge-red'}`}>{iv.status}</span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Applied for: {iv.job?.title}</p>
                    <div className="flex flex-wrap gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>{new Date(iv.scheduledDate).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                      <span>{iv.type} · {iv.duration} mins</span>
                    </div>
                    {iv.meetingLink && (
                      <a href={iv.meetingLink} target="_blank" rel="noreferrer" className="text-xs text-primary-600 dark:text-primary-400 mt-1 block hover:underline">
                        📹 {iv.meetingLink}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Schedule Interview</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"><FiX size={16} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label">Candidate (Shortlisted) *</label>
                <select value={form.applicationId} onChange={(e) => setForm({ ...form, applicationId: e.target.value })} className="input-field text-sm">
                  <option value="">Select Candidate</option>
                  {applications.map((a) => <option key={a._id} value={a._id}>{a.applicant?.fullName} — {a.job?.title}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Date & Time *</label>
                  <input type="datetime-local" value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} className="input-field text-sm" min={new Date().toISOString().slice(0, 16)} />
                </div>
                <div>
                  <label className="label">Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field text-sm">
                    {INTERVIEW_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Duration (minutes)</label>
                <input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="input-field text-sm" min="15" max="240" step="15" />
              </div>
              {['Video', 'Phone'].includes(form.type) ? (
                <div>
                  <label className="label">Meeting Link</label>
                  <input value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} className="input-field text-sm" placeholder="Zoom, Google Meet, Teams link..." />
                </div>
              ) : (
                <div>
                  <label className="label">Location</label>
                  <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field text-sm" placeholder="Office address or location" />
                </div>
              )}
              <div>
                <label className="label">Notes for Candidate</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input-field resize-none text-sm" placeholder="Any preparation notes or what to bring..." />
              </div>
              <div className="flex gap-3 pt-1">
                <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 py-3 text-sm">Cancel</button>
                <button onClick={handleSchedule} disabled={scheduling} className="btn-primary flex-1 py-3 text-sm disabled:opacity-60">
                  {scheduling ? 'Scheduling...' : 'Schedule Interview'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployerInterviews;
