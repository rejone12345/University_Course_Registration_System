import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import CourseCatalog from './pages/CourseCatalog';
import MyEnrollments from './pages/MyEnrollments';
import AdminCourses from './pages/AdminCourses';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="main-content">
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Student-protected routes */}
            <Route
              path="/courses"
              element={
                <ProtectedRoute role="student">
                  <CourseCatalog />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-enrollments"
              element={
                <ProtectedRoute role="student">
                  <MyEnrollments />
                </ProtectedRoute>
              }
            />

            {/* Admin-protected routes */}
            <Route
              path="/admin/courses"
              element={
                <ProtectedRoute role="admin">
                  <AdminCourses />
                </ProtectedRoute>
              }
            />

            {/* Unauthorized fallback */}
            <Route
              path="/unauthorized"
              element={
                <div className="page-container">
                  <div className="empty-state">
                    <h2>403 — Access Denied</h2>
                    <p>You do not have permission to view this page.</p>
                  </div>
                </div>
              }
            />

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
