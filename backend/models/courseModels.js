const db = require("../config/db");

const COURSE_COLUMNS = `course_id, course_name, description, start_date, end_date,
    total_planned_hours, status, created_at`;

const toValues = (course) => [
    course.courseName,
    course.description,
    course.startDate,
    course.endDate,
    course.totalPlannedHours,
    course.status
];

// Create Course
const createCourse = async (course) => {
    const sql = `INSERT INTO courses
        (course_name, description, start_date, end_date, total_planned_hours, status)
        VALUES (?, ?, ?, ?, ?, ?)`;
    const [result] = await db.execute(sql, toValues(course));
    return result;
};

// Get All Courses
const getAllCourses = async () => {
    const [rows] = await db.execute(
        `SELECT ${COURSE_COLUMNS} FROM courses ORDER BY created_at DESC`
    );
    return rows;
};

// Get Course by Id
const getCourseById = async (id) => {
    const [rows] = await db.execute(
        `SELECT ${COURSE_COLUMNS} FROM courses WHERE course_id = ?`,
        [id]
    );
    return rows[0];
};

// Update Course
const updateCourse = async (id, course) => {
    const sql = `UPDATE courses SET course_name = ?, description = ?, start_date = ?,
        end_date = ?, total_planned_hours = ?, status = ? WHERE course_id = ?`;
    const [result] = await db.execute(sql, [...toValues(course), id]);
    return result;
};

// Check whether a course has modules
const hasModules = async (id) => {
    const [rows] = await db.execute(
        "SELECT module_id FROM modules WHERE course_id = ? LIMIT 1",
        [id]
    );
    return rows.length > 0;
};

// Delete Course
const deleteCourse = async (id) => {
    const [result] = await db.execute("DELETE FROM courses WHERE course_id = ?", [id]);
    return result;
};

module.exports = {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    hasModules,
    deleteCourse
};
