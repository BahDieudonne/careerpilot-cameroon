import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMe } from './store/slices/authSlice';
import { setTheme } from './store/slices/uiSlice';
import { selectIsAuthenticated, selectIsInitialized, selectUserRole } from './store/slices/authSlice';
import { selectTheme } from './store/slices/uiSlice';
import { useSocket } from './hooks/useSocket';

// Layouts
import PublicLayout from './components/layouts/PublicLayout';
import DashboardLayout from './components/layouts/DashboardLayout';
import AdminLayout from './components/layouts/AdminLayout';

// Public pages
import LandingPage from './pages/public/LandingPage';
import JobsPage from './pages/public/JobsPage';
import JobDetailPage from './pages/public/JobDetailPage';
import CompaniesPage from './pages/public/CompaniesPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Job Seeker pages
import SeekerDashboard from './pages/dashboard/seeker/SeekerDashboard';
import MyApplications from './pages/dashboard/seeker/MyApplications';
import SavedJobs from './pages/dashboard/seeker/SavedJobs';
import SeekerProfile from './pages/dashboard/seeker/SeekerProfile';
import ResumeManager from './pages/dashboard/seeker/ResumeManager';
import SeekerInterviews from './pages/dashboard/seeker/SeekerInterviews';
import AITools from './pages/dashboard/seeker/AITools';
import NotificationsPage from './pages/dashboard/shared/NotificationsPage';

// Employer pages
import EmployerDashboard from './pages/dashboard/employer/EmployerDashboard';
import PostJob from './pages/dashboard/employer/PostJob';
import ManageJobs from './pages/dashboard/employer/ManageJobs';
import Applicants from './pages/dashboard/employer/Applicants';
import CompanyProfile from './pages/dashboard/employer/CompanyProfile';
import EmployerInterviews from './pages/dashboard/employer/EmployerInterviews';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminJobs from './pages/admin/AdminJobs';
import AdminJobReview from './pages/admin/AdminJobReview';
import AdminAnalytics from './pages/admin/AdminAnalytics';

import LoadingScreen from './components/ui/LoadingScreen';
import ProtectedRoute from './components/auth/ProtectedRoute';

function App() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isInitialized = useSelector(selectIsInitialized);
  const userRole = useSelector(selectUserRole);
  const theme = useSelector(selectTheme);

  // Initialize socket
  useSocket();

  useEffect(() => {
    // Apply theme
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    dispatch(setTheme(theme));

    // Try to restore auth
    const token = localStorage.getItem('accessToken');
    if (token) {
      dispatch(getMe());
    } else {
      // Mark as initialized with no user
      dispatch({ type: 'auth/getMe/rejected' });
    }
  }, []);

  if (!isInitialized && localStorage.getItem('accessToken')) {
    return <LoadingScreen />;
  }

  const getDashboardRoute = () => {
    if (userRole === 'admin') return '/admin';
    if (userRole === 'employer') return '/employer';
    return '/dashboard';
  };

  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/:id" element={<JobDetailPage />} />
        <Route path="/companies" element={<CompaniesPage />} />
      </Route>

      {/* Auth routes */}
      <Route path="/login" element={
        isAuthenticated ? <Navigate to={getDashboardRoute()} replace /> : <LoginPage />
      } />
      <Route path="/register" element={
        isAuthenticated ? <Navigate to={getDashboardRoute()} replace /> : <RegisterPage />
      } />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

      {/* Job Seeker Dashboard */}
      <Route path="/dashboard" element={
        <ProtectedRoute allowedRoles={['jobseeker']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<SeekerDashboard />} />
        <Route path="applications" element={<MyApplications />} />
        <Route path="saved-jobs" element={<SavedJobs />} />
        <Route path="profile" element={<SeekerProfile />} />
        <Route path="resume" element={<ResumeManager />} />
        <Route path="interviews" element={<SeekerInterviews />} />
        <Route path="ai-tools" element={<AITools />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      {/* Employer Dashboard */}
      <Route path="/employer" element={
        <ProtectedRoute allowedRoles={['employer']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<EmployerDashboard />} />
        <Route path="post-job" element={<PostJob />} />
        <Route path="post-job/:id" element={<PostJob />} />
        <Route path="jobs" element={<ManageJobs />} />
        <Route path="applicants/:jobId?" element={<Applicants />} />
        <Route path="company" element={<CompanyProfile />} />
        <Route path="interviews" element={<EmployerInterviews />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      {/* Admin Dashboard */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="jobs" element={<AdminJobs />} />
        <Route path="jobs/:id/review" element={<AdminJobReview />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
