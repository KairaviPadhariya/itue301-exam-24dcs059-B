import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/doctorMedia';
import {
  ActivityIcon,
  CalendarIcon,
  LogOutIcon,
  MediSlotLogo,
  MenuIcon,
  StethoscopeIcon,
  UserIcon,
  XIcon,
} from './Icons';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const homeTarget = token ? (role === 'doctor' ? '/doctor' : '/book') : '/';
  const displayName = user?.name || (role === 'doctor' ? 'Doctor' : 'Patient');

  const navItems = !token
    ? [{ to: '/', label: 'Sign In', icon: <UserIcon size={16} /> }]
    : role === 'doctor'
      ? [{ to: '/doctor', label: 'Doctor Panel', icon: <ActivityIcon size={16} /> }]
      : [
          { to: '/book', label: 'Book Appointment', icon: <StethoscopeIcon size={16} /> },
          { to: '/my-appointments', label: 'My Appointments', icon: <CalendarIcon size={16} /> },
        ];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={homeTarget} className="brand" onClick={() => setMobileOpen(false)}>
          <div className="brand-mark">
            <span className="brand-mark-teal">
              <MediSlotLogo size={20} />
            </span>
          </div>
          <div className="brand-text">
            <span className="brand-name">MediSlot</span>
            <span className="brand-sub">Clinic Care Platform</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          {token ? (
            <>
              <div className="user-pill">
                <div className="user-avatar" aria-hidden="true">
                  {getInitials(displayName)}
                </div>
                <div className="user-meta">
                  <span className="user-name">{displayName}</span>
                  <span className="user-role">{role || 'patient'}</span>
                </div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                <LogOutIcon size={15} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link to="/" className="btn btn-primary btn-sm">
              Patient &amp; Doctor Portal
            </Link>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <XIcon size={20} /> : <MenuIcon size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
          {token && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: 10,
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <div className="user-pill">
                <div className="user-avatar">{getInitials(displayName)}</div>
                <div className="user-meta">
                  <span className="user-name">{displayName}</span>
                  <span className="user-role">{role || 'patient'}</span>
                </div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                <LogOutIcon size={15} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
