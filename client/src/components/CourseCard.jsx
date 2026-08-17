const CourseCard = ({ course, onEnroll, onDrop, enrollmentId, isEnrolled, isAdmin }) => {
  const seatsLeft = course.totalSeats - course.seatsTaken;
  const isFull = seatsLeft <= 0;

  return (
    <div className={`course-card ${isFull && !isEnrolled ? 'course-card--full' : ''}`}>
      <div className="course-card-header">
        <span className="course-code">{course.code}</span>
        <span className={`seat-badge ${isFull ? 'seat-badge--full' : 'seat-badge--open'}`}>
          {isFull ? 'Full' : `${seatsLeft} seat${seatsLeft !== 1 ? 's' : ''} left`}
        </span>
      </div>
      <h3 className="course-title">{course.title}</h3>
      <p className="course-dept">📚 {course.department}</p>
      <p className="course-schedule">🗓️ {course.schedule}</p>
      <p className="course-seats">
        {course.seatsTaken} / {course.totalSeats} enrolled
      </p>

      {!isAdmin && (
        <div className="course-card-footer">
          {isEnrolled ? (
            <button
              id={`drop-btn-${course._id}`}
              className="btn btn-danger"
              onClick={() => onDrop(enrollmentId)}
            >
              Drop Course
            </button>
          ) : (
            <button
              id={`enroll-btn-${course._id}`}
              className="btn btn-primary"
              disabled={isFull}
              onClick={() => onEnroll(course._id)}
            >
              {isFull ? 'Course Full' : 'Enroll'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default CourseCard;
