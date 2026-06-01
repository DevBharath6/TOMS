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
?status=running

?clientId=xxx

?trainerId=xxx
```

---

## Get Program Details

```http
GET /programs/:id
```

---

## Create Program

```http
POST /programs
```

### Request

```json
{
  "programName": "Gen AI",
  "clientId": "...",
  "skillset": "Artificial Intelligence",
  "mode": "online",
  "studentCount": 120,
  "startDate": "2026-06-01",
  "endDate": "2026-07-15",
  "committedHours": 60
}
```

---

## Update Program

```http
PUT /programs/:id
```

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

---

## Create Room

```http
POST /rooms
```

---

## Update Room

```http
PUT /rooms/:id
```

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

## Get Runbooks

```http
GET /runbooks
```

---

## Upload Runbook

```http
POST /runbooks
```

### Form Data

```http
file

title

version

programId
```

---

## Update Runbook

```http
PUT /runbooks/:id
```

---

## Approve Runbook

```http
POST /runbooks/:id/approve
```

### Access

Operations
Admin

---

## Reject Runbook

```http
POST /runbooks/:id/reject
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

# REPORTS MODULE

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
