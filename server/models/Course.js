const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats is required'],
      min: [1, 'Must have at least 1 seat'],
    },
    seatsTaken: {
      type: Number,
      default: 0,
      min: 0,
    },
    schedule: {
      type: String,
      required: [true, 'Schedule is required'],
      trim: true,
    },
  },
  { timestamps: true }
);

// Virtual for available seats
courseSchema.virtual('seatsAvailable').get(function () {
  return this.totalSeats - this.seatsTaken;
});

module.exports = mongoose.model('Course', courseSchema);
