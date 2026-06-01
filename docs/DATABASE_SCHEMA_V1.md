# DATABASE_SCHEMA_v1.md

Version: 1.0

Project: Training Operations Management System (TOMS)

Database: MongoDB Atlas

---

# COLLECTION: users

Purpose:

Authentication and Role Management

```js
{
  _id: ObjectId,

  firstName: String,
  lastName: String,

  email: String,
  password: String,

  role: String,

  isActive: Boolean,

  lastLogin: Date,

  createdAt: Date,
  updatedAt: Date
}
```

Role Enum

```js
[
  "super_admin",
  "operations",
  "trainer",
  "sales"
]
```

Indexes

```js
email
role
```

---

# COLLECTION: trainers

Purpose:

Trainer Information

```js
{
  _id: ObjectId,

  userId: ObjectId,

  employeeId: String,

  phone: String,

  alternatePhone: String,

  trainerType: String,

  skills: [String],

  experience: Number,

  availabilityStatus: String,

  profileImage: String,

  notes: String,

  createdAt: Date,
  updatedAt: Date
}
```

Trainer Type

```js
[
  "full_time",
  "freelancer",
  "part_time"
]
```

Availability Status

```js
[
  "available",
  "occupied",
  "leave",
  "wfh",
  "inactive"
]
```

---

# COLLECTION: clients

Purpose:

Client Information

```js
{
  _id: ObjectId,

  clientCode: String,

  clientName: String,

  location: String,

  coordinatorName: String,

  coordinatorEmail: String,

  coordinatorPhone: String,

  status: String,

  notes: String,

  createdBy: ObjectId,

  createdAt: Date,
  updatedAt: Date
}
```

Status

```js
[
  "active",
  "inactive"
]
```

---

# COLLECTION: program_templates

Purpose:

Reusable Program Templates

```js
{
  _id: ObjectId,

  templateName: String,

  skillset: String,

  durationHours: Number,

  modules: [String],

  defaultResources: [String],

  createdAt: Date,
  updatedAt: Date
}
```

---

# COLLECTION: programs

Purpose:

Central Business Entity

```js
{
  _id: ObjectId,

  programCode: String,

  clientId: ObjectId,

  programName: String,

  skillset: String,

  mode: String,

  studentCount: Number,

  startDate: Date,

  endDate: Date,

  committedHours: Number,

  completedHours: Number,

  remainingHours: Number,

  primaryTrainerId: ObjectId,

  trainerIds: [ObjectId],

  status: String,

  remarks: String,

  createdBy: ObjectId,

  createdAt: Date,
  updatedAt: Date
}
```

Mode

```js
[
  "online",
  "offline",
  "hybrid"
]
```

Status

```js
[
  "upcoming",
  "running",
  "completed",
  "paused",
  "cancelled"
]
```

---

# COLLECTION: rooms

Purpose:

Physical and Virtual Room Management

```js
{
  _id: ObjectId,

  roomCode: String,

  roomName: String,

  roomType: String,

  capacity: Number,

  location: String,

  status: String,

  description: String,

  createdAt: Date,
  updatedAt: Date
}
```

Room Type

```js
[
  "physical",
  "virtual"
]
```

Status

```js
[
  "available",
  "maintenance",
  "inactive"
]
```

---

# COLLECTION: sessions

Purpose:

Scheduling and Delivery

```js
{
  _id: ObjectId,

  sessionCode: String,

  programId: ObjectId,

  clientId: ObjectId,

  trainerId: ObjectId,

  roomId: ObjectId,

  sessionDate: Date,

  startTime: String,

  endTime: String,

  durationHours: Number,

  topicCovered: String,

  sessionMode: String,

  meetingLink: String,

  attendanceCount: Number,

  remarks: String,

  status: String,

  completedBy: ObjectId,

  completedAt: Date,

  createdAt: Date,
  updatedAt: Date
}
```

Status

```js
[
  "scheduled",
  "completed",
  "cancelled"
]
```

---

# COLLECTION: runbooks

Purpose:

Training Material Management

```js
{
  _id: ObjectId,

  programId: ObjectId,

  trainerId: ObjectId,

  title: String,

  version: String,

  fileUrl: String,

  fileType: String,

  status: String,

  approvedBy: ObjectId,

  approvedAt: Date,

  lastUpdated: Date,

  remarks: String,

  createdAt: Date,
  updatedAt: Date
}
```

Status

```js
[
  "pending",
  "approved",
  "needs_update"
]
```

---

# COLLECTION: leave_requests

Purpose:

Trainer Leave Management

```js
{
  _id: ObjectId,

  trainerId: ObjectId,

  fromDate: Date,

  toDate: Date,

  totalDays: Number,

  reason: String,

  status: String,

  approvedBy: ObjectId,

  approvedAt: Date,

  remarks: String,

  createdAt: Date
}
```

Status

```js
[
  "pending",
  "approved",
  "rejected"
]
```

---

# COLLECTION: activity_logs

Purpose:

System Auditing

```js
{
  _id: ObjectId,

  userId: ObjectId,

  action: String,

  module: String,

  entityId: ObjectId,

  entityName: String,

  metadata: Object,

  createdAt: Date
}
```

Example Actions

```js
[
  "PROGRAM_CREATED",
  "SESSION_CREATED",
  "RUNBOOK_APPROVED",
  "LEAVE_APPROVED",
  "TRAINER_ASSIGNED"
]
```

---

# COLLECTION: notifications

Phase 2

```js
{
  _id: ObjectId,

  recipientId: ObjectId,

  title: String,

  message: String,

  isRead: Boolean,

  createdAt: Date
}
```

---

# COLLECTION RELATIONSHIP SUMMARY

Client
└── Programs

Program
├── Sessions
├── Runbooks
└── Trainers

Trainer
├── Sessions
├── Runbooks
└── Leave Requests

Room
└── Sessions

User
├── Admin
├── Operations
├── Trainer
└── Sales

---

# CRITICAL BUSINESS RULES

1. Session cannot be created if trainer is unavailable.

2. Session cannot be created if room is occupied.

3. Session completion automatically updates program hours.

4. Leave approval automatically affects trainer availability.

5. Program progress is calculated from session completion.

6. Runbooks require approval workflow.

7. Every major action must create an activity log.
