import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" id="nav-brand-link">🎓 UniReg</Link>
      </div>
      <div className="navbar-links">
        {user ? (
          <>
            {user.role === 'student' && (
              <>
                <Link to="/courses" id="nav-courses-link">Course Catalog</Link>
                <Link to="/my-enrollments" id="nav-enrollments-link">My Enrollments</Link>
              </>
            )}
            {user.role === 'admin' && (
              <Link to="/admin/courses" id="nav-admin-link">Manage Courses</Link>
            )}
            <span className="navbar-user">
              {user.name} <span className="role-badge role-badge--{user.role}">[{user.role}]</span>
            </span>
            <button id="nav-logout-btn" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" id="nav-login-link">Login</Link>
            <Link to="/register" id="nav-register-link" className="btn btn-primary">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
