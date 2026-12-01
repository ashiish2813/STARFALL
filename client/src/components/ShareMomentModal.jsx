import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X, MapPin, Smile, Tag, User, Send, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { momentsAPI } from '../services/api';
import { MOMENT_CATEGORIES, MOMENT_MOODS } from '../services/constants';

const MAX_CHARS = 200;

export default function ShareMomentModal({ isOpen, onClose, onCreated }) {
  const { user, isAuthenticated } = useAuth();
  const { triggerLocalShootingStar } = useSocket();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Everyday Happiness');
  const [location, setLocation] = useState('');
  const [mood, setMood] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdMoment, setCreatedMoment] = useState(null);

  useEffect(() => {
    if (user?.display_name && !displayName) {
      setDisplayName(user.display_name);
    }
  }, [user, displayName]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const remaining = MAX_CHARS - content.length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = displayName.trim();
    const trimmedContent = content.trim();

    if (!trimmedName || trimmedName.length < 2) {
      setError('Please enter a display name (at least 2 characters).');
      return;
    }
    if (!trimmedContent) {
      setError('Your happy moment cannot be empty.');
      return;
    }
    if (trimmedContent.length > MAX_CHARS) {
      setError(`Moment must be ${MAX_CHARS} characters or fewer.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await momentsAPI.create({
        display_name: trimmedName,
        content: trimmedContent,
        category,
        location: location.trim(),
        mood,
      });

      setCreatedMoment(res.moment);
      triggerLocalShootingStar(res.moment);
      showToast('Your star is now shining in the shared sky!', {
        type: 'success',
        title: 'Star Launched',
      });
      setContent('');
      setLocation('');
      setMood('');
      if (onCreated) onCreated(res.moment);
    } catch (err) {
      setError(err.message || 'Unable to post your moment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setCreatedMoment(null);
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleResetAndClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 95,
          background: 'rgba(2, 4, 14, 0.78)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          overflowY: 'auto',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ type: 'spring', stiffness: 310, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-panel"
          style={{
            width: '100%',
            maxWidth: 580,
            padding: '28px 28px 26px',
            position: 'relative',
          }}
        >
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close modal"
            style={{
              position: 'absolute',
              top: 18,
              right: 18,
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(148,163,184,0.2)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={17} />
          </button>

          {!isAuthenticated ? (
            <div style={{ textAlign: 'center', padding: '18px 8px' }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  margin: '0 auto 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(139, 92, 246, 0.2)',
                  border: '1px solid rgba(139, 92, 246, 0.4)',
                }}
              >
                <Lock size={26} color="#c4b5fd" />
              </div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: 10 }}>
                Sign in to launch your star
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>
                Guests can freely explore the sky and read moments. Create a quick account or
                sign in to share your own shooting star!
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                <Link to="/login" onClick={handleResetAndClose} className="btn btn-secondary">
                  Login
                </Link>
                <Link to="/register" onClick={handleResetAndClose} className="btn btn-primary">
                  Create Free Account
                </Link>
              </div>
            </div>
          ) : createdMoment ? (
            <div style={{ textAlign: 'center', padding: '16px 8px' }}>
              <motion.div
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: '50%',
                  margin: '0 auto 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'linear-gradient(135deg, rgba(56,189,248,0.28), rgba(244,114,182,0.28))',
                  border: '1px solid rgba(251, 191, 36, 0.5)',
                  boxShadow: '0 0 36px rgba(56, 189, 248, 0.35)',
                }}
              >
                <Sparkles size={30} color="#fde68a" />
              </motion.div>
              <h2 className="text-cosmic-gradient" style={{ fontSize: '1.6rem', marginBottom: 8 }}>
                Your star is shining!
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
                Everyone watching the night sky right now just saw your shooting star streak
                across the cosmos.
              </p>
              <div
                style={{
                  padding: '14px 18px',
                  borderRadius: 14,
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(148,163,184,0.16)',
                  marginBottom: 22,
                  fontSize: '0.96rem',
                }}
              >
                “{createdMoment.content}”
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCreatedMoment(null)}
                >
                  Share Another
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const id = createdMoment.id;
                    handleResetAndClose();
                    navigate(`/sky?star=${id}`);
                  }}
                >
                  View Star in Sky
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 20 }}>
                <span className="badge-pill badge-cyan" style={{ marginBottom: 10 }}>
                  <Sparkles size={13} />
                  New Shooting Star
                </span>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Share a Happy Moment</h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Turn a bright memory from today into a living star in our shared sky.
                </p>
              </div>

              {error && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: 'rgba(244, 63, 94, 0.14)',
                    border: '1px solid rgba(244, 63, 94, 0.4)',
                    color: '#fecdd3',
                    fontSize: '0.88rem',
                    marginBottom: 16,
                  }}
                >
                  {error}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
                <div>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      marginBottom: 6,
                    }}
                  >
                    <User size={14} color="#38bdf8" />
                    Your Name or Display Name
                  </label>
                  <input
                    type="text"
                    className="cosmic-input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g., Aria Chen"
                    maxLength={40}
                    required
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 6,
                    }}
                  >
                    <label
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Your Happy Moment *
                    </label>
                    <span
                      className="font-mono"
                      style={{
                        fontSize: '0.78rem',
                        color:
                          remaining < 0
                            ? '#fb7185'
                            : remaining <= 25
                              ? '#fbbf24'
                              : 'var(--text-muted)',
                      }}
                    >
                      {content.length}/{MAX_CHARS}
                    </span>
                  </div>
                  <textarea
                    className="cosmic-textarea"
                    rows={3}
                    value={content}
                    onChange={(e) => setContent(e.target.value.slice(0, MAX_CHARS))}
                    placeholder="e.g., I finally completed my first marathon!"
                    maxLength={MAX_CHARS}
                    required
                    style={{ resize: 'vertical', minHeight: 92 }}
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                    gap: 12,
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: '0.83rem',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                        marginBottom: 6,
                      }}
                    >
                      <Tag size={13} color="#a78bfa" />
                      Category (Optional)
                    </label>
                    <select
                      className="cosmic-select"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {MOMENT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: '0.83rem',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                        marginBottom: 6,
                      }}
                    >
                      <Smile size={13} color="#f472b6" />
                      Mood (Optional)
                    </label>
                    <select
                      className="cosmic-select"
                      value={mood}
                      onChange={(e) => setMood(e.target.value)}
                    >
                      <option value="">Select mood...</option>
                      {MOMENT_MOODS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: '0.83rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      marginBottom: 6,
                    }}
                  >
                    <MapPin size={13} color="#34d399" />
                    Location (Optional)
                  </label>
                  <input
                    type="text"
                    className="cosmic-input"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Seattle, WA or Under my balcony"
                    maxLength={60}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 10,
                    marginTop: 6,
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleResetAndClose}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting || !content.trim()}
                  >
                    <Send size={15} />
                    {submitting ? 'Launching Star...' : 'POST YOUR STAR'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
