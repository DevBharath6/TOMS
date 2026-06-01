# PROJECT_STRUCTURE_v1.md

Version: 1.0

Project: Training Operations Management System (TOMS)

Status: Development Blueprint

---

# Project Development Philosophy

Development should happen module-by-module.

Never build everything simultaneously.

Recommended order:

1. Authentication
2. Layout System
3. Users
4. Clients
5. Programs
6. Trainers
7. Rooms
8. Sessions
9. Calendar
10. Runbooks
11. Leave Requests
12. Reports

---

# MODULE DEPENDENCY MAP

```text
Authentication
      ↓
Users
      ↓
Clients
      ↓
Programs
      ↓
Trainers
      ↓
Rooms
      ↓
Sessions
      ↓
Calendar
      ↓
Runbooks
      ↓
Leaves
      ↓
Reports
```

---

# MODULE 1

AUTHENTICATION

Collection:

users

Frontend Pages:

```text
/login
/change-password
```

Backend APIs:

```text
POST /auth/login
POST /auth/change-password
GET  /auth/me
```

Roles:

```text
All Users
```

Status:

```text
Sprint 1
```

---

# MODULE 2

LAYOUT SYSTEM

Frontend Components:

```text
Sidebar
Navbar
Breadcrumb
ProtectedRoute
RoleGuard
```

Pages:

```text
Dashboard Layout
Trainer Layout
Auth Layout
```

Status:

```text
Sprint 1
```

---

# MODULE 3

USERS

Collection:

users

Frontend:

```text
Users List
Create User
Edit User
```

APIs:

```text
GET /users

POST /users

PUT /users/:id
```

Roles:

```text
Admin Only
```

Status:

```text
Sprint 1
```

---

# MODULE 4

CLIENTS

Collection:

clients

Frontend:

```text
Clients List

Create Client

Client Details

Edit Client
```

APIs:

```text
GET /clients

POST /clients

GET /clients/:id

PUT /clients/:id
```

Roles:

```text
Admin
Operations
Sales
```

Status:

```text
Sprint 2
```

---

# MODULE 5

PROGRAMS

Collection:

programs

Frontend:

```text
Programs List

Create Program

Program Details

Program Reports
```

APIs:

```text
GET /programs

POST /programs

GET /programs/:id

PUT /programs/:id
```

Roles:

```text
Admin
Operations
```

Status:

```text
Sprint 2
```

---

# MODULE 6

TRAINERS

Collections:

```text
users
trainers
```

Frontend:

```text
Trainer List

Trainer Profile

Availability

Assigned Programs
```

APIs:

```text
GET /trainers

POST /trainers

GET /trainers/:id

PUT /trainers/:id
```

Roles:

```text
Admin
Operations
Trainer(Self)
```

Status:

```text
Sprint 3
```

---

# MODULE 7

ROOMS

Collection:

rooms

Frontend:

```text
Room List

Room Details

Room Availability
```

APIs:

```text
GET /rooms

POST /rooms

PUT /rooms/:id
```

Roles:

```text
Admin
Operations
```

Status:

```text
Sprint 3
```

---

# MODULE 8

SESSIONS

Collection:

sessions

Frontend:

```text
Sessions List

Create Session

Session Details

Session Completion
```

APIs:

```text
GET /sessions

POST /sessions

PUT /sessions/:id

POST /sessions/:id/complete
```

Roles:

```text
Admin
Operations
Trainer(Self)
```

Status:

```text
Sprint 4
```

---

# MODULE 9

CALENDAR

Collections:

```text
sessions
rooms
trainers
```

Frontend:

```text
Day View

Week View

Month View

Trainer Calendar

Room Calendar
```

APIs:

```text
GET /sessions
```

Roles:

```text
Admin
Operations
Trainer
```

Status:

```text
Sprint 4
```

---

# MODULE 10

RUNBOOKS

Collection:

runbooks

Frontend:

```text
Runbook List

Upload Runbook

Approval Workflow
```

APIs:

```text
GET /runbooks

POST /runbooks

POST /runbooks/:id/approve
```

Roles:

```text
Admin
Operations
Trainer
```

Status:

```text
Sprint 5
```

---

# MODULE 11

LEAVE REQUESTS

Collection:

leave_requests

Frontend:

```text
Leave List

Create Request

Approve Request
```

APIs:

```text
GET /leave-requests

POST /leave-requests

POST /leave-requests/:id/approve
```

Roles:

```text
Admin
Operations
Trainer
```

Status:

```text
Sprint 5
```

---

# MODULE 12

REPORTS

Collections:

```text
programs
sessions
rooms
trainers
```

Frontend:

```text
Program Reports

Trainer Reports

Room Reports
```

APIs:

```text
GET /reports/programs

GET /reports/trainers

GET /reports/rooms
```

Roles:

```text
Admin
Operations
```

Status:

```text
Sprint 6
```

---

# DASHBOARD MAPPING

Card → Data Source

```text
Active Programs
→ programs
```

```text
Today's Sessions
→ sessions
```

```text
Available Trainers
→ trainers
```

```text
Available Rooms
→ rooms
```

```text
Pending Runbooks
→ runbooks
```

```text
Pending Leaves
→ leave_requests
```

---

# FUTURE MODULES

PHASE 2

```text
Notifications

Email Service

WhatsApp Service

Activity Center
```

---

PHASE 3

```text
Student Portal

Announcements

Join Session Links

Public Programs
```

---

# DEFINITION OF MVP COMPLETION

Version 1 is complete when:

✓ Authentication works

✓ Roles work

✓ Clients managed

✓ Programs managed

✓ Trainers managed

✓ Rooms managed

✓ Sessions scheduled

✓ Calendar functional

✓ Runbooks managed

✓ Leaves managed

✓ Reports generated

✓ Dashboard operational

✓ No spreadsheet dependency for daily operations

---

# PROJECT SUCCESS METRIC

Current State:

Multiple Excel Sheets

Manual Tracking

Manual Scheduling

Manual Availability Checks

Manual Runbook Follow-up

Target State:

Single Platform

Centralized Scheduling

Automatic Availability Validation

Runbook Tracking

Program Progress Tracking

Operational Visibility

Reporting Dashboard
