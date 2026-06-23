import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications, markAllRead, markNotificationRead } from '../../../store/slices/notificationsSlice';
import { selectNotifications } from '../../../store/slices/notificationsSlice';
import api from '../../../services/api';
import { timeAgo } from '../../../utils/constants';
import { FiBell, FiCheck, FiTarget, FiCalendar, FiClipboard, FiCheckCircle, FiXCircle, FiUser, FiStar, FiMail, FiClock } from 'react-icons/fi';

const TYPE_ICON_MAP = {
  job_match: { icon: FiTarget, color: 'text-primary-500 bg-primary-50 dark:bg-primary-900/30' },
  interview_scheduled: { icon: FiCalendar, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/30' },
  application_status_update: { icon: FiClipboard, color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/30' },
  job_approved: { icon: FiCheckCircle, color: 'text-green-500 bg-green-50 dark:bg-green-900/30' },
  job_rejected: { icon: FiXCircle, color: 'text-red-500 bg-red-50 dark:bg-red-900/30' },
  new_applicant: { icon: FiUser, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-900/30' },
  offer_received: { icon: FiStar, color: 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/30' },
  application_received: { icon: FiMail, color: 'text-teal-500 bg-teal-50 dark:bg-teal-900/30' },
  interview_reminder: { icon: FiClock, color: 'text-orange-500 bg-orange-50 dark:bg-orange-900/30' },
};
const DEFAULT_ICON = { icon: FiBell, color: 'text-slate-500 bg-slate-100 dark:bg-slate-800' };

const PRIORITY_COLORS = {
  urgent: 'border-l-4 border-red-400',
  high: 'border-l-4 border-orange-400',
  medium: 'border-l-4 border-primary-400',
  low: '',
};

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const notifications = useSelector(selectNotifications);

  useEffect(() => {
    dispatch(fetchNotifications({ page: 1, limit: 50 }));
  }, []);

  const handleMarkRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    dispatch(markNotificationRead(id));
  };

  const handleMarkAllRead = () => {
    dispatch(markAllRead());
  };

  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Notifications</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{unread > 0 ? `${unread} unread` : 'All caught up!'}</p>
        </div>
        {unread > 0 && (
          <button onClick={handleMarkAllRead} className="flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:underline font-medium">
            <FiCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <FiBell size={28} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">No notifications yet</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">You'll get notified about applications, interviews, and job matches here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              onClick={() => !notif.isRead && handleMarkRead(notif._id)}
              className={`card p-4 transition-all cursor-pointer hover:border-primary-200 dark:hover:border-primary-800/50 ${
                !notif.isRead ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''
              } ${PRIORITY_COLORS[notif.priority] || ''}`}
            >
              <div className="flex items-start gap-3">
                {(() => { const { icon: Icon, color } = TYPE_ICON_MAP[notif.type] || DEFAULT_ICON; return <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}><Icon size={16} /></div>; })()}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-semibold ${!notif.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                      {notif.title}
                    </p>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-slate-400">{timeAgo(notif.createdAt)}</span>
                      {!notif.isRead && <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0" />}
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{notif.message}</p>
                  {notif.actionUrl && (
                    <a
                      href={notif.actionUrl}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs text-primary-600 dark:text-primary-400 font-medium mt-1.5 inline-block hover:underline"
                    >
                      View Details →
                    </a>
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

export default NotificationsPage;
