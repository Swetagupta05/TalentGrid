import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './BrandMark';

export function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas gap-4">
        <BrandMark size="lg" />
        <p className="text-sm font-medium text-ink-muted">Loading workspace...</p>
      </div>
    );
  }

  if (!user) {
    const isAdminRoute = location.pathname.startsWith('/admin');
    return (
      <Navigate
        to={isAdminRoute ? '/admin/login' : '/login'}
        state={{ from: location }}
        replace
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/jobs'} replace />;
  }

  return children;
}
