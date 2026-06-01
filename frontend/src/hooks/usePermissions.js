import { useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  canAccessRoute,
  getDefaultRouteForRole,
  getNavigationForRole,
} from "@/constants/permissions";

/**
 * RBAC helpers for components and guards.
 */
export function usePermissions() {
  const { user } = useAuth();
  const role = user?.role ?? null;

  const navigation = useMemo(() => getNavigationForRole(role), [role]);

  return {
    role,
    navigation,
    canAccess: (path) => canAccessRoute(role, path),
    defaultRoute: getDefaultRouteForRole(role),
  };
}
