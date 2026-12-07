import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../api/types';
import Notice from './Notice';

export default function RequireAuth({ role }: { role?: Role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="muted page-pad">Revisando tu sesión…</p>;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (role && user.role !== role) {
    return (
      <div className="page-pad">
        <Notice tone="error">Esta sección es solo para administradores.</Notice>
      </div>
    );
  }
  return <Outlet />;
}
