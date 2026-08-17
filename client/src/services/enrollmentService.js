import API from './api';

export const enroll = (courseId) => API.post('/enrollments', { courseId });
export const drop = (enrollmentId) => API.delete(`/enrollments/${enrollmentId}`);
export const getMyEnrollments = () => API.get('/enrollments/my');
