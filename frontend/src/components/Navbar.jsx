import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import './Navbar.css';
import logo from '../assets/logo.png';

export default function Navbar() {
  const { token, userEmail, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isDashboard = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/embed');

  if (isDashboard) return null; // Dashboard has its own sidebar/header

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <div className="">
            {/* <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="url(#grad)"/>
              <path d="M2 17l10 5 10-5" stroke="url(#grad)" strokeWidth="2" fill="none"/>
              <path d="M2 12l10 5 10-5" stroke="url(#grad)" strokeWidth="2" fill="none"/>
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1"/>
                  <stop offset="100%" stopColor="#8b5cf6"/>
                </linearGradient>
              </defs>
            </svg> */}
            {/* this is new logo */}
            <img src={logo} alt="AskIt logo" width="30"></img>
            {/* new logo end */}
          </div>
          <span className="navbar-brand">Ask.it</span>
        </Link>

        <div className="navbar-links">
          <ThemeToggle variant="icon" />
          {token ? (
            <>
              <Link to="/dashboard" className="btn btn-ghost btn-sm">Dashboard</Link>
              <div className="navbar-user">
                <div className="navbar-avatar">
                  {userEmail ? userEmail[0].toUpperCase() : 'U'}
                </div>
                <button onClick={handleLogout} className="btn btn-ghost btn-sm">Logout</button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
