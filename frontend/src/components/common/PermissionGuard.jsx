import { usePermissions } from "@/hooks/usePermissions";

/**
 * Hides children unless the current role has the given permission(s).
 */
export default function PermissionGuard({
  permission,
  anyOf,
  children,
  fallback = null,
}) {
  const { can } = usePermissions();

  const allowed = permission
    ? can(permission)
    : anyOf?.length
      ? anyOf.some((p) => can(p))
      : true;

  if (!allowed) return fallback;
  return children;
}
