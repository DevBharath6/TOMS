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

Central Business Entity — supports hours-, days-, and months-based delivery planning.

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

  // Planning
  deliveryUnit: String,
  commitmentValue: Number,
  dailyAllocation: Number,
  sessionFrequency: String,
  workingDays: {
    monday: Boolean,
    tuesday: Boolean,
    wednesday: Boolean,
    thursday: Boolean,
    friday: Boolean,
    saturday: Boolean,
    sunday: Boolean
  },

  // Future scheduling (Sprint 4+) — stored, not yet managed in UI
  holidayDates: [Date],
  clientHolidayDates: [Date],
  trainerLeaveDates: [Date],

  // Progress (auto-calculated)
  completedValue: Number,
  remainingValue: Number,
  progressPercentage: Number,

  // Schedule estimates (from planning calculator)
  estimatedCompletionDate: Date,
  estimatedWorkingDays: Number,

  // Health (auto-calculated)
  programHealth: String,

  // Legacy hour mirrors (synced when deliveryUnit is "hours")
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

Delivery Unit

```js
[
  "hours",
  "days",
  "months"
]
```

Session Frequency

```js
[
  "daily",
  "weekdays",
  "alternate_days",
  "custom"
]
```

Default Working Days

```js
{
  monday: true,
  tuesday: true,
  wednesday: true,
  thursday: true,
  friday: true,
  saturday: true,
  sunday: false
}
```

Program Health

```js
[
  "healthy",
  "at_risk",
  "delayed"
]
```

Status

```js
[
  "planned",
  "in_progress",
  "on_hold",
  "delayed",
  "completed",
  "cancelled"
]
```

Legacy Status (read compatibility only)

```js
[
  "upcoming",
  "running",
  "paused"
]
```

Indexes

```js
clientId
status
programHealth
deliveryUnit
primaryTrainerId
programName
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

Versioned training runbooks per program (Excel import + online editing). Approved versions are immutable.

```js
{
  _id: ObjectId,

  programId: ObjectId,
  programCode: String,           // denormalized from program
  assignedTrainerId: ObjectId,   // ref trainers
  track: String,                 // metadata-level track

  version: String,               // e.g. v1
  versionNumber: Number,
  ownerId: ObjectId,             // ref users
  trainingLevel: String,         // beginner | intermediate | advanced
  status: String,
  description: String,
  reviewDate: Date,
  sourceFileName: String,

  itemCount: Number,
  validRowCount: Number,
  invalidRowCount: Number,

  analytics: {
    totalTopics: Number,
    completedTopics: Number,
    pendingTopics: Number,
    skippedTopics: Number,
    movedTopics: Number,
    coveragePercentage: Number,
    expectedTotalHours: Number
  },

  submittedAt: Date,
  approvedBy: ObjectId,
  approvedAt: Date,
  rejectionRemarks: String,

  createdBy: ObjectId,
  updatedBy: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

Status

```js
["draft", "in_review", "approved", "archived", "outdated"]
```

---

# COLLECTION: runbook_items

Purpose:

Individual topics/rows within a runbook version.

```js
{
  _id: ObjectId,
  runbookId: ObjectId,
  programId: ObjectId,

  rowNumber: Number,
  sortOrder: Number,
  day: Number,
  track: String,
  module: String,
  section: String,
  topicUid: String,              // unique per runbook version
  topic: String,
  detailedSubTopics: String,
  learningOutcome: String,
  toolsSoftware: String,
  estimatedDurationHours: Number,
  sessionType: String,
  prerequisites: String,
  practiceTask: String,
  assignment: String,
  projectActivity: String,
  referenceMaterial: String,
  assignee: String,
  priority: String,              // high | medium | low
  dependsOn: String,             // Topic UID reference (warning-only on import)
  plannedDate: Date,
  actualDate: Date,
  status: String,
  remarks: String,
  sessionGenerated: Boolean,
  sessionGenerationStatus: String,
  linkedSessionId: ObjectId,

  createdAt: Date,
  updatedAt: Date
}
```

Item status

```js
["planned", "in_progress", "completed", "skipped", "moved"]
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

# COLLECTION: organization_settings

Purpose:

Single-document organization configuration (singleton `singletonKey: "default"`)

```js
{
  _id: ObjectId,
  singletonKey: String,          // always "default"
  organizationName: String,
  logoUrl: String,
  primaryThemeColor: String,     // hex e.g. #2563eb
  timezone: String,
  defaultSessionDurationMinutes: Number,
  updatedBy: ObjectId,           // ref users
  createdAt: Date,
  updatedAt: Date
}
```

---

# CRITICAL BUSINESS RULES

1. Session cannot be created if trainer is unavailable.

2. Session cannot be created if room is occupied.

3. Session completion automatically updates program hours.

4. Leave approval automatically affects trainer availability.

5. Program progress is calculated from session completion.

6. Runbooks require approval workflow.

7. Every major action must create an activity log.

8. `dailyAllocation` is required for `hours` and `days` programs; optional for `months`.

9. `completedValue`, `remainingValue`, and `progressPercentage` are derived from commitment and delivery.

10. `programHealth` is derived from schedule vs actual progress (not manually set).
