import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '@/stores/auth';
import type { Rol } from '@/lib/types';

interface Props {
  roles?: Rol[];
}

/**
 * Si no hay sesión, manda al login recordando a dónde quería ir (?next=).
 * Si hay sesión pero el rol no está permitido, lo regresa al inicio.
 */
export function RutaProtegida({ roles }: Props) {
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const location = useLocation();

  if (!token || !user) {
    const siguiente = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={'/login?next=' + siguiente} replace />;
  }

  if (roles && !roles.includes(user.rol)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
