const express = require('express');
const router = express.Router();
const {
  enrollCourse,
  dropCourse,
  getMyEnrollments,
} = require('../controllers/enrollmentController');
const { protect } = require('../middleware/authMiddleware');

// GET student's own enrollments (must come before /:id route)
router.get('/my', protect, getMyEnrollments);

// POST enroll in a course
router.post('/', protect, enrollCourse);

// DELETE drop a course
router.delete('/:id', protect, dropCourse);

module.exports = router;
