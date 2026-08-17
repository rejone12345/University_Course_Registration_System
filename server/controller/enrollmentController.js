const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// @desc    Enroll the current student in a course
// @route   POST /api/enrollments
// @access  Private (student)
const enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({ message: 'courseId is required' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check seat availability
    if (course.seatsTaken >= course.totalSeats) {
      return res.status(400).json({ message: 'No seats available in this course' });
    }

    // Check for duplicate enrollment
    const alreadyEnrolled = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
    });
    if (alreadyEnrolled) {
      return res.status(400).json({ message: 'You are already enrolled in this course' });
    }

    // Create enrollment and increment seatsTaken atomically
    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: courseId,
    });

    course.seatsTaken += 1;
    await course.save();

    // Populate and return the enrollment
    const populated = await enrollment.populate([
      { path: 'course', select: 'title code department totalSeats seatsTaken schedule' },
      { path: 'student', select: 'name email' },
    ]);

    res.status(201).json(populated);
  } catch (error) {
    // Handle MongoDB unique index violation (E11000)
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You are already enrolled in this course' });
    }
    res.status(500).json({ message: 'Failed to enroll in course', error: error.message });
  }
};

// @desc    Drop a course enrollment
// @route   DELETE /api/enrollments/:id
// @access  Private (student who owns the enrollment)
const dropCourse = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    // Ensure the student owns this enrollment
    if (enrollment.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to drop this enrollment' });
    }

    const course = await Course.findById(enrollment.course);
    if (course && course.seatsTaken > 0) {
      course.seatsTaken -= 1;
      await course.save();
    }

    await enrollment.deleteOne();
    res.json({ message: 'Successfully dropped the course' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to drop course', error: error.message });
  }
};

// @desc    Get current student's enrollments
// @route   GET /api/enrollments/my
// @access  Private (student)
const getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate('course', 'title code department totalSeats seatsTaken schedule')
      .sort({ enrolledAt: -1 });

    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch enrollments', error: error.message });
  }
};

module.exports = { enrollCourse, dropCourse, getMyEnrollments };
