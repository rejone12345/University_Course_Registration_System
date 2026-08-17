import { useState, useEffect, useCallback } from 'react';
import CourseCard from '../components/CourseCard';
import * as courseService from '../services/courseService';
import * as enrollmentService from '../services/enrollmentService';

const CourseCatalog = () => {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]); // my enrollments
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [coursesRes, enrollmentsRes] = await Promise.all([
        courseService.getCourses(),
        enrollmentService.getMyEnrollments(),
      ]);
      setCourses(coursesRes.data);
      setEnrollments(enrollmentsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleEnroll = async (courseId) => {
    setActionMsg('');
    try {
      await enrollmentService.enroll(courseId);
      setActionMsg('✅ Successfully enrolled!');
      fetchData();
    } catch (err) {
      setActionMsg(`❌ ${err.response?.data?.message || 'Enrollment failed.'}`);
    }
  };

  const handleDrop = async (enrollmentId) => {
    setActionMsg('');
    try {
      await enrollmentService.drop(enrollmentId);
      setActionMsg('✅ Course dropped successfully.');
      fetchData();
    } catch (err) {
      setActionMsg(`❌ ${err.response?.data?.message || 'Drop failed.'}`);
    }
  };

  // Build a map of courseId -> enrollmentId for quick lookup
  const enrolledMap = enrollments.reduce((acc, e) => {
    acc[e.course._id] = e._id;
    return acc;
  }, {});

  const filtered = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Course Catalog</h1>
        <p>{courses.length} course{courses.length !== 1 ? 's' : ''} available</p>
      </div>

      <div className="search-bar">
        <input
          id="catalog-search"
          type="text"
          placeholder="Search by title, code, or department…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {actionMsg && (
        <div className={`alert ${actionMsg.startsWith('✅') ? 'alert-success' : 'alert-error'}`} id="catalog-action-msg">
          {actionMsg}
        </div>
      )}

      {loading && <div className="loader">Loading courses…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filtered.length === 0 && (
        <div className="empty-state">No courses match your search.</div>
      )}

      <div className="courses-grid">
        {filtered.map((course) => (
          <CourseCard
            key={course._id}
            course={course}
            isEnrolled={!!enrolledMap[course._id]}
            enrollmentId={enrolledMap[course._id]}
            onEnroll={handleEnroll}
            onDrop={handleDrop}
            isAdmin={false}
          />
        ))}
      </div>
    </div>
  );
};

export default CourseCatalog;
