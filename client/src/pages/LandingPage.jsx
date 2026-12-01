import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Telescope,
  Heart,
  Star,
  ArrowRight,
  PlayCircle,
  Shuffle,
  Award,
  MapPin,
} from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { momentsAPI } from '../services/api';
import { CATEGORY_COLORS, STAR_TINT_STYLES, formatDateTime } from '../services/constants';
import AnimatedCounter from '../components/AnimatedCounter';
import MomentModal from '../components/MomentModal';

export default function LandingPage({ onOpenShareModal }) {
  const { stats, subscribe } = useSocket();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [recentMoments, setRecentMoments] = useState([]);
  const [featured, setFeatured] = useState({ momentOfTheDay: null, mostLoved: [] });
  const [selectedMoment, setSelectedMoment] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadHighlights = useCallback(async () => {
    try {
      const [recentRes, featuredRes] = await Promise.all([
        momentsAPI.list({ filter: 'recent', limit: 6 }),
        momentsAPI.featured(),
      ]);
      setRecentMoments(recentRes.moments || []);
      setFeatured({
        momentOfTheDay: featuredRes.momentOfTheDay || null,
        mostLoved: featuredRes.mostLoved || [],
      });
    } catch {
      // Quietly fallback if backend is starting
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHighlights();

    const unsubCreate = subscribe('momentCreated', (moment) => {
      setRecentMoments((prev) => [moment, ...prev].slice(0, 6));
    });
    const unsubReaction = subscribe('reactionUpdated', ({ momentId, reactions }) => {
      setRecentMoments((prev) =>
        prev.map((m) => (m.id === momentId ? { ...m, reactions } : m))
      );
      setFeatured((prev) => ({
        momentOfTheDay:
          prev.momentOfTheDay?.id === momentId
            ? { ...prev.momentOfTheDay, reactions }
            : prev.momentOfTheDay,
        mostLoved: prev.mostLoved.map((m) =>
          m.id === momentId ? { ...m, reactions } : m
        ),
      }));
    });
    const unsubDelete = subscribe('momentDeleted', ({ momentId }) => {
      setRecentMoments((prev) => prev.filter((m) => m.id !== momentId));
    });

    return () => {
      unsubCreate();
      unsubReaction();
      unsubDelete();
    };
  }, [loadHighlights, subscribe]);

  const handleRandomStar = async () => {
    try {
      const res = await momentsAPI.random();
      if (res.moment) {
        navigate(`/sky?star=${res.moment.id}`);
      }
    } catch (err) {
      showToast(err.message || 'No stars found yet.', { type: 'error' });
    }
  };

  return (
    <div style={{ paddingBottom: 80 }}>
      {/* HERO SECTION */}
      <section
        className="container"
        style={{
          paddingTop: 48,
          paddingBottom: 56,
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: 42,
            alignItems: 'center',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <div className="badge-pill badge-cyan" style={{ marginBottom: 18 }}>
              <Sparkles size={14} />
              Live Collaborative Constellation
            </div>

            <h1
              style={{
                fontSize: 'clamp(2.35rem, 4.8vw, 3.85rem)',
                fontWeight: 700,
                lineHeight: 1.08,
                marginBottom: 18,
              }}
            >
              Your little moments.{' '}
              <span className="text-cosmic-gradient">Our infinite sky.</span>
            </h1>

            <p
              style={{
                fontSize: '1.12rem',
                color: 'var(--text-secondary)',
                maxWidth: 540,
                marginBottom: 28,
                lineHeight: 1.7,
              }}
            >
              Every smile, every achievement, every beautiful little memory deserves its own
              star. Share a fleeting moment of joy and watch it streak across a living sky
              shared by people everywhere.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
              <Link to="/sky" className="btn btn-primary btn-lg">
                <Telescope size={18} />
                Explore the Sky
              </Link>
              <button
                type="button"
                onClick={onOpenShareModal}
                className="btn btn-secondary btn-lg"
              >
                <Sparkles size={18} color="#fde68a" />
                Share Your Moment
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
              <button
                type="button"
                onClick={handleRandomStar}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.88rem',
                  color: '#7dd3fc',
                  fontWeight: 600,
                }}
              >
                <Shuffle size={15} />
                Visit One Random Star
              </button>
              <span style={{ color: 'rgba(148,163,184,0.35)' }}>•</span>
              <Link
                to="/replay"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.88rem',
                  color: '#ddd6fe',
                  fontWeight: 600,
                }}
              >
                <PlayCircle size={15} />
                Watch Today’s Sky Replay
              </Link>
            </div>
          </motion.div>

          {/* Interactive Mini-Constellation Hero Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="glass-card"
            style={{
              position: 'relative',
              height: 360,
              overflow: 'hidden',
              padding: 20,
              background:
                'radial-gradient(circle at 30% 25%, rgba(56,189,248,0.16), transparent 55%), radial-gradient(circle at 75% 70%, rgba(139,92,246,0.22), transparent 55%), rgba(7, 11, 30, 0.78)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                position: 'relative',
                zIndex: 2,
              }}
            >
              <span className="badge-pill" style={{ fontSize: '0.75rem' }}>
                Live Sky Preview
              </span>
              <Link
                to="/sky"
                style={{
                  fontSize: '0.8rem',
                  color: '#7dd3fc',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontWeight: 600,
                }}
              >
                Open Full Sky <ArrowRight size={13} />
              </Link>
            </div>

            {/* Constellation SVG lines connecting preview stars */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
              }}
            >
              {recentMoments.slice(0, 5).map((m, idx, arr) => {
                const next = arr[(idx + 1) % arr.length];
                if (!next || arr.length < 2) return null;
                return (
                  <line
                    key={`line-${m.id}`}
                    x1={m.star_x}
                    y1={m.star_y}
                    x2={next.star_x}
                    y2={next.star_y}
                    stroke="rgba(148, 163, 184, 0.16)"
                    strokeWidth="0.35"
                    strokeDasharray="1.5 1.5"
                  />
                );
              })}
            </svg>

            {/* Clickable preview stars from real DB */}
            {recentMoments.slice(0, 6).map((m, index) => {
              const tint = STAR_TINT_STYLES[m.star_tint] || STAR_TINT_STYLES.cyan;
              const size = Math.round(12 * (m.star_size || 1));
              return (
                <motion.button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMoment(m)}
                  whileHover={{ scale: 1.35 }}
                  animate={{ opacity: [0.72, 1, 0.72] }}
                  transition={{
                    duration: 2.6 + (index % 3) * 0.7,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  title={`${m.display_name}: ${m.content}`}
                  style={{
                    position: 'absolute',
                    left: `${Math.min(88, Math.max(10, m.star_x))}%`,
                    top: `${Math.min(82, Math.max(18, m.star_y))}%`,
                    transform: 'translate(-50%, -50%)',
                    width: size,
                    height: size,
                    borderRadius: '50%',
                    background: tint.core,
                    boxShadow: `0 0 16px 4px ${tint.halo}, 0 0 32px 8px rgba(139,92,246,0.28)`,
                    zIndex: 3,
                  }}
                />
              );
            })}

            {recentMoments[0] && (
              <div
                style={{
                  position: 'absolute',
                  left: 18,
                  right: 18,
                  bottom: 16,
                  padding: '12px 15px',
                  borderRadius: 14,
                  background: 'rgba(4, 7, 20, 0.78)',
                  border: '1px solid rgba(148, 163, 184, 0.18)',
                  backdropFilter: 'blur(12px)',
                  zIndex: 4,
                  cursor: 'pointer',
                }}
                onClick={() => setSelectedMoment(recentMoments[0])}
              >
                <div
                  style={{
                    fontSize: '0.74rem',
                    color: '#7dd3fc',
                    fontWeight: 600,
                    marginBottom: 2,
                  }}
                >
                  Latest Star · {recentMoments[0].display_name}
                </div>
                <div
                  style={{
                    fontSize: '0.86rem',
                    color: '#e2e8f0',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  “{recentMoments[0].content}”
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* LIVE COUNTERS */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 16,
            marginTop: 44,
          }}
        >
          {[
            {
              label: 'Total Moments Shared',
              value: stats.totalMoments,
              icon: <Sparkles size={20} color="#38bdf8" />,
              accent: 'rgba(56, 189, 248, 0.22)',
            },
            {
              label: 'Total Stars Shining',
              value: stats.totalStarsShining,
              icon: <Star size={20} color="#fde68a" />,
              accent: 'rgba(251, 191, 36, 0.2)',
            },
            {
              label: 'Total Reactions Received',
              value: stats.totalReactions,
              icon: <Heart size={20} color="#f472b6" />,
              accent: 'rgba(244, 114, 182, 0.2)',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="glass-card"
              style={{
                padding: '20px 22px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 14,
                  background: stat.accent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {stat.icon}
              </div>
              <div>
                <div
                  className="font-display"
                  style={{ fontSize: '1.85rem', fontWeight: 700, lineHeight: 1.1 }}
                >
                  <AnimatedCounter value={stat.value} />
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 3 }}>
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* FEATURED MOMENT OF THE DAY & MOST LOVED STARS */}
      {(featured.momentOfTheDay || featured.mostLoved.length > 0) && (
        <section className="container" style={{ marginTop: 24, marginBottom: 56 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 22,
            }}
          >
            {featured.momentOfTheDay && (
              <div
                className="glass-card glass-card-hover"
                onClick={() => setSelectedMoment(featured.momentOfTheDay)}
                style={{
                  padding: 26,
                  cursor: 'pointer',
                  background:
                    'linear-gradient(145deg, rgba(56,189,248,0.12), rgba(139,92,246,0.14) 55%, rgba(13,19,44,0.82))',
                  borderColor: 'rgba(251, 191, 36, 0.34)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 14,
                  }}
                >
                  <span className="badge-pill badge-gold">
                    <Award size={13} />
                    Featured Moment of the Day
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.82rem', color: '#fde68a' }}>
                    {featured.momentOfTheDay.reactions?.total || 0} reactions
                  </span>
                </div>
                <p
                  style={{
                    fontSize: '1.16rem',
                    fontWeight: 500,
                    lineHeight: 1.6,
                    marginBottom: 18,
                  }}
                >
                  “{featured.momentOfTheDay.content}”
                </p>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.84rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span style={{ color: '#f8fafc', fontWeight: 600 }}>
                    — {featured.momentOfTheDay.display_name}
                  </span>
                  <span>{featured.momentOfTheDay.category}</span>
                </div>
              </div>
            )}

            {featured.mostLoved.length > 0 && (
              <div className="glass-card" style={{ padding: 26 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 16,
                  }}
                >
                  <span className="badge-pill badge-pink">
                    <Heart size={13} />
                    Most Loved Stars
                  </span>
                  <Link
                    to="/sky?filter=most-loved"
                    style={{ fontSize: '0.82rem', color: '#7dd3fc', fontWeight: 600 }}
                  >
                    Filter in Sky →
                  </Link>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {featured.mostLoved.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMoment(m)}
                      style={{
                        textAlign: 'left',
                        padding: '10px 14px',
                        borderRadius: 14,
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(148,163,184,0.14)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '0.88rem',
                            color: '#f1f5f9',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {m.content}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {m.display_name} · {m.category}
                        </div>
                      </div>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: '0.8rem',
                          color: '#f9a8d4',
                          flexShrink: 0,
                        }}
                      >
                        ❤️ {m.reactions?.love || 0}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* RECENT MOMENTS PREVIEW */}
      <section className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 24,
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Recent Shining Moments</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
              Click any moment to send positivity or locate its star in the shared night sky.
            </p>
          </div>
          <Link to="/sky" className="btn btn-secondary btn-sm">
            View All Stars <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
              gap: 18,
            }}
          >
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="glass-card"
                style={{ height: 170, opacity: 0.45, padding: 22 }}
              />
            ))}
          </div>
        ) : recentMoments.length === 0 ? (
          <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              The night sky is waiting for its first shining star.
            </p>
            <button type="button" onClick={onOpenShareModal} className="btn btn-primary">
              Share the First Moment
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
              gap: 18,
            }}
          >
            {recentMoments.map((m, idx) => {
              const catColor = CATEGORY_COLORS[m.category] || '#a78bfa';
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  onClick={() => setSelectedMoment(m)}
                  className="glass-card glass-card-hover"
                  style={{
                    padding: 22,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 16,
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 12,
                        gap: 8,
                      }}
                    >
                      <span
                        className="badge-pill"
                        style={{
                          background: `${catColor}20`,
                          borderColor: `${catColor}45`,
                          color: '#f8fafc',
                          fontSize: '0.73rem',
                        }}
                      >
                        {m.category}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {formatDateTime(m.created_at)}
                      </span>
                    </div>

                    <p
                      style={{
                        fontSize: '0.98rem',
                        lineHeight: 1.58,
                        color: '#f1f5f9',
                      }}
                    >
                      “{m.content}”
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderTop: '1px solid rgba(148,163,184,0.12)',
                      paddingTop: 12,
                      fontSize: '0.82rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <div>
                      <span style={{ color: '#e2e8f0', fontWeight: 600 }}>
                        {m.display_name}
                      </span>
                      {m.location && (
                        <span style={{ marginLeft: 8, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <MapPin size={11} />
                          {m.location}
                        </span>
                      )}
                    </div>
                    <span className="font-mono" style={{ color: '#fde68a' }}>
                      ✨ {m.reactions?.total || 0}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {selectedMoment && (
        <MomentModal
          moment={selectedMoment}
          onClose={() => setSelectedMoment(null)}
          onMomentUpdate={(updated) => {
            setSelectedMoment(updated);
            setRecentMoments((prev) =>
              prev.map((m) => (m.id === updated.id ? updated : m))
            );
          }}
        />
      )}
    </div>
  );
}
