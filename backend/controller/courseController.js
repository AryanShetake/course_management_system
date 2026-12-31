const courseModel = require("../models/courseModels");
const { success, error } = require("../utils/apiResponse");

// Allowed course statuses
const COURSE_STATUSES = [
  "upcoming",
  "ongoing",
  "completed",
];

// Helper: Validate course ID
const isValidId = (id) => {
  return /^\d+$/.test(id) && Number(id) > 0;
};

// Helper: Validate date format and actual calendar date
const isValidDate = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00Z`);

  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
};

// Helper: Shared validation for create & update
const validateCourseBody = (body, { requireStatus = false } = {}) => {
  const {
    courseName,
    description,
    startDate,
    endDate,
    totalPlannedHours,
    status,
  } = body || {};

  if (
    typeof courseName !== "string" ||
    !courseName.trim() ||
    !startDate ||
    !endDate ||
    totalPlannedHours === undefined
  ) {
    return { message: "Please provide all required course details" };
  }

  if (courseName.trim().length > 150) {
    return { message: "Invalid course name" };
  }

  if (description !== undefined && description !== null && typeof description !== "string") {
    return { message: "Description must be text" };
  }

  if (!isValidDate(startDate) || !isValidDate(endDate)) {
    return { message: "Invalid date format. Use YYYY-MM-DD" };
  }

  if (endDate < startDate) {
    return { message: "End date cannot be earlier than start date" };
  }

  if (
    !["number", "string"].includes(typeof totalPlannedHours) ||
    !Number.isFinite(Number(totalPlannedHours)) ||
    Number(totalPlannedHours) <= 0
  ) {
    return { message: "Planned hours must be greater than 0" };
  }

  let courseStatus;
  if (status !== undefined) {
    if (typeof status !== "string") {
      return { message: "Invalid course status" };
    }
    courseStatus = status.toLowerCase();
    if (!COURSE_STATUSES.includes(courseStatus)) {
      return { message: "Invalid course status" };
    }
  } else if (requireStatus) {
    return { message: "Invalid course status" };
  } else {
    courseStatus = "upcoming";
  }

  return {
    data: {
      courseName: courseName.trim(),
      description: description ?? null,
      startDate,
      endDate,
      totalPlannedHours: Number(totalPlannedHours),
      status: courseStatus,
    },
  };
};

// 1. CREATE COURSE (POST /course/add)
const createCourse = async (req, res) => {
  try {
    const { message, data } = validateCourseBody(req.body);
    if (message) {
      return res.status(400).json(error(message));
    }

    const result = await courseModel.createCourse(data);
    const course = await courseModel.getCourseById(result.insertId);

    return res.status(201).json(success(course));
  } catch (err) {
    console.error("Create Course Error:", err);
    return res.status(500).json(error("Error creating course"));
  }
};

// 2. GET ALL COURSES
const getAllCourses = async (req, res) => {
  try {
    const rows = await courseModel.getAllCourses();

    return res.status(200).json(success(rows));
  } catch (err) {
    console.error("Get All Courses Error:", err);
    return res.status(500).json(error("Error fetching courses"));
  }
};

// 3. GET COURSE BY ID
const getCourseById = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!isValidId(courseId)) {
      return res.status(400).json(error("Invalid course ID"));
    }

    const course = await courseModel.getCourseById(courseId);

    if (!course) {
      return res.status(404).json(error("Course not found"));
    }

    return res.status(200).json(success(course));
  } catch (err) {
    console.error("Get Course By ID Error:", err);
    return res.status(500).json(error("Error fetching course"));
  }
};

// 4. UPDATE COURSE
const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!isValidId(courseId)) {
      return res.status(400).json(error("Invalid course ID"));
    }

    const { message, data } = validateCourseBody(req.body, { requireStatus: true });
    if (message) {
      return res.status(400).json(error(message));
    }

    const result = await courseModel.updateCourse(courseId, data);

    if (result.affectedRows === 0) {
      return res.status(404).json(error("Course not found"));
    }

    return res
      .status(200)
      .json(success({ message: "Course updated successfully" }));
  } catch (err) {
    console.error("Update Course Error:", err);
    return res.status(500).json(error("Error updating course"));
  }
};

// 5. DELETE COURSE
const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!isValidId(courseId)) {
      return res.status(400).json(error("Invalid course ID"));
    }

    if (await courseModel.hasModules(courseId)) {
      return res
        .status(409)
        .json(error("Cannot delete course because dependent records exist"));
    }

    const result = await courseModel.deleteCourse(courseId);

    if (result.affectedRows === 0) {
      return res.status(404).json(error("Course not found"));
    }

    return res
      .status(200)
      .json(success({ message: "Course deleted successfully" }));
  } catch (err) {
    console.error("Delete Course Error:", err);

    // A course cannot be deleted if dependent records exist
    if (
      err.code === "ER_ROW_IS_REFERENCED_2" ||
      err.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res
        .status(409)
        .json(error("Cannot delete course because dependent records exist"));
    }

    return res.status(500).json(error("Error deleting course"));
  }
};

module.exports = {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
};
