import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, MapPin, Clock, Sparkles, Lock, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { reactionsAPI } from '../services/api';
import {
  CATEGORY_COLORS,
  REACTION_TYPES,
  STAR_TINT_STYLES,
  formatDateTime,
} from '../services/constants';

export default function MomentModal({ moment, onClose, onMomentUpdate }) {
  const { isAuthenticated } = useAuth();
  const { subscribe } = useSocket();
  const { showToast } = useToast();

  const [localMoment, setLocalMoment] = useState(moment);
  const [reactingKey, setReactingKey] = useState(null);
  const [burstKey, setBurstKey] = useState(null);

  useEffect(() => {
    setLocalMoment(moment);
  }, [moment]);

  useEffect(() => {
    if (!localMoment) return;
    const unsub = subscribe('reactionUpdated', ({ momentId, reactions }) => {
      if (Number(momentId) === Number(localMoment.id)) {
        setLocalMoment((prev) => (prev ? { ...prev, reactions } : prev));
      }
    });
    return unsub;
  }, [localMoment?.id, subscribe]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!localMoment) return null;

  const tint = STAR_TINT_STYLES[localMoment.star_tint] || STAR_TINT_STYLES.cyan;
  const catColor = CATEGORY_COLORS[localMoment.category] || '#a78bfa';
  const userReactions = localMoment.user_reactions || [];
  const counts = localMoment.reactions || {
    love: 0,
    inspiring: 0,
    amazing: 0,
    smile: 0,
    total: 0,
  };

  const handleReact = async (reactionKey) => {
    if (!isAuthenticated) {
      showToast('Sign in to send reactions and spread positivity!', { type: 'info' });
      return;
    }

    if (reactingKey) return;
    setReactingKey(reactionKey);

    try {
      const alreadyReacted = userReactions.includes(reactionKey);
      const res = alreadyReacted
        ? await reactionsAPI.remove(localMoment.id, reactionKey)
        : await reactionsAPI.add(localMoment.id, reactionKey);

      const updated = {
        ...localMoment,
        reactions: res.reactions,
        user_reactions: res.user_reactions,
      };
      setLocalMoment(updated);
      if (onMomentUpdate) onMomentUpdate(updated);

      if (!alreadyReacted) {
        setBurstKey(`${reactionKey}-${Date.now()}`);
        setTimeout(() => setBurstKey(null), 900);
      }
    } catch (err) {
      showToast(err.message || 'Could not update reaction.', { type: 'error' });
    } finally {
      setReactingKey(null);
    }
  };

  const initials = (localMoment.display_name || 'S').slice(0, 2).toUpperCase();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 90,
          background: 'rgba(2, 4, 14, 0.76)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 12 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-panel"
          style={{
            width: '100%',
            maxWidth: 560,
            padding: '28px 28px 24px',
            position: 'relative',
            overflow: 'hidden',
            borderColor: tint.halo,
          }}
        >
          {/* Ambient star glow inside modal */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: -60,
              right: -60,
              width: 210,
              height: 210,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${tint.halo} 0%, transparent 70%)`,
              filter: 'blur(26px)',
              opacity: 0.45,
              pointerEvents: 'none',
            }}
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close moment details"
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
              color: '#cbd5e1',
            }}
          >
            <X size={17} />
          </button>

          {/* Header: Author & Star Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: localMoment.avatar_color || tint.glow,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '1rem',
                color: '#030510',
                boxShadow: `0 0 22px ${tint.halo}`,
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                  {localMoment.display_name}
                </h3>
                {localMoment.username && (
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    @{localMoment.username}
                  </span>
                )}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  marginTop: 4,
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={13} />
                  {formatDateTime(localMoment.created_at)}
                </span>
                {localMoment.location && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={13} color="#38bdf8" />
                    {localMoment.location}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Category & Mood Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
            <span
              className="badge-pill"
              style={{
                background: `${catColor}22`,
                borderColor: `${catColor}55`,
                color: '#f8fafc',
              }}
            >
              <Sparkles size={12} color={catColor} />
              {localMoment.category || 'Everyday Happiness'}
            </span>
            {localMoment.mood && (
              <span className="badge-pill badge-cyan">Mood: {localMoment.mood}</span>
            )}
            <span className="badge-pill badge-gold" style={{ marginLeft: 'auto' }}>
              <Heart size={12} />
              {counts.total} {counts.total === 1 ? 'reaction' : 'reactions'}
            </span>
          </div>

          {/* Happy Moment Content */}
          <div
            style={{
              padding: '20px 22px',
              borderRadius: 18,
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.09)',
              marginBottom: 22,
              position: 'relative',
            }}
          >
            <p
              style={{
                fontSize: '1.14rem',
                lineHeight: 1.65,
                color: '#f8fafc',
                fontWeight: 500,
              }}
            >
              “{localMoment.content}”
            </p>
          </div>

          {/* Reactions Bar */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Send positivity to this star
              </span>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  onClick={onClose}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: '0.8rem',
                    color: '#7dd3fc',
                  }}
                >
                  <Lock size={12} />
                  Sign in to react
                </Link>
              )}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 10,
              }}
            >
              {REACTION_TYPES.map((r) => {
                const isActive = userReactions.includes(r.key);
                const count = counts[r.key] || 0;
                const isBursting = burstKey && burstKey.startsWith(`${r.key}-`);

                return (
                  <motion.button
                    key={r.key}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleReact(r.key)}
                    disabled={reactingKey === r.key}
                    style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderRadius: 14,
                      background: isActive ? r.bg : 'rgba(255, 255, 255, 0.04)',
                      border: `1px solid ${isActive ? r.border : 'rgba(148, 163, 184, 0.18)'}`,
                      color: isActive ? '#ffffff' : 'var(--text-secondary)',
                      transition: 'all 0.2s ease',
                      boxShadow: isActive ? `0 0 18px ${r.bg}` : 'none',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '1.1rem' }}>{r.emoji}</span>
                      <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{r.label}</span>
                    </span>
                    <span
                      className="font-mono"
                      style={{
                        fontSize: '0.86rem',
                        fontWeight: 700,
                        color: isActive ? r.color : '#cbd5e1',
                      }}
                    >
                      {count}
                    </span>

                    {isBursting && (
                      <motion.span
                        initial={{ opacity: 1, y: 0, scale: 0.8 }}
                        animate={{ opacity: 0, y: -28, scale: 1.5 }}
                        transition={{ duration: 0.7 }}
                        style={{
                          position: 'absolute',
                          right: 14,
                          top: -4,
                          pointerEvents: 'none',
                          fontSize: '1.1rem',
                        }}
                      >
                        {r.emoji}
                      </motion.span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
