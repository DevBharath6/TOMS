import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { canAccessRoute, getDefaultRouteForRole } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";

/**
 * Protects routes by role.
 *
 * @param {string} route - Path from ROUTES (preferred)
 * @param {string[]} [allowedRoles] - Explicit role list (optional override)
 * @param {string} [redirectTo] - Where to send unauthorized users
 */
export default function RoleGuard({
  route,
  allowedRoles,
  redirectTo,
}) {
  const { user, isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();
  const pathToCheck = route ?? location.pathname;

  if (isInitializing) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  const role = user?.role;
  const hasAccess = allowedRoles?.length
    ? allowedRoles.includes(role)
    : canAccessRoute(role, pathToCheck);

  if (!hasAccess) {
    const fallback = redirectTo ?? getDefaultRouteForRole(role);
    return <Navigate to={fallback} replace state={{ unauthorized: pathToCheck }} />;
  }

  return <Outlet />;
}
