import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ allowedRole, unauthorizedTo }) {
  const { token, role } = useAuth();
  const location = useLocation();

  if (!token) return <Navigate to="/login" replace state={{ from: location }} />;
  if (allowedRole && role !== allowedRole) {
    return <Navigate to={unauthorizedTo || (role === 'doctor' ? '/doctor' : '/book-appointment')} replace />;
  }
  return <Outlet />;
}
