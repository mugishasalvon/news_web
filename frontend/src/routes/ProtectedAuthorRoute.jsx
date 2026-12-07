import { Navigate, Outlet } from 'react-router-dom';
import { useAuthorAuth } from '../context/AuthorAuthContext';

const ProtectedAuthorRoute = () => {
  const { author, loading } = useAuthorAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-600" role="status">
        Checking author session...
      </div>
    );
  }
  if (!author) return <Navigate to="/author/login" replace />;
  return <Outlet />;
};

export default ProtectedAuthorRoute;
