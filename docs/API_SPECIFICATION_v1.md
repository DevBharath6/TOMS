# API_SPECIFICATION_v1.md

Version: 1.0

Project: Training Operations Management System (TOMS)

Backend: Node.js + Express

Authentication: JWT

Base URL:

```http
/api/v1
```

---

# API STANDARDS

## Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

---

## Error Response

```json
{
  "success": false,
  "message": "Error message",
  "errors": []
}
```

---

## Authentication Header

```http
Authorization: Bearer <jwt_token>
```

---

# AUTH MODULE

## Login

### Endpoint

```http
POST /auth/login
```

### Request

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "token": "jwt_token",
    "user": {}
  }
}
```

### Access

Public

---

## Current User

```http
GET /auth/me
```

### Access

Authenticated Users

---

## Change Password

```http
POST /auth/change-password
```

### Access

Authenticated Users

---

# USERS MODULE

## Get Users

```http
GET /users
```

### Access

Super Admin

---

## Create User

```http
POST /users
```

### Request

```json
{
  "firstName": "Venkat",
  "lastName": "Reddy",
  "email": "venkat@test.com",
  "role": "trainer"
}
```

### Access

Super Admin

---

## Update User

```http
PUT /users/:id
```

### Access

Super Admin

---

## Disable User

```http
PATCH /users/:id/status
```

### Access

Super Admin

---

# CLIENTS MODULE

## Get Clients

```http
GET /clients
```

### Query Params

```http
?page=1
&limit=10
&search=microsoft
&status=active
```

### Access

Operations
Sales
Admin

---

## Get Client By ID

```http
GET /clients/:id
```

---

## Create Client

```http
POST /clients
```

### Request

```json
{
  "clientName": "Microsoft",
  "location": "Hyderabad",
  "coordinatorName": "John",
  "coordinatorEmail": "john@test.com",
  "coordinatorPhone": "9999999999"
}
```

### Access

Operations
Sales
Admin

---

## Update Client

```http
PUT /clients/:id
```

---

## Delete Client

```http
DELETE /clients/:id
```

### Access

Admin

---

# PROGRAMS MODULE

## Get Programs

```http
GET /programs
```

### Filters

```http
?status=in_progress

?clientId=xxx

?trainerId=xxx

?search=gen ai
```

### Response

Each program includes planning fields (`deliveryUnit`, `commitmentValue`, …), progress (`completedValue`, `remainingValue`, `progressPercentage`), and `programHealth`.

---

## Get Program Details

```http
GET /programs/:id
```

Returns enriched program with normalized status, progress, health, and schedule estimates.

---

## Get Program Planner

```http
GET /programs/:id/planner
```

### Access

Operations, Admin

### Response

```json
{
  "success": true,
  "data": {
    "program": {},
    "planner": {
      "commitment": {},
      "progress": {},
      "schedule": {},
      "workingDays": {},
      "sessionFrequency": "daily",
      "dailyAllocation": 2,
      "holidays": {},
      "health": {}
    }
  }
}
```

---

## Calculate Program Plan

```http
POST /programs/calculate-plan
```

### Access

Operations, Admin

### Request

```json
{
  "deliveryUnit": "hours",
  "commitmentValue": 40,
  "dailyAllocation": 2,
  "startDate": "2026-06-01",
  "sessionFrequency": "daily",
  "workingDays": {
    "monday": true,
    "tuesday": true,
    "wednesday": true,
    "thursday": true,
    "friday": true,
    "saturday": true,
    "sunday": false
  },
  "holidayDates": [],
  "clientHolidayDates": []
}
```

### Notes

* `dailyAllocation` is **required** when `deliveryUnit` is `hours` or `days`.
* `dailyAllocation` is **not required** when `deliveryUnit` is `months`.
* Working-day checkboxes control which weekdays count; Sunday is excluded by default.

### Response

```json
{
  "success": true,
  "data": {
    "deliveryUnit": "hours",
    "commitmentValue": 40,
    "dailyAllocation": 2,
    "estimatedWorkingDays": 20,
    "estimatedCompletionDate": "2026-06-28T00:00:00.000Z",
    "endDate": "2026-06-28T00:00:00.000Z"
  }
}
```

---

## Create Program

```http
POST /programs
```

### Request

```json
{
  "programName": "Gen AI Fundamentals",
  "clientId": "...",
  "skillset": "Artificial Intelligence",
  "mode": "online",
  "studentCount": 120,
  "startDate": "2026-06-01",
  "endDate": "2026-07-15",
  "deliveryUnit": "hours",
  "commitmentValue": 40,
  "dailyAllocation": 2,
  "sessionFrequency": "daily",
  "workingDays": {
    "monday": true,
    "tuesday": true,
    "wednesday": true,
    "thursday": true,
    "friday": true,
    "saturday": true,
    "sunday": false
  },
  "primaryTrainerId": "...",
  "remarks": ""
}
```

### Planning Examples

| Type | deliveryUnit | commitmentValue | dailyAllocation |
| ---- | ------------ | ----------------- | --------------- |
| 40 Hour AI Program | hours | 40 | 2 |
| 20 Day CRT Program | days | 20 | 1 |
| 3 Month Internship | months | 3 | (optional) |

### Status Values

```json
[
  "planned",
  "in_progress",
  "on_hold",
  "delayed",
  "completed",
  "cancelled"
]
```

---

## Update Program

```http
PUT /programs/:id
```

Same body fields as create, plus `status` on update.

---

## Assign Trainer

```http
POST /programs/:id/assign-trainer
```

### Request

```json
{
  "trainerId": "..."
}
```

---

## Program Sessions

```http
GET /programs/:id/sessions
```

---

## Program Runbooks

```http
GET /programs/:id/runbooks
```

---

## Program Report

```http
GET /programs/:id/report
```

---

# TRAINERS MODULE

## Get Trainers

```http
GET /trainers
```

---

## Create Trainer

```http
POST /trainers
```

---

## Update Trainer

```http
PUT /trainers/:id
```

---

## Get Trainer Profile

```http
GET /trainers/:id
```

---

## Get Available Trainers

```http
GET /trainers/available
```

### Query

```http
?date=2026-06-01

?startTime=10:00

?endTime=12:00
```

### Purpose

Used by scheduling engine.

---

## Trainer Programs

```http
GET /trainers/:id/programs
```

---

## Trainer Sessions

```http
GET /trainers/:id/sessions
```

---

# ROOMS MODULE

## Get Rooms

```http
GET /rooms
```

### Query Params

```http
?page=1
&limit=10
&search=conference
&status=available
&roomType=physical
```

### Access

Super Admin, Operations

---

## Get Room By ID

```http
GET /rooms/:id
```

### Access

Super Admin, Operations

---

## Create Room

```http
POST /rooms
```

### Request

```json
{
  "roomName": "Conference Room A",
  "roomType": "physical",
  "capacity": 30,
  "location": "Floor 2, Hyderabad",
  "status": "available",
  "description": "Projector and whiteboard"
}
```

`roomCode` is auto-generated (e.g. `ROM-00001`).

### Access

Super Admin, Operations

---

## Update Room

```http
PUT /rooms/:id
```

### Access

Super Admin, Operations

---

## Delete Room

```http
DELETE /rooms/:id
```

### Access

Super Admin

---

## Get Available Rooms

```http
GET /rooms/available
```

### Query

```http
?date=2026-06-01

?startTime=10:00

?endTime=12:00
```

---

# SESSIONS MODULE

## Get Sessions

```http
GET /sessions
```

### Filters

```http
?trainerId=xxx

?programId=xxx

?roomId=xxx

?date=2026-06-01
```

---

## Get Session Details

```http
GET /sessions/:id
```

---

## Create Session

```http
POST /sessions
```

### Request

```json
{
  "programId": "...",
  "trainerId": "...",
  "roomId": "...",
  "sessionDate": "2026-06-01",
  "startTime": "10:00",
  "endTime": "12:00",
  "topicCovered": "Prompt Engineering",
  "meetingLink": ""
}
```

---

## Update Session

```http
PUT /sessions/:id
```

---

## Cancel Session

```http
PATCH /sessions/:id/cancel
```

---

## Complete Session

```http
POST /sessions/:id/complete
```

### Business Logic

Automatically:

* Updates Session Status
* Updates Program Hours
* Updates Activity Logs

---

## Check Availability

```http
POST /sessions/check-availability
```

### Request

```json
{
  "trainerId": "...",
  "roomId": "...",
  "date": "2026-06-01",
  "startTime": "10:00",
  "endTime": "12:00"
}
```

### Response

```json
{
  "trainerAvailable": true,
  "roomAvailable": true
}
```

---

# RUNBOOKS MODULE

Excel import, versioning, approval workflow. Approved runbooks are immutable.

## Download Template

```http
GET /runbooks/template
```

## Validate Import (Excel upload)

```http
POST /runbooks/import/validate
Content-Type: multipart/form-data
```

Returns `validRows`, `invalidRows`, `warnings` (Depends On — non-blocking), `errorReportToken`.

## Import Runbook

```http
POST /runbooks/import
```

### Body

```json
{
  "programId": "...",
  "assignedTrainerId": "...",
  "track": "Core",
  "trainingLevel": "beginner",
  "description": "",
  "reviewDate": "2026-06-10",
  "rows": []
}
```

## Get Runbooks

```http
GET /runbooks?programId=&status=&search=
```

Trainers see only runbooks where `assignedTrainerId` matches their trainer profile.

## Get Runbook / Items

```http
GET /runbooks/:id
GET /runbooks/:id/items
```

## Update Metadata (draft / in_review only)

```http
PATCH /runbooks/:id
```

## Item CRUD & Reorder (draft / in_review; ops + assigned trainer)

```http
POST   /runbooks/:id/items
PATCH  /runbooks/:id/items/:itemId
DELETE /runbooks/:id/items/:itemId
PATCH  /runbooks/:id/items/reorder
```

### Reorder body

```json
{ "orderedIds": ["itemId1", "itemId2"] }
```

## Workflow

```http
POST /runbooks/:id/submit
POST /runbooks/:id/approve    # operations, super_admin
POST /runbooks/:id/reject
POST /runbooks/:id/archive
```

---

# LEAVE REQUEST MODULE

## Get Leave Requests

```http
GET /leave-requests
```

---

## Create Leave Request

```http
POST /leave-requests
```

### Request

```json
{
  "fromDate": "2026-06-10",
  "toDate": "2026-06-12",
  "reason": "Personal Work"
}
```

---

## Approve Leave

```http
POST /leave-requests/:id/approve
```

### Business Logic

Automatically:

* Marks Leave Approved
* Updates Trainer Availability

---

## Reject Leave

```http
POST /leave-requests/:id/reject
```

---

# DASHBOARD MODULE

## Dashboard Summary

```http
GET /dashboard/summary
```

### Response

```json
{
  "activePrograms": 5,
  "todaySessions": 8,
  "availableTrainers": 3,
  "availableRooms": 4,
  "pendingRunbooks": 2,
  "pendingLeaves": 1
}
```

---

## Today's Sessions

```http
GET /dashboard/today-sessions
```

---

## Recent Activities

```http
GET /dashboard/recent-activities
```

---

# SETTINGS MODULE

## Get Organization Branding (public read)

```http
GET /settings/branding
```

Returns: `organizationName`, `logoUrl`, `primaryThemeColor` — no authentication required.

## Get Organization Settings

```http
GET /settings
```

Access: super_admin

## Update Organization Settings

```http
PUT /settings
```

Body: `organizationName`, `logoUrl`, `primaryThemeColor`, `timezone`, `defaultSessionDurationMinutes`

Access: super_admin

---

# REPORTS MODULE

## Trainer Utilization

```http
GET /reports/trainer-utilization
```

## Program Health

```http
GET /reports/program-health
```

## Session Delivery Metrics

```http
GET /reports/session-delivery
```

## Leave Statistics

```http
GET /reports/leave-statistics
```

## Program Report

```http
GET /reports/programs
```

---

## Trainer Report

```http
GET /reports/trainers
```

---

## Room Utilization Report

```http
GET /reports/rooms
```

---

## Runbook Report

```http
GET /reports/runbooks
```

---

## My Assigned Programs (Trainer)

```http
GET /programs/mine
```

---

## Leave Statistics (List module)

```http
GET /leave-requests/stats
```

---

## Calendar Layers

```http
GET /calendar/events?layer=sessions|leaves|both
```

---

# ACTIVITY LOG MODULE

## Get Activity Logs

```http
GET /activity-logs
```

### Access

Admin

Operations

---

# ROLE ACCESS MATRIX

| Module         | Admin | Operations | Trainer      | Sales |
| -------------- | ----- | ---------- | ------------ | ----- |
| Dashboard      | ✓     | ✓          | ✓            | ✓     |
| Clients        | ✓     | ✓          | ✗            | ✓     |
| Programs       | ✓     | ✓          | View Only    | ✗     |
| Trainers       | ✓     | ✓          | Self Only    | ✗     |
| Rooms          | ✓     | ✓          | View Only    | ✗     |
| Sessions       | ✓     | ✓          | Own Sessions | ✗     |
| Runbooks       | ✓     | ✓          | Own Runbooks | ✗     |
| Leave Requests | ✓     | ✓          | Own Requests | ✗     |
| Reports        | ✓     | ✓          | Limited      | ✗     |
| Users          | ✓     | ✗          | ✗            | ✗     |
| Settings       | ✓     | ✗          | ✗            | ✗     |

---

# FUTURE APIs (PHASE 2)

Notifications

```http
GET /notifications
```

WhatsApp Integration

```http
POST /notifications/whatsapp
```

Email Notifications

```http
POST /notifications/email
```

---

# FUTURE APIs (PHASE 3)

Public Sessions

```http
GET /public/sessions
```

Announcements

```http
GET /public/announcements
```

Student Portal Data

```http
GET /public/programs
```
