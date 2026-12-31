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

// Create a new course (POST /course/add)
router.post("/add", allow("admin"), createCourse);

// Fetch all courses (GET /course/all)
router.get("/all", allow("admin", "staff"), getAllCourses);

// Fetch course by ID (GET /course/:courseId)
router.get("/:courseId", allow("admin", "staff"), getCourseById);

// Update course details (PUT /course/:courseId)
router.put("/:courseId", allow("admin"), updateCourse);

// Delete course (DELETE /course/:courseId)
router.delete("/:courseId", allow("admin"), deleteCourse);

module.exports = router;
