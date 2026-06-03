# Phase A — Operations Blockers (Implemented)

## Program lifecycle

Statuses: `draft`, `active`, `on_hold`, `completed`, `archived` (replaces cancel).

| Action | Endpoint | Activity log |
|--------|----------|----------------|
| Activate | `PATCH /programs/:id/activate` | `activate` |
| Hold | `PATCH /programs/:id/hold` | `hold` |
| Complete | `PATCH /programs/:id/complete` | `complete` |
| Archive | `PATCH /programs/:id/archive` | `archive` |
| Restore | `PATCH /programs/:id/restore` | `restore` |

Preview: `GET /programs/:id/lifecycle-preview?action=archive`

Legacy statuses in DB map to canonical values via `backend/src/utils/programStatus.js`.

## Sessions

| Action | Endpoint | Notes |
|--------|----------|--------|
| Cancel | `PATCH /sessions/:id/cancel` | Audit fields + `cancel` log |
| Reschedule | `PATCH /sessions/:id/reschedule` | `reschedule` log |
| Archive | `PATCH /sessions/:id/archive` | `isArchived`; confirm if future sessions |
| Restore | `PATCH /sessions/:id/restore` | `restore` log |

Preview: `GET /sessions/:id/archive-preview`

## Trainers

| Action | Endpoint | Validation |
|--------|----------|------------|
| Deactivate | `PATCH /trainers/:id/deactivate` | No future sessions, active programs, pending runbooks |
| Reactivate | `PATCH /trainers/:id/reactivate` | — |

Preview: `GET /trainers/:id/deactivation-preview`

## Activity logs

Collection: `activity_logs` — `action`, `entityType`, `entityId`, `actorId`, `metadata`, `createdAt`.

Service: `backend/src/services/activityLog.service.js`

## Frontend

- `ConfirmActionDialog`, `ProgramLifecycleMenu`, `RescheduleSessionDialog`
- Programs list: Show archived filter
- Session detail: Cancel / Reschedule / Archive / Restore dialogs
- Trainer profile: Deactivate / Reactivate with blockers

## QA

See manual checks in sprint test flow: super_admin + operations on all lifecycle actions; trainer role has no destructive actions.
