import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Sparkles,
  Telescope,
  PlayCircle,
  Info,
  LogOut,
  Menu,
  X,
  Shuffle,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { momentsAPI } from '../services/api';
import './Navbar.css';

export default function Navbar({ onOpenShareModal }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { connected, stats } = useSocket();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [randomLoading, setRandomLoading] = useState(false);

  const handleOneRandomStar = async () => {
    if (randomLoading) return;
    setRandomLoading(true);
    try {
      const res = await momentsAPI.random();
      if (res.moment) {
        setMobileOpen(false);
        navigate(`/sky?star=${res.moment.id}`);
      }
    } catch (err) {
      showToast(err.message || 'No stars available right now.', { type: 'error' });
    } finally {
      setRandomLoading(false);
    }
  };

  const handleShareClick = () => {
    setMobileOpen(false);
    if (onOpenShareModal) {
      onOpenShareModal();
    } else {
      navigate('/share');
    }
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    showToast('You have signed out. The sky awaits your return.', { type: 'info' });
    navigate('/');
  };

  const initials = (user?.display_name || user?.username || 'S').slice(0, 2).toUpperCase();

  return (
    <>
      <header className="starfall-nav">
        <div className="starfall-nav-inner">
          <Link to="/" className="starfall-logo" onClick={() => setMobileOpen(false)}>
            <span
              style={{
                width: 36,
                height: 36,
                borderRadius: 11,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background:
                  'linear-gradient(135deg, rgba(56,189,248,0.22), rgba(139,92,246,0.32))',
                border: '1px solid rgba(139,92,246,0.48)',
                boxShadow: '0 0 20px rgba(56,189,248,0.25)',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"
                  fill="url(#starfallCrest)"
                />
                <defs>
                  <linearGradient id="starfallCrest" x1="2" y1="2" x2="22" y2="22">
                    <stop stopColor="#38bdf8" />
                    <stop offset="0.5" stopColor="#c4b5fd" />
                    <stop offset="1" stopColor="#f472b6" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
            <span className="text-cosmic-gradient">STARFALL</span>
          </Link>

          <nav className="starfall-nav-links" aria-label="Primary navigation">
            <NavLink
              to="/sky"
              className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
            >
              <Telescope size={16} />
              Explore Sky
            </NavLink>
            <button type="button" className="nav-link-item" onClick={handleShareClick}>
              <Sparkles size={16} />
              Share a Moment
            </button>
            <NavLink
              to="/replay"
              className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
            >
              <PlayCircle size={16} />
              Daily Replay
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
            >
              <Info size={16} />
              About
            </NavLink>
          </nav>

          <div className="starfall-nav-actions">
            <button
              type="button"
              onClick={handleOneRandomStar}
              disabled={randomLoading}
              className="btn btn-secondary btn-sm nav-desktop-only"
              title="Discover one random star in the sky"
            >
              <Shuffle size={14} />
              One Random Star
            </button>

            <div
              className="nav-desktop-only nav-live-pill"
              title={connected ? 'Real-time sky synced' : 'Reconnecting to sky...'}
            >
              <span
                className="live-dot"
                style={{
                  background: connected ? '#34d399' : '#fbbf24',
                  boxShadow: connected ? '0 0 10px #34d399' : '0 0 10px #fbbf24',
                }}
              />
              <span className="font-mono">{stats.onlineWatchers || 1} live</span>
            </div>

            {isAuthenticated ? (
              <div className="nav-desktop-only nav-desktop-flex">
                <Link
                  to="/profile"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '5px 12px 5px 6px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(148,163,184,0.2)',
                  }}
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: user.avatar_color || '#8b5cf6',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: '#030510',
                    }}
                  >
                    {initials}
                  </span>
                  <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                    {user.display_name}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-ghost btn-sm"
                  title="Sign out"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="nav-desktop-only nav-desktop-flex">
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Sign Up
                </Link>
              </div>
            )}

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="mobile-drawer"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <NavLink
                to="/sky"
                className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Telescope size={17} />
                Explore Sky
              </NavLink>
              <button type="button" className="nav-link-item" onClick={handleShareClick}>
                <Plus size={17} />
                Share a Moment
              </button>
              <NavLink
                to="/replay"
                className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <PlayCircle size={17} />
                Daily Replay
              </NavLink>
              <NavLink
                to="/about"
                className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Info size={17} />
                About
              </NavLink>
              <button
                type="button"
                className="nav-link-item"
                onClick={handleOneRandomStar}
                disabled={randomLoading}
              >
                <Shuffle size={17} />
                One Random Star
              </button>

              <div
                style={{
                  height: 1,
                  background: 'rgba(148,163,184,0.16)',
                  margin: '8px 0',
                }}
              />

              {isAuthenticated ? (
                <div style={{ display: 'flex', gap: 10 }}>
                  <Link
                    to="/profile"
                    className="btn btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => setMobileOpen(false)}
                  >
                    {user.display_name} — Profile
                  </Link>
                  <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 10 }}>
                  <Link
                    to="/login"
                    className="btn btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => setMobileOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
