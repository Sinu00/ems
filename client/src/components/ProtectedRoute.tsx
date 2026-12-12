// Guards a group of routes: must be logged in, and (optionally) have one of the given roles.
// Like [Authorize(Roles = ...)] on the client. The server enforces the same rules; this is only for UX.
import { Navigate, Outlet, useLocation } from 'react-router';
import { Loader2 } from 'lucide-react';
import { HOME_BY_ROLE, useAuth } from '@/context/AuthContext';
import type { Role } from '@/lib/types';

export function ProtectedRoute({ role }: { role?: Role }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="flex h-screen items-center justify-center text-muted-foreground">
        <Loader2 className="size-5 animate-spin" aria-label="Loading" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role && user.role !== role) {
    return <Navigate to={HOME_BY_ROLE[user.role]} replace />;
  }

  return <Outlet />;
}
