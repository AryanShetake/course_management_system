Sunbeam Course Management System
Overview

The Sunbeam Course Management System is a web-based application designed to manage, track, verify, and report course-related activities efficiently.

It provides a centralized platform for administrators, course coordinators, and staff to manage courses, schedules, daily work logs, approvals, and reports.

Technology Stack
Technology	Purpose
React.js	Frontend Development
Node.js	Backend Runtime Environment
Express.js	Backend Framework
MySQL	Relational Database
REST API	Frontend and Backend Communication
Project Architecture
text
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

Main Modules
1. Admin / Course Coordinator

The Admin or Course Coordinator is responsible for system configuration and management.

Features:

Add and manage staff profiles.
Assign staff roles.
Add courses and modules.
Create and upload schedules.
Assign courses, modules, staff, dates, and times.
2. Staff Dashboard

The Staff Dashboard allows staff members to view and manage their assigned work.

Features:

View today's assigned work.
View schedules.
Conduct lectures and training sessions.
Add daily activity logs.
3. Daily Logs Management (CRUD)

Staff members can maintain daily work records.

Features:

Create daily logs.
View daily logs.
Update daily logs.
Delete daily logs.
Record topics covered.
Record hours worked.
Add remarks.
Maintain attendance records.
4. Admin Verification

Administrators review submitted daily logs to ensure proper tracking and accountability.

Features:

Review staff daily logs.
Approve submitted logs.
Reject submitted logs.
Provide remarks during approval or rejection.
5. Reports & Analytics

The Reports & Analytics module provides information about staff workload and course progress.

Features:

Staff workload reports.
Course tracking reports.
Pending logs reports.
Course completion reports.
Generate PDF reports.
Generate Excel reports.
User Roles
Role	Responsibilities
Admin / Course Coordinator	Staff management, course management, scheduling, log verification, and reporting
Staff	View assigned schedules, conduct lectures/training, and maintain daily logs
Application Workflow
Add Staff: Admin creates staff profiles and assigns roles.
Add Courses: Admin adds courses and their modules.
Create Schedule: Admin uploads schedules and assigns courses, modules, staff, dates, and times.
Staff Dashboard: Staff members view their assigned schedules and daily work.
Perform Assigned Work: Staff conduct lectures and training sessions.
Add Daily Logs: Staff record topics covered, hours, remarks, and attendance.
Admin Verification: Admin reviews and approves or rejects submitted logs with remarks.
Reports & Analytics: The system generates workload, course tracking, pending logs, and completion reports.
Database

Database Management System: MySQL

MySQL is used to store and manage application data, including:

Staff information
User roles
Course details
Course modules
Staff schedules
Daily activity logs
Attendance records
Admin verification details
Reports-related information

Note: The exact database tables and relationships depend on the implemented database schema.

Key Benefits
Centralized course management.
Efficient staff and schedule management.
Daily activity tracking.
Transparent log approval process.
Improved staff workload monitoring.
Course progress and completion tracking.
PDF and Excel report generation.
Better administrative control and productivity.
Project Objective

The main objective of the Sunbeam Course Management System is to provide an efficient and organized environment for managing courses, staff assignments, schedules, daily activities, verification processes, and analytical reports.

The system uses React.js, Node.js, Express.js, and MySQL to provide a structured web-based course management solution.

Developed Using: React.js | Node.js | Express.js | MySQL
