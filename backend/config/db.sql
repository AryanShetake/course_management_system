--create database
CREATE DATABASE IF NOT EXISTS sunbeam_cms;

--use database
USE sunbeam_cms;

--create courses table
CREATE TABLE courses (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    course_name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_planned_hours DECIMAL(8, 2) NOT NULL,
    status ENUM('upcoming', 'ongoing', 'completed') NOT NULL DEFAULT 'upcoming',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_course_dates CHECK (end_date >= start_date),
    CONSTRAINT chk_course_hours CHECK (total_planned_hours > 0)
);

-- Users table 
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NULL,
    designation VARCHAR(100) NULL,
    role ENUM('admin','staff') NOT NULL DEFAULT 'staff',
    status ENUM('active','inactive') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
 
--create modules table

CREATE TABLE Modules(
    module_id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    module_name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    planned_hours DECIMAL(8, 2) NOT NULL,
    status ENUM('pending', 'in_progress', 'completed') NULL DEFAULT 'pending',
    CONSTRAINT fk_modules_course FOREIGN KEY (course_id) 
        REFERENCES courses(course_id) ON DELETE CASCADE   
);

--create shedules table

CREATE TABLE schedule(
    schedule_id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    module_id INT NOT NULL,
    staff_id INT NOT NULL,
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    session_type ENUM('lecture', 'lab', 'tutorial', 'seminar') NOT NULL,
    topic VARCHAR(255) NULL,
    status ENUM('scheduled', 'completed', 'cancelled', 'rescheduled') NULL DEFAULT 'scheduled',
    created_by INT NOT NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_schedules_course FOREIGN KEY (course_id) 
        REFERENCES courses(course_id) ON DELETE CASCADE,
    CONSTRAINT fk_schedules_module FOREIGN KEY (module_id) 
        REFERENCES modules(module_id) ON DELETE CASCADE,
    CONSTRAINT fk_schedules_staff FOREIGN KEY (staff_id) 
        REFERENCES users(user_id) ON DELETE RESTRICT,
    CONSTRAINT fk_schedules_creator FOREIGN KEY (created_by) 
        REFERENCES users(user_id) ON DELETE RESTRICT
);

-- 5. Create teaching_logs table
CREATE TABLE teaching_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    schedule_id INT NOT NULL UNIQUE,
    staff_id INT NOT NULL,
    topics_covered TEXT NOT NULL,
    actual_start_time TIME NOT NULL,
    actual_end_time TIME NOT NULL,
    hours_completed DECIMAL(5, 2) NOT NULL,
    remarks TEXT NULL,
    status ENUM('pending', 'approved', 'rejected') NULL DEFAULT 'pending',
    reviewed_by INT NULL,
    rejection_reason TEXT NULL,
    reviewed_at TIMESTAMP NULL,
    submitted_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_logs_schedule FOREIGN KEY (schedule_id) 
        REFERENCES schedules(schedule_id) ON DELETE CASCADE,
    CONSTRAINT fk_logs_staff FOREIGN KEY (staff_id) 
        REFERENCES users(user_id) ON DELETE RESTRICT,
    CONSTRAINT fk_logs_reviewer FOREIGN KEY (reviewed_by) 
        REFERENCES users(user_id) ON DELETE SET NULL
);
































