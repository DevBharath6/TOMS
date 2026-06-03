# Phase I — Student Domain

## Database

**Collection:** `students` (`Student.model.js`)

Hierarchy: **Client → Students** (optional `programId`).

| Field | Type | Notes |
|-------|------|--------|
| studentId | String | unique, uppercase |
| clientId | ObjectId | required, indexed |
| programId | ObjectId | optional |
| fullName | String | required |
| email, phone, whatsappNumber | String | |
| batch | String | |
| status | enum | `active`, `inactive`, `completed` |
| attendancePercentage | Number | future-ready |
| certificateStatus, placementStatus | String | future-ready |

**Indexes:** `{ clientId, status }`, `{ programId, status }`, `{ email }`, `{ fullName }`, unique `studentId`.

## API (`/api/v1/students`)

| Method | Path | Roles |
|--------|------|-------|
| GET | `/` | super_admin, operations, sales |
| GET | `/:id` | super_admin, operations, sales |
| POST | `/` | super_admin, operations |
| PUT | `/:id` | super_admin, operations |
| POST | `/import/validate` | super_admin, operations (Excel upload) |
| POST | `/import` | super_admin, operations (validated rows JSON) |

Import follows runbook pattern: validate sheet → review → commit.

## Backend files

- `backend/src/models/Student.model.js`
- `backend/src/modules/students/student.validation.js`
- `backend/src/modules/students/student.service.js`
- `backend/src/modules/students/student.controller.js`
- `backend/src/modules/students/student.routes.js`
- `backend/src/modules/students/studentExcel.parser.js`

## Frontend files

- `frontend/src/modules/students/` — list, detail, profile, import wizard, routes

## RBAC

- `STUDENTS_VIEW`, `STUDENTS_MANAGE`, `STUDENTS_IMPORT`

## Audit

Activity log: `create`, `update`, `import` on entity `student`.

## QA checklist

1. Create student under a client; link program optional.
2. Filter list by client, program, status.
3. Import Excel: validate errors, fix sheet, import batch; duplicate `studentId` rejected.
4. Sales role can view; cannot create/import.
5. Trainer role has no students nav access.
