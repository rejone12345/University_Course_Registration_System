const Course = require('../models/Course');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Private (any logged-in user)
const getCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch courses', error: error.message });
  }
};

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private/Admin
const createCourse = async (req, res) => {
  try {
    const { title, code, department, totalSeats, schedule } = req.body;

    if (!title || !code || !department || !totalSeats || !schedule) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const courseExists = await Course.findOne({ code: code.toUpperCase() });
    if (courseExists) {
      return res.status(400).json({ message: `Course with code ${code.toUpperCase()} already exists` });
    }

    const course = await Course.create({ title, code, department, totalSeats, schedule });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create course', error: error.message });
  }
};

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private/Admin
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const { title, code, department, totalSeats, schedule } = req.body;

    // Prevent reducing totalSeats below seatsTaken
    if (totalSeats !== undefined && Number(totalSeats) < course.seatsTaken) {
      return res.status(400).json({
        message: `Cannot reduce total seats below current enrollment count (${course.seatsTaken})`,
      });
    }

    course.title = title ?? course.title;
    course.code = code ? code.toUpperCase() : course.code;
    course.department = department ?? course.department;
    course.totalSeats = totalSeats ?? course.totalSeats;
    course.schedule = schedule ?? course.schedule;

    const updated = await course.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update course', error: error.message });
  }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private/Admin
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Also clean up enrollments for this course
    const Enrollment = require('../models/Enrollment');
    await Enrollment.deleteMany({ course: course._id });

    await course.deleteOne();
    res.json({ message: 'Course and related enrollments deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete course', error: error.message });
  }
};

module.exports = { getCourses, createCourse, updateCourse, deleteCourse };
