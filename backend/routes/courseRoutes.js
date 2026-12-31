const express = require("express");
const router = express.Router();
const { auth, allow } = require("../middlewares/authMiddleware");

const {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
} = require("../controller/courseController");

// Apply authentication to all course routes
router.use(auth);

// Create a new course
router.post("/", allow("admin"), createCourse);

// Fetch all courses
router.get("/", allow("admin", "admin"), getAllCourses);

// Fetch course by ID
router.get("/:id", allow("admin", "admin"), getCourseById);

// Update course details
router.put("/:id", allow("admin"), updateCourse);

// Delete course
router.delete("/:id", allow("admin"), deleteCourse);

module.exports = router;
