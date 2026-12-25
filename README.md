# Sunbeam Course Management System

## Project Overview

The **Sunbeam Course Management System** is a web-based application designed to simplify and streamline the management of courses, staff, schedules, daily activity logs, verification processes, and reports.

The application provides a centralized platform for administrators, course coordinators, and staff members to manage academic and training-related activities efficiently.

It helps improve transparency, accountability, staff workload monitoring, and course progress tracking.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend Development |
| Node.js | Backend Runtime Environment |
| Express.js | Backend Framework |
| MySQL | Relational Database Management |
| REST API | Communication between Frontend and Backend |

## Project Architecture

```text
             React.js
              Frontend
                 |
                 |
              REST API
                 |
                 |
         Node.js + Express.js
              Backend
                 |
                 |
           MySQL Database
```

## Main Modules

### 1. Admin / Course Coordinator Dashboard

The Admin or Course Coordinator manages the overall system configuration and operations.

**Features:**
- Add, view, update, and manage staff profiles.
- Assign roles and responsibilities to staff members.
- Create and manage courses.
- Add and manage course modules.
- Create and upload course schedules.
- Assign courses, modules, staff members, dates, and time slots.

### 2. Staff Dashboard

The Staff Dashboard allows staff members to access and manage their assigned activities.

**Features:**
- View assigned work.
- Check daily schedules.
- View course and module details.
- Manage lecture and training activities.
- Submit daily activity logs.

### 3. Daily Activity Logs Management (CRUD)

Staff members can maintain records of their daily academic and training activities.

**Features:**
- Create daily activity logs.
- View submitted logs.
- Update existing logs.
- Delete logs where permitted.
- Record topics covered during lectures.
- Maintain working hours.
- Add remarks and additional details.
- Record attendance information.

### 4. Admin Verification and Approval

Administrators can review submitted daily activity logs to ensure accuracy and accountability.

**Features:**
- View submitted staff logs.
- Review daily activity details.
- Approve submitted logs.
- Reject submitted logs.
- Add remarks during approval or rejection.
- Track pending and verified logs.

### 5. Reports and Analytics

The Reports and Analytics module provides insights into staff activities and course progress.

**Features:**
- Staff workload reports.
- Course tracking reports.
- Pending activity logs reports.
- Course completion reports.
- Generate PDF reports.
- Export reports to Excel.

## User Roles and Responsibilities

| User Role | Responsibilities |
|---|---|
| Admin / Course Coordinator | Manage staff, roles, courses, modules, schedules, log verification, and reports. |
| Staff | View assigned schedules, conduct lectures and training sessions, and maintain daily activity logs. |

## Application Workflow

1. **Staff Management:** Admin creates staff profiles and assigns appropriate roles.
2. **Course Management:** Admin creates courses and adds relevant modules.
3. **Schedule Management:** Admin creates schedules and assigns courses, modules, staff members, dates, and time slots.
4. **Staff Dashboard:** Staff members log in and view their assigned schedules and activities.
5. **Activity Execution:** Staff conduct lectures and training sessions according to the assigned schedules.
6. **Daily Log Submission:** Staff record topics covered, working hours, attendance, and remarks.
7. **Admin Verification:** Admin reviews submitted logs and approves or rejects them with appropriate remarks.
8. **Reports and Analytics:** The system provides reports related to staff workload, course progress, pending logs, and course completion.

## Database Management

**Database:** MySQL

MySQL is used to store and manage application data in a structured and relational format.

The database manages the following information:

- Staff and user information.
- User roles and permissions.
- Course details.
- Course modules.
- Staff schedules and assignments.
- Daily activity logs.
- Attendance records.
- Admin verification and approval details.
- Reports-related information.

**Note:** The database structure, tables, and relationships are based on the implemented MySQL schema.

## Key Features and Benefits

- Centralized course management.
- Efficient staff and role management.
- Organized course and module scheduling.
- Daily activity and attendance tracking.
- CRUD operations for daily logs.
- Transparent log verification and approval.
- Staff workload monitoring.
- Course progress and completion tracking.
- PDF and Excel report generation.
- Improved administrative efficiency and productivity.

## Project Objective

The primary objective of the **Sunbeam Course Management System** is to develop an organized and efficient platform for managing courses, staff assignments, schedules, daily activities, attendance, verification processes, and analytical reports.

By integrating React.js, Node.js, Express.js, and MySQL, the application provides a centralized web-based solution that simplifies administrative operations and improves the overall management of course-related activities.

## Technology Summary

**Frontend:** React.js  
**Backend:** Node.js, Express.js  
**Database:** MySQL  
**Communication:** REST API  

---

**Developed Using:** React.js | Node.js | Express.js | MySQL
