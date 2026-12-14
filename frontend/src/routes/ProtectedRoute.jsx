import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import Spinner from '../components/Spinner';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();
  const warnedRef = useRef(false);

  const unauthorizedRole =
    !loading &&
    isAuthenticated &&
    allowedRoles &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user?.role);

  useEffect(() => {
    if (unauthorizedRole && !warnedRef.current) {
      warnedRef.current = true;
      toast.error('Bạn không có quyền truy cập trang này');
    }
  }, [unauthorizedRole]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" label="Đang xác thực phiên đăng nhập..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (unauthorizedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}
