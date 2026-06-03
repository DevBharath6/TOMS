import { ApiError } from "../utils/ApiError.js";
import { hasPermission, resolveUserRoles } from "../constants/rbac.js";

/**
 * Require at least one permission across the user's roles (roles[] or legacy role).
 */
export const authorizePermission = (...permissions) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required"));
    }

    const roles = resolveUserRoles(req.user);
    const allowed = permissions.some((perm) => hasPermission(roles, perm));

    if (!allowed) {
      return next(new ApiError(403, "You do not have permission to perform this action"));
    }

    return next();
  };
};
