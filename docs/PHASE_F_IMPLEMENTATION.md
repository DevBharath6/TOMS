# Phase F — RBAC Rollout & Multi-Role Foundation

Builds on Sprint 7 (`docs/SPRINT7_MULTI_USER_IMPLEMENTATION.md`, `docs/RBAC_PERMISSION_MATRIX_v1.md`).

## User model

- `roles: string[]` — optional; pre-save hook defaults to `[role]`
- API responses include `roles` via `formatUser`
- User create/update syncs `roles` when `role` changes

## Backend

- `backend/src/constants/rbac.js` — permission keys aligned with frontend
- `backend/src/middlewares/permission.middleware.js` — `authorizePermission(...perms)`
- Exported from `backend/src/middlewares/index.js` for gradual route adoption

Routes still use `authorize(roles)` today; new endpoints can use `authorizePermission` where finer control is needed.

## Frontend

- `resolveUserRoles()` / `hasPermission(user, perm)` support `roles[]`
- `usePermissions().can()` checks all roles on the user
- `PermissionGuard` on program create (more modules can follow the same pattern)
- Navigation already filters by `permission` on items (Users, Settings, Reports)

## QA

1. Super admin — Users, Settings, program create visible.
2. Operations — no Users/Settings; program create visible.
3. Sales — clients only; no program create button.
4. Create user with trainer role — `roles` in API is `["trainer"]`.

## Future

- Replace role-only `authorize()` on routes with `authorizePermission` module-by-module
- Assign multiple roles per user in Users UI (when product requires it)
