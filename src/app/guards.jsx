import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { AppLayout } from '../components/layout/AppLayout.jsx';
import AccessDeniedPage from '../pages/AccessDeniedPage.jsx';
import { getHomeForRole, isPathAllowedForRole } from '../utils/permissions.js';

// Exige conta autenticada; sem sessão, envia ao login guardando a rota pretendida.
export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

// Valida o cargo na própria rota (esconder o link no menu não basta).
export function RequireRole({ roles }) {
  const { user } = useAuth();
  return roles.includes(user.role) ? <Outlet /> : <AccessDeniedPage />;
}

// /login só para visitantes: usuário autenticado é redirecionado conforme o cargo.
export function PublicOnly({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return children;
  const from = location.state?.from;
  const target = from && isPathAllowedForRole(from.split('?')[0], user.role) ? from : getHomeForRole(user.role);
  return <Navigate to={target} replace />;
}

export function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={getHomeForRole(user.role)} replace />;
}
