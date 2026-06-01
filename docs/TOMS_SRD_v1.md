# TOMS_SRD_v1.md

# Training Operations Management System (TOMS)

Version: 1.0

Status: Planning Phase

Owner: Bharath Kumar Cheekati

---

# 1. Project Overview

## Purpose

Training Operations Management System (TOMS) is an internal platform designed to replace spreadsheet-based operations management used for handling clients, training programs, trainers, rooms, schedules, runbooks, and operational reporting.

The goal is to create a centralized system where Operations, Trainers, Sales, and Management can collaborate efficiently while reducing manual work and spreadsheet dependency.

---

# 2. Business Objectives

* Eliminate operational spreadsheets
* Centralize program management
* Track trainer availability
* Manage room allocation
* Manage session scheduling
* Track program progress automatically
* Manage runbooks and training materials
* Generate operational reports
* Improve visibility across teams
* Prepare foundation for future student portal

---

# 3. Technology Stack

## Frontend

* React
* Vite
* JavaScript
* Tailwind CSS
* shadcn/ui
* React Query
* Context API

## Backend

* Node.js
* Express.js

## Database

* MongoDB Atlas

## Authentication

* JWT Authentication

## File Storage

* Cloudinary

## Deployment

Frontend:

* Vercel

Backend:

* Render / Railway

Database:

* MongoDB Atlas

---

# 4. User Roles

## Super Admin

Permissions:

* Full access
* Manage users
* Manage roles
* Manage settings
* View all reports
* View activity logs
* Reset passwords

---

## Operations

Permissions:

* Manage clients
* Manage programs
* Assign trainers
* Schedule sessions
* Manage rooms
* Approve runbooks
* Approve leaves
* View reports

---

## Trainer

Permissions:

* View assigned programs
* View schedule
* Upload runbooks
* Complete sessions
* Request leave
* Update profile

---

## Sales

Permissions:

* Create clients
* Manage leads
* View client information

---

# 5. Core Modules

## Dashboard

Features:

* Active Programs
* Today's Sessions
* Available Trainers
* Available Rooms
* Pending Runbooks
* Pending Leave Requests
* Recent Activities

---

## Programs

Features:

* Create Program
* Edit Program
* Program Progress Tracking
* Program Reports
* Session Management
* Runbook Management

---

## Clients

Features:

* Create Client
* Edit Client
* Client History
* Client Program Tracking

---

## Trainers

Features:

* Trainer Profiles
* Skill Tracking
* Availability Tracking
* Assigned Programs
* Session History
* Leave History

---

## Resources

Features:

* Rooms
* Virtual Rooms
* Labs
* Equipment (Future)

---

## Sessions

Features:

* Create Session
* Schedule Session
* Complete Session
* Cancel Session
* Conflict Detection

---

## Runbooks

Features:

* Upload Runbook
* Version Tracking
* Approval Workflow
* Update Tracking

---

## Leave Management

Features:

* Leave Requests
* Approval Workflow
* Availability Updates

---

## Reports

Features:

* Program Reports
* Trainer Reports
* Resource Reports
* Runbook Reports

---

## Administration

Features:

* Users
* Roles
* Permissions
* Settings
* Activity Logs

---

# 6. Program-Centric Architecture

Program is the central business entity.

Relationship:

Client
→ Program
→ Session
→ Trainer
→ Room
→ Runbook

All operational activities revolve around programs.

---

# 7. Database Collections

users

clients

programs

program_templates

trainers

trainer_skills

sessions

rooms

resources

runbooks

leave_requests

activity_logs

notifications (future)

---

# 8. Session Scheduling Engine

Before creating a session, system must validate:

* Trainer Availability
* Room Availability
* Leave Status
* Program Status

Conflict Examples:

* Trainer already assigned
* Room already occupied
* Trainer on leave
* Program completed

---

# 9. Trainer Availability System

Statuses:

* Available
* Occupied
* Leave
* Work From Home
* Inactive

Availability should be calculated automatically from:

* Sessions
* Leave Requests
* Manual Overrides

---

# 10. Room Management

Room Types:

* Physical Room
* Virtual Room

Room Status:

* Available
* Occupied
* Maintenance
* Inactive

Features:

* Capacity Tracking
* Room Calendar
* Room Utilization Reports

---

# 11. Runbook Management

Features:

* Upload PDF
* Upload PPT
* Upload DOCX
* Version History
* Approval Workflow

Statuses:

* Pending
* Approved
* Needs Update

---

# 12. Reports

## Program Reports

* Active Programs
* Completed Programs
* Progress Tracking
* Hours Delivered

## Trainer Reports

* Utilization
* Sessions Conducted
* Leaves Taken

## Resource Reports

* Room Utilization
* Occupancy Metrics

---

# 13. Activity Logging

Every important action should be logged.

Examples:

* Program Created
* Trainer Assigned
* Session Scheduled
* Runbook Approved
* Leave Approved

---

# 14. Future Enhancements (Phase 2)

* Notification Center
* Email Notifications
* WhatsApp Notifications
* Advanced Analytics
* Resource Booking
* Trainer Performance Metrics

---

# 15. Student Portal (Phase 3)

Separate frontend using same backend.

No authentication initially.

Features:

* Upcoming Sessions
* Join Links
* Announcements
* Program Timeline
* Community Links
* Public Program Information

Purpose:

Provide visibility for students without replacing existing learning platforms.

---

# 16. MVP Scope (Version 1)

Included:

* Authentication
* Roles
* Dashboard
* Programs
* Clients
* Trainers
* Rooms
* Sessions
* Calendar
* Runbooks
* Leave Management
* Basic Reports

Excluded:

* Student Portal
* WhatsApp Integration
* Email Automation
* Advanced Analytics
* Mobile Application

---

# 17. Development Roadmap

Milestone 1

* Authentication
* User Management
* Layout System

Milestone 2

* Clients
* Programs

Milestone 3

* Trainers
* Rooms

Milestone 4

* Sessions
* Calendar

Milestone 5

* Runbooks
* Leave Management

Milestone 6

* Reports

Milestone 7

* Public Student Portal

---

# 18. Success Criteria

The project is considered successful when:

* Spreadsheet dependency is reduced by 80%+
* Trainer scheduling becomes centralized
* Room allocation becomes automated
* Program progress is automatically tracked
* Runbooks are managed centrally
* Reports are generated directly from the system
* Operations team can manage daily activities without relying on spreadsheets
