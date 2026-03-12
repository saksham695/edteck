import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import type { UserRole } from '../../types';
import './Navbar.css';

interface NavLink {
  to: string;
  label: string;
}

const ROLE_LINKS: Record<UserRole, NavLink[]> = {
  admin: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/admin/onboard-mentor', label: 'Onboard Mentors' },
    { to: '/admin/approve-courses', label: 'Approve Courses' },
    { to: '/admin/audit-log', label: 'Audit Log' },
  ],
  mentor: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/mentor/create-course', label: 'Create Course' },
    { to: '/mentor/my-courses', label: 'My Courses' },
    { to: '/mentor/doubts', label: 'Doubts' },
  ],
  mentee: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/courses', label: 'Browse Courses' },
    { to: '/my-learning', label: 'My Learning' },
    { to: '/profile', label: 'My Profile' },
  ],
};

export function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const links = user ? ROLE_LINKS[user.role] : [];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/dashboard" className="navbar-brand">
          <div className="navbar-brand-icon">L</div>
          LearnHub
        </Link>

        <button
          type="button"
          className={`navbar-hamburger ${mobileMenuOpen ? 'open' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <span />
          <span />
          <span />
        </button>

        <div className={`navbar-nav ${mobileMenuOpen ? 'open' : ''}`}>
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`navbar-link ${location.pathname === link.to ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="navbar-right" ref={dropdownRef}>
          <button
            type="button"
            className="navbar-theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? '☀' : '🌙'}
          </button>
          <div
            className="navbar-user"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setDropdownOpen(!dropdownOpen)}
          >
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="navbar-avatar" />
            ) : (
              <div className="navbar-avatar-placeholder">{getInitials(user.name)}</div>
            )}
            <span className="navbar-user-name">{user.name}</span>
          </div>

          <div className={`navbar-dropdown ${dropdownOpen ? 'open' : ''}`}>
            <button type="button" className="navbar-dropdown-item" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
