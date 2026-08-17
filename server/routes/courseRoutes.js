const express = require('express');
const router = express.Router();
const {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// GET all courses - any logged-in user
router.get('/', protect, getCourses);

// POST create course - admin only
router.post('/', protect, adminOnly, createCourse);

// PUT update course - admin only
router.put('/:id', protect, adminOnly, updateCourse);

// DELETE delete course - admin only
router.delete('/:id', protect, adminOnly, deleteCourse);

module.exports = router;
