import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useDispatch, useSelector } from 'react-redux';
import { addNotification } from '../store/slices/notificationsSlice';
import { selectIsAuthenticated, selectUser } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

let socketInstance = null;

export const useSocket = () => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socketInstance) {
        socketInstance.disconnect();
        socketInstance = null;
      }
      return;
    }

    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

    socketInstance = io(SOCKET_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketInstance.on('connect', () => {
      console.log('🔌 Socket connected');
      socketInstance.emit('join', user._id);
      if (user.company) {
        socketInstance.emit('join_employer', user.company._id || user.company);
      }
    });

    socketInstance.on('notification', (notification) => {
      dispatch(addNotification(notification));

      const icons = {
        job_match: '🎯',
        interview_scheduled: '📅',
        application_status_update: '📋',
        job_approved: '✅',
        new_applicant: '👤',
        offer_received: '🎊',
      };

      const icon = icons[notification.type] || '🔔';
      toast.custom((t) => (
        <div className={`${t.visible ? 'animate-slide-in' : ''} max-w-sm w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg pointer-events-auto flex`}>
          <div className="flex-1 p-4">
            <div className="flex items-start gap-3">
              <span className="text-xl">{icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{notification.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{notification.message}</p>
              </div>
            </div>
          </div>
        </div>
      ), { duration: 5000 });
    });

    socketInstance.on('disconnect', () => {
      console.log('🔌 Socket disconnected');
    });

    return () => {
      if (socketInstance) {
        socketInstance.disconnect();
        socketInstance = null;
      }
    };
  }, [isAuthenticated, user?._id]);

  return socketInstance;
};

export const getSocket = () => socketInstance;
