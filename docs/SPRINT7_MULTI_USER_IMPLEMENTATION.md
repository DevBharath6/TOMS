# Sprint 7 — Multi-User, RBAC, Users, Reports & Settings

## Phase 1 — RBAC

- Permission matrix: `docs/RBAC_PERMISSION_MATRIX_v1.md`
- Constants: `frontend/src/constants/rbac.js` (`PERMISSIONS`, `ROLE_PERMISSIONS`, `hasPermission`)
- Guards: `PermissionGuard.jsx`, `usePermissions().can()`
- Navigation filtered by `permission` + `getNavigationForRole`
- Route access: `frontend/src/constants/permissions.js` (`ROUTE_ACCESS`)

## Phase 2 — User Management

**Backend** (`backend/src/modules/users/`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/users` | List users (super_admin) |
| POST | `/api/users` | Create user + temp password |
| GET | `/api/users/:id` | User detail |
| PUT | `/api/users/:id` | Update user |
| PATCH | `/api/users/:id/status` | Activate / deactivate |
| POST | `/api/users/:id/reset-password` | Reset password |

**User model fields:** `employeeId`, `phone`, `mustChangePassword`, `lastLogin`

**Frontend:** `frontend/src/modules/users/` — list, create/edit modal, details drawer

**Auth:** First login redirects to `/change-password` when `mustChangePassword` is true.

## Phase 3 — Trainer ↔ User

- Trainer API populates `linkedUser` (email, role, status, lastLogin)
- Trainer profile overview shows linked account card

## Phase 4–5 — UX & Unsaved Changes

- Shared list/empty/loading/error patterns (Sprint 6)
- `useUnsavedChangesGuard` works with `BrowserRouter` (no `useBlocker`)

## Phase 6 — Leave Management

- Statistics API, reject flow, calendar layers (Sprint 6)
- WFH: warning only in scheduling

## Phase 7 — Reports

Six tabs: Programs, Trainers, Sessions, Rooms, Runbooks, Leaves.

| Endpoint | Metrics |
|----------|---------|
| `GET /reports/programs` | Summary + program health table |
| `GET /reports/trainers` | Utilization, delivered/assigned hours |
| `GET /reports/session-delivery` | Scheduled, completed, cancelled, rescheduled |
| `GET /reports/rooms` | Occupancy %, booked/available hours |
| `GET /reports/runbooks` | Coverage %, topics |
| `GET /reports/leave-statistics` | Approved, pending, rejected |

Trainers with `reports:view` can access Reports (route + nav).

## Phase 8 — Settings

Single `OrganizationSettings` document with:

- General: organization name, timezone
- Branding: logo URL, primary theme color
- System: default session duration, calendar default view
- Notifications: session reminder hours
- Security: password min length, session timeout

Public branding: `GET /settings/branding` (applied via `OrganizationBrandingContext`).

## Phase 9 — QA Checklist

- [ ] Super admin: Users CRUD, Settings save, Reports all tabs
- [ ] Operations: no Users/Settings; full ops modules
- [ ] Trainer: My Programs, Reports, change password flow
- [ ] Sales: Clients only
- [ ] Create user (trainer role) → trainer profile + linked user
- [ ] Deactivate user → trainer linked account shows inactive
- [ ] Unsaved changes on Settings and major forms
- [ ] Restart backend after deploy for new routes
