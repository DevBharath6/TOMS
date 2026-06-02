import { useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  canAccessRoute,
  getDefaultRouteForRole,
  getNavigationForRole,
} from "@/constants/permissions";
import { hasPermission } from "@/constants/rbac";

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
    can: (permission) => hasPermission(role, permission),
    defaultRoute: getDefaultRouteForRole(role),
  };
}
