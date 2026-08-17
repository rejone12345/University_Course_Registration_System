import { useState, useEffect, useCallback } from 'react';
import * as courseService from '../services/courseService';

const EMPTY_FORM = {
  title: '',
  code: '',
  department: '',
  totalSeats: '',
  schedule: '',
};

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null); // null = create mode
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await courseService.getCourses();
      setCourses(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const openCreate = () => {
    setEditingCourse(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (course) => {
    setEditingCourse(course);
    setForm({
      title: course.title,
      code: course.code,
      department: course.department,
      totalSeats: course.totalSeats,
      schedule: course.schedule,
    });
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCourse(null);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleChange = (e) => {
    setFormError('');
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const { title, code, department, totalSeats, schedule } = form;
    if (!title || !code || !department || !totalSeats || !schedule) {
      setFormError('All fields are required.');
      return;
    }
    if (Number(totalSeats) < 1) {
      setFormError('Total seats must be at least 1.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingCourse) {
        await courseService.updateCourse(editingCourse._id, { ...form, totalSeats: Number(totalSeats) });
        setActionMsg('✅ Course updated successfully.');
      } else {
        await courseService.createCourse({ ...form, totalSeats: Number(totalSeats) });
        setActionMsg('✅ Course created successfully.');
      }
      closeModal();
      fetchCourses();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This will remove all enrollments for this course.`)) return;
    setActionMsg('');
    try {
      await courseService.deleteCourse(id);
      setActionMsg(`✅ "${title}" deleted.`);
      fetchCourses();
    } catch (err) {
      setActionMsg(`❌ ${err.response?.data?.message || 'Delete failed.'}`);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Manage Courses</h1>
        <button id="admin-add-course-btn" className="btn btn-primary" onClick={openCreate}>
          + Add Course
        </button>
      </div>

      {actionMsg && (
        <div className={`alert ${actionMsg.startsWith('✅') ? 'alert-success' : 'alert-error'}`} id="admin-action-msg">
          {actionMsg}
        </div>
      )}

      {loading && <div className="loader">Loading courses…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && courses.length === 0 && (
        <div className="empty-state">No courses yet. Click "Add Course" to get started.</div>
      )}

      {!loading && (
        <div className="admin-table-wrapper">
          <table className="admin-table" id="admin-courses-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Title</th>
                <th>Department</th>
                <th>Schedule</th>
                <th>Seats</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course._id}>
                  <td><span className="course-code">{course.code}</span></td>
                  <td>{course.title}</td>
                  <td>{course.department}</td>
                  <td>{course.schedule}</td>
                  <td>{course.seatsTaken} / {course.totalSeats}</td>
                  <td className="table-actions">
                    <button
                      id={`edit-course-${course._id}`}
                      className="btn btn-sm btn-outline"
                      onClick={() => openEdit(course)}
                    >
                      Edit
                    </button>
                    <button
                      id={`delete-course-${course._id}`}
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(course._id, course.title)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" id="course-modal-overlay" onClick={closeModal}>
          <div className="modal" id="course-modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingCourse ? 'Edit Course' : 'Add New Course'}</h2>
            {formError && <div className="alert alert-error" id="modal-error-msg">{formError}</div>}
            <form onSubmit={handleSubmit} id="course-form">
              <div className="form-group">
                <label htmlFor="modal-title">Course Title</label>
                <input id="modal-title" type="text" name="title" value={form.title} onChange={handleChange} placeholder="Introduction to Computer Science" />
              </div>
              <div className="form-group">
                <label htmlFor="modal-code">Course Code</label>
                <input id="modal-code" type="text" name="code" value={form.code} onChange={handleChange} placeholder="CS101" />
              </div>
              <div className="form-group">
                <label htmlFor="modal-dept">Department</label>
                <input id="modal-dept" type="text" name="department" value={form.department} onChange={handleChange} placeholder="Computer Science" />
              </div>
              <div className="form-group">
                <label htmlFor="modal-seats">Total Seats</label>
                <input id="modal-seats" type="number" name="totalSeats" value={form.totalSeats} onChange={handleChange} min="1" placeholder="30" />
              </div>
              <div className="form-group">
                <label htmlFor="modal-schedule">Schedule</label>
                <input id="modal-schedule" type="text" name="schedule" value={form.schedule} onChange={handleChange} placeholder="Mon/Wed 10:00 AM – 11:30 AM" />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                <button id="modal-submit-btn" type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving…' : editingCourse ? 'Update Course' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCourses;
