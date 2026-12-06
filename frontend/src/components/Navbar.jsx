import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ isAuthenticated, onLogout }) {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleLogout = () => {
    onLogout();
    navigate('/login');
    setIsMobileMenuOpen(false);
    setOpenDropdown(null);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    setOpenDropdown(null);
  };

  const closeMenus = () => {
    setIsMobileMenuOpen(false);
    setOpenDropdown(null);
  };

  const toggleDropdown = (name) => {
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  return (
    <nav className="navbar" ref={navRef}>
      <Link to="/" className="brand" onClick={closeMenus}>🎯 Career Advisor</Link>
      <button className="mobile-menu-btn" onClick={toggleMobileMenu} aria-label="Toggle menu">
        {isMobileMenuOpen ? '✕' : '☰'}
      </button>
      <div className={`nav-links ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        <Link to="/" onClick={closeMenus}>Home</Link>
        <Link to="/#features" onClick={closeMenus}>Features</Link>

        <div className={`nav-dropdown ${openDropdown === 'explore' ? 'open' : ''}`}>
          <button
            type="button"
            className="link-btn nav-dropdown-toggle"
            onClick={() => toggleDropdown('explore')}
            aria-expanded={openDropdown === 'explore'}
          >
            Explore ▾
          </button>
          <div className="nav-dropdown-menu">
            <Link to="/school-finder" onClick={closeMenus}>School Finder</Link>
            <Link to="/govt-residential-school-finder" onClick={closeMenus}>Govt Residential Schools</Link>
            <Link to="/college-finder" onClick={closeMenus}>College Finder</Link>
            <Link to="/aishe/college-statistics" onClick={closeMenus}>AISHE Statistics</Link>
            <Link to="/course-finder" onClick={closeMenus}>Course Finder</Link>
            <Link to="/entrance-exam-finder" onClick={closeMenus}>Entrance Exams</Link>
            <Link to="/scholarship-finder" onClick={closeMenus}>Scholarships</Link>
          </div>
        </div>

        {isAuthenticated ? (
          <>
            <div className={`nav-dropdown ${openDropdown === 'careers' ? 'open' : ''}`}>
              <button
                type="button"
                className="link-btn nav-dropdown-toggle"
                onClick={() => toggleDropdown('careers')}
                aria-expanded={openDropdown === 'careers'}
              >
                Jobs & Resume ▾
              </button>
              <div className="nav-dropdown-menu">
                <Link to="/opportunity-finder" onClick={closeMenus}>Job Finder</Link>
                <Link to="/opportunity-recommendations" onClick={closeMenus}>Job Recommendations</Link>
                <Link to="/saved-opportunities" onClick={closeMenus}>Saved Jobs</Link>
                <Link to="/application-tracker" onClick={closeMenus}>Application Tracker</Link>
                <Link to="/resume-dashboard" onClick={closeMenus}>Resume Builder</Link>
              </div>
            </div>
            <Link to="/dashboard" onClick={closeMenus}>Dashboard</Link>
            <Link to="/profile" onClick={closeMenus}>Profile</Link>
            <button className="link-btn" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/opportunity-finder" onClick={closeMenus}>Job Finder</Link>
            <Link to="/login" className="nav-btn login-btn" onClick={closeMenus}>Login</Link>
            <Link to="/register" className="nav-btn register-btn" onClick={closeMenus}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
