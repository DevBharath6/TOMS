# FRONTEND_ARCHITECTURE_v1.md

Version: 1.0

Project: Training Operations Management System (TOMS)

Frontend Stack:

* React
* Vite
* JavaScript
* Tailwind CSS
* shadcn/ui
* React Query
* Context API

---

# Frontend Goals

The frontend should be:

* Fast
* Modular
* Scalable
* Mobile Friendly
* Easy to Maintain
* Program-Centric

The UI should feel similar to:

* Linear
* Notion
* ClickUp
* Monday

Avoid:

* Government-style portals
* Spreadsheet-looking pages
* Deep nested navigation

---

# Folder Structure

```text
src/

├── app/
│   ├── router/
│   ├── providers/
│   └── layouts/
│
├── modules/
│
│   ├── auth/
│   ├── dashboard/
│   ├── clients/
│   ├── programs/
│   ├── trainers/
│   ├── rooms/
│   ├── sessions/
│   ├── runbooks/
│   ├── leaves/
│   ├── reports/
│   └── settings/
│
├── components/
│
│   ├── common/
│   ├── forms/
│   ├── tables/
│   ├── charts/
│   ├── calendars/
│   └── loaders/
│
├── hooks/
│
├── context/
│
├── services/
│
├── utils/
│
├── constants/
│
├── assets/
│
└── main.jsx
```

---

# Module Structure

Example:

Programs Module

```text
modules/

└── programs/

    ├── pages/
    │
    ├── components/
    │
    ├── hooks/
    │
    ├── services/
    │
    ├── validations/
    │
    └── routes/
```

Every feature owns its own code.

---

# Layout Architecture

Three layouts only.

## Auth Layout

```text
/login
```

No sidebar.

---

## Admin Layout

```text
/dashboard
/programs
/clients
/trainers
```

Includes:

* Sidebar
* Header
* User Menu

---

## Trainer Layout

```text
/my-programs
/my-sessions
/my-runbooks
```

Simplified navigation.

---

# Route Structure

## Public Routes

```text
/login
```

---

## Protected Routes

```text
/dashboard

/programs
/programs/create
/programs/:id

/clients
/clients/:id

/trainers
/trainers/:id

/rooms

/calendar

/runbooks

/leaves

/reports

/settings
```

---

# Future Public Portal Routes

Phase 3

```text
/

 /sessions

 /announcements

 /programs

 /join
```

---

# React Query Strategy

React Query handles:

* Server Data
* Caching
* Refetching
* Pagination

Never store API data in Context.

Bad:

```js
Context → Clients
```

Good:

```js
React Query → Clients
```

---

# Query Keys

Dashboard

```js
["dashboard"]
```

Programs

```js
["programs"]
```

Program Details

```js
["program", id]
```

Clients

```js
["clients"]
```

Trainers

```js
["trainers"]
```

Sessions

```js
["sessions"]
```

---

# Context API Usage

Use Context only for:

Authentication

```js
AuthContext
```

Theme

```js
ThemeContext
```

Nothing else.

---

# Form Handling

Library:

```text
React Hook Form
```

Validation:

```text
Zod
```

Example:

Program Form

```js
programSchema
```

Client Form

```js
clientSchema
```

Trainer Form

```js
trainerSchema
```

---

# Page Pattern

Every page should follow:

```text
Header

Filters

Actions

Content

Pagination
```

Example:

Programs Page

```text
Programs

Search

Filter

+ Create Program

Table

Pagination
```

---

# Table Standard

Every table should support:

* Search
* Sort
* Filter
* Pagination
* Export

Used in:

* Clients
* Programs
* Trainers
* Sessions
* Runbooks

---

# Modal Strategy

Use modals for:

```text
Create Client

Create Room

Approve Leave

Assign Trainer
```

Use full pages for:

```text
Create Program

Program Details

Trainer Details
```

---

# Component Hierarchy

Global Components

```text
Sidebar

Header

Breadcrumb

SearchBar

StatusBadge
```

Reusable Components

```text
DataTable

PageHeader

StatCard

ConfirmDialog

EmptyState
```

---

# Status Colors

Running

```text
Green
```

Upcoming

```text
Blue
```

Completed

```text
Gray
```

Cancelled

```text
Red
```

Pending

```text
Yellow
```

Keep status colors consistent.

---

# Dashboard Components

```text
SummaryCards

TodaySessions

RecentActivities

PendingApprovals

CalendarWidget
```

---

# Program Detail Page

Tabs:

```text
Overview

Sessions

Runbooks

Reports
```

Never create separate pages.

Use tabs.

---

# Calendar Design

Views:

```text
Day

Week

Month
```

Filters:

```text
Trainer

Room

Program

Client
```

Calendar is one of the most important screens.

---

# Error Handling

Every API call must handle:

```text
Loading

Success

Error

Empty State
```

Never leave blank screens.

---

# Notifications

Phase 2

Top navbar:

```text
Bell Icon
```

Future notifications:

* Session Assigned
* Runbook Needs Update
* Leave Approved

---

# Mobile Strategy

Responsive first.

Priority screens:

* Trainer Dashboard
* My Sessions
* My Programs
* Runbooks

Most trainers will access from mobile.

---

# UI Principles

1. Maximum 3 clicks to reach any important action.

2. Search everywhere.

3. Never expose database terminology.

Bad:

```text
Create Session Record
```

Good:

```text
Schedule Session
```

4. Program is the center of the platform.

5. Show actions, not data structures.

---

# Version 1 Deliverables

Authentication

Dashboard

Programs

Clients

Trainers

Rooms

Calendar

Sessions

Runbooks

Leave Requests

Reports

Settings

---

# Version 2

Notifications

Email Integration

WhatsApp Integration

Advanced Reports

---

# Version 3

Student Portal

Public Sessions

Announcements

Join Links

Program Timeline
