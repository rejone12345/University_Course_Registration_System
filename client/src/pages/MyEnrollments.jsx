import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import * as enrollmentService from '../services/enrollmentService';

const MyEnrollments = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const fetchEnrollments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await enrollmentService.getMyEnrollments();
      setEnrollments(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch your enrollments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnrollments();
  }, [fetchEnrollments]);

  const handleDrop = async (enrollmentId) => {
    setActionMsg('');
    try {
      await enrollmentService.drop(enrollmentId);
      setActionMsg('✅ Course dropped successfully.');
      fetchEnrollments();
    } catch (err) {
      setActionMsg(`❌ ${err.response?.data?.message || 'Failed to drop course.'}`);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Enrollments</h1>
        <p>Hello, {user?.name}! You are enrolled in {enrollments.length} course{enrollments.length !== 1 ? 's' : ''}.</p>
      </div>

      {actionMsg && (
        <div className={`alert ${actionMsg.startsWith('✅') ? 'alert-success' : 'alert-error'}`} id="enrollment-action-msg">
          {actionMsg}
        </div>
      )}

      {loading && <div className="loader">Loading your enrollments…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && enrollments.length === 0 && (
        <div className="empty-state">
          <p>You have not enrolled in any courses yet.</p>
          <a href="/courses" className="btn btn-primary">Browse Course Catalog</a>
        </div>
      )}

      <div className="enrollments-list">
        {enrollments.map((enrollment) => {
          const c = enrollment.course;
          return (
            <div className="enrollment-item" key={enrollment._id}>
              <div className="enrollment-info">
                <div className="enrollment-code">{c.code}</div>
                <div className="enrollment-details">
                  <h3>{c.title}</h3>
                  <p>📚 {c.department}</p>
                  <p>🗓️ {c.schedule}</p>
                  <p className="enrollment-date">
                    Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                id={`drop-enrollment-${enrollment._id}`}
                className="btn btn-danger"
                onClick={() => handleDrop(enrollment._id)}
              >
                Drop Course
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyEnrollments;
