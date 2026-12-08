import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="site-header">
      <nav className="nav-bar" aria-label="Main navigation">
        <Link className="brand" to={user ? (role === 'doctor' ? '/doctor' : '/book-appointment') : '/login'}>
          <span className="brand-mark" aria-hidden="true">+</span>MediSlot
        </Link>
        <div className="nav-links">
          {user ? <>
            {role === 'patient' ? <>
              <NavLink to="/book-appointment">Book appointment</NavLink>
              <NavLink to="/my-appointments">My appointments</NavLink>
            </> : <NavLink to="/doctor">Doctor panel</NavLink>}
            <span className="nav-user">{user.name}</span>
            <button className="nav-button" type="button" onClick={handleLogout}>Log out</button>
          </> : <>
            <NavLink to="/login">Log in</NavLink>
            <Link className="nav-cta" to="/register">Create account</Link>
          </>}
        </div>
      </nav>
    </header>
  );
}
