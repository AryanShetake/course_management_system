const express = require("express");
const db = require("../utils/dbConnection");
const { success, error } = require("../utils/apiResponse");
const { allow } = require("../middlewares/authMiddleware");

const router = express.Router();
const STATUSES = ["upcoming", "ongoing", "completed"];

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !isNaN(date) && date.toISOString().startsWith(value);
}

function validate({ courseName, startDate, endDate, totalPlannedHours, status }) {
  if (!courseName || !startDate || !endDate || totalPlannedHours === undefined)
    return "Required fields are missing";
  if (!isDate(startDate) || !isDate(endDate)) return "Dates must be YYYY-MM-DD";
  if (endDate < startDate) return "End date is before start date";
  if (!(Number(totalPlannedHours) > 0)) return "Total planned hours must be more than 0";
  if (status !== undefined && !STATUSES.includes(status))
    return "Status must be upcoming, ongoing or completed";
  return null;
}

async function findCourse(courseId) {
  const [rows] = await db.execute("SELECT * FROM courses WHERE course_id = ?", [courseId]);
  return rows[0];
}

router.post("/add", allow("ADMIN"), async (req, res) => {
  const body = req.body || {};
  const message = validate(body);
  if (message) return res.status(400).json(error(message));

  const { courseName, description, startDate, endDate, totalPlannedHours, status } = body;
  const sql = `INSERT INTO courses
    (course_name, description, start_date, end_date, total_planned_hours, status)
    VALUES (?, ?, ?, ?, ?, ?)`;
  const [result] = await db.execute(sql, [
    courseName, description ?? null, startDate, endDate, totalPlannedHours, status ?? "upcoming",
  ]);
  res.status(201).json(success(await findCourse(result.insertId)));
});

router.get("/all", allow("ADMIN", "STAFF"), async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM courses");
  res.json(success(rows));
});

router.get("/:courseId", allow("ADMIN", "STAFF"), async (req, res) => {
  const course = await findCourse(req.params.courseId);
  if (!course) return res.status(404).json(error("Course not found"));
  res.json(success(course));
});

router.put("/:courseId", allow("ADMIN"), async (req, res) => {
  const { courseId } = req.params;
  const old = await findCourse(courseId);
  if (!old) return res.status(404).json(error("Course not found"));

  const body = req.body || {};
  const message = validate(body);
  if (message) return res.status(400).json(error(message));

  const { courseName, description, startDate, endDate, totalPlannedHours, status } = body;
  const sql = `UPDATE courses SET course_name = ?, description = ?, start_date = ?,
    end_date = ?, total_planned_hours = ?, status = ? WHERE course_id = ?`;
  await db.execute(sql, [
    courseName,
    description === undefined ? old.description : description,
    startDate, endDate, totalPlannedHours,
    status ?? old.status,
    courseId,
  ]);
  res.json(success(await findCourse(courseId)));
});

router.delete("/:courseId", allow("ADMIN"), async (req, res) => {
  const { courseId } = req.params;
  if (!(await findCourse(courseId)))
    return res.status(404).json(error("Course not found"));

  const [used] = await db.execute(
    `SELECT course_id FROM modules WHERE course_id = ?
     UNION SELECT course_id FROM schedules WHERE course_id = ?`,
    [courseId, courseId]
  );
  if (used.length)
    return res.status(409).json(error("Course has modules or schedules, so it cannot be deleted"));

  await db.execute("DELETE FROM courses WHERE course_id = ?", [courseId]);
  res.json(success("Course deleted successfully"));
});

module.exports = router;
