import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectUserRole, selectIsInitialized } from '../../store/slices/authSlice';
import LoadingScreen from '../ui/LoadingScreen';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const userRole = useSelector(selectUserRole);
  const isInitialized = useSelector(selectIsInitialized);
  const location = useLocation();

  if (!isInitialized) return <LoadingScreen />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    const redirectMap = { admin: '/admin', employer: '/employer', jobseeker: '/dashboard' };
    return <Navigate to={redirectMap[userRole] || '/'} replace />;
  }

  return children;
};

export default ProtectedRoute;
