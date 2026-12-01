import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, User, Tag, Smile, MapPin, Send, Lock, Telescope } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { momentsAPI } from '../services/api';
import { MOMENT_CATEGORIES, MOMENT_MOODS } from '../services/constants';

const MAX_CHARS = 200;

export default function SharePage() {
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

  const remaining = MAX_CHARS - content.length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = displayName.trim();
    const trimmedContent = content.trim();

    if (!trimmedName || trimmedName.length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    if (!trimmedContent) {
      setError('Moment cannot be empty.');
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
      showToast('Your shooting star just lit up the sky!', {
        type: 'success',
        title: 'Star Launched',
      });
      setContent('');
      setLocation('');
      setMood('');
    } catch (err) {
      setError(err.message || 'Unable to post your moment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 42, paddingBottom: 80 }}>
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-panel"
        style={{
          maxWidth: 640,
          margin: '0 auto',
          padding: '34px 32px',
        }}
      >
        {!isAuthenticated ? (
          <div style={{ textAlign: 'center', padding: '20px 8px' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                margin: '0 auto 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(139,92,246,0.2)',
                border: '1px solid rgba(139,92,246,0.45)',
              }}
            >
              <Lock size={28} color="#c4b5fd" />
            </div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: 10 }}>Sign in to Share a Star</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
              Join STARFALL in seconds so your moments appear in your personal constellation and
              light up the shared sky.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/login" state={{ from: '/share' }} className="btn btn-secondary">
                Login
              </Link>
              <Link to="/register" state={{ from: '/share' }} className="btn btn-primary">
                Create Free Account
              </Link>
            </div>
          </div>
        ) : createdMoment ? (
          <div style={{ textAlign: 'center', padding: '16px 8px' }}>
            <Sparkles size={40} color="#fde68a" style={{ marginBottom: 14 }} />
            <h1 className="text-cosmic-gradient" style={{ fontSize: '1.9rem', marginBottom: 10 }}>
              Star Launched Successfully!
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
              Your happy moment is now shining in the shared night sky for everyone to discover.
            </p>
            <div
              style={{
                padding: '16px 20px',
                borderRadius: 16,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(148,163,184,0.18)',
                marginBottom: 24,
                fontSize: '1.02rem',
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
                Post Another Star
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate(`/sky?star=${createdMoment.id}`)}
              >
                <Telescope size={16} />
                View My Star in Sky
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <span className="badge-pill badge-cyan" style={{ marginBottom: 12 }}>
              <Sparkles size={13} />
              Launch a Shooting Star
            </span>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 700, marginBottom: 6 }}>
              Share a Happy Moment
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
              Every submitted moment becomes a living star in STARFALL’s shared night sky.
            </p>

            {error && (
              <div
                style={{
                  padding: '11px 14px',
                  borderRadius: 12,
                  background: 'rgba(244,63,94,0.14)',
                  border: '1px solid rgba(244,63,94,0.42)',
                  color: '#fecdd3',
                  marginBottom: 18,
                  fontSize: '0.9rem',
                }}
              >
                {error}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.86rem',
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
                  maxLength={40}
                  required
                />
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 6,
                  }}
                >
                  <label
                    style={{
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Short Happy Moment *
                  </label>
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '0.8rem',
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
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value.slice(0, MAX_CHARS))}
                  placeholder="e.g., I finally completed my first marathon!"
                  maxLength={MAX_CHARS}
                  required
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: 14,
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: '0.84rem',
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
                      fontSize: '0.84rem',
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
                    fontSize: '0.84rem',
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
                  placeholder="e.g., Tokyo, JP or Rooftop Garden"
                  maxLength={60}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={submitting || !content.trim()}
                style={{ marginTop: 6 }}
              >
                <Send size={16} />
                {submitting ? 'Launching Star...' : 'POST YOUR STAR'}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
