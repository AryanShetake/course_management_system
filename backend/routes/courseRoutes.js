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
router.post("/", allow("ADMIN"), createCourse);

// Fetch all courses
router.get("/", allow("ADMIN", "STAFF"), getAllCourses);

// Fetch course by ID
router.get("/:id", allow("ADMIN", "STAFF"), getCourseById);

// Update course details
router.put("/:id", allow("ADMIN"), updateCourse);

// Delete course
router.delete("/:id", allow("ADMIN"), deleteCourse);

module.exports = router;
