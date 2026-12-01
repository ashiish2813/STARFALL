import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Calendar,
  Sparkles,
  Heart,
  Award,
  Layers,
  Clock,
} from 'lucide-react';
import { momentsAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  CATEGORY_COLORS,
  STAR_TINT_STYLES,
  formatDayLabel,
  formatTimeOnly,
} from '../services/constants';
import MomentModal from '../components/MomentModal';

export default function DailyReplayPage({ onOpenShareModal }) {
  const { showToast } = useToast();

  const [selectedDate, setSelectedDate] = useState('');
  const [replayData, setReplayData] = useState({
    date: '',
    todayDate: '',
    moments: [],
    summary: {
      totalMoments: 0,
      totalReactions: 0,
      mostLovedMoment: null,
      mostActiveCategory: null,
    },
    availableDates: [],
  });
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [activeMoment, setActiveMoment] = useState(null);
  const timerRef = useRef(null);

  const loadReplay = useCallback(
    async (dateStr = '') => {
      setLoading(true);
      setIsPlaying(false);
      if (timerRef.current) clearInterval(timerRef.current);

      try {
        const res = await momentsAPI.replay(dateStr);
        setReplayData(res);
        setSelectedDate(res.date);
        // Initially show all stars quietly until user presses PLAY REPLAY, or show 0?
        // Showing all stars initially if >0 lets user see the day's summary, and clicking PLAY REPLAY resets to 0 and animates one by one!
        setVisibleCount(res.moments?.length || 0);
      } catch (err) {
        showToast(err.message || 'Could not load Daily Sky Replay.', { type: 'error' });
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadReplay('');
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loadReplay]);

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const total = replayData.moments.length;
    if (total === 0) {
      setIsPlaying(false);
      return;
    }

    const intervalMs = speed === 2 ? 700 : 1350;
    timerRef.current = setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= total) {
          setIsPlaying(false);
          return total;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, speed, replayData.moments.length]);

  const handlePlayReplay = () => {
    if (replayData.moments.length === 0) return;
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (visibleCount >= replayData.moments.length || visibleCount === 0) {
      setVisibleCount(1);
    }
    setIsPlaying(true);
  };

  const handleRestart = () => {
    setIsPlaying(false);
    setVisibleCount(replayData.moments.length > 0 ? 1 : 0);
    setTimeout(() => setIsPlaying(true), 80);
  };

  const handleDateChange = (nextDate) => {
    setSelectedDate(nextDate);
    loadReplay(nextDate);
  };

  const visibleMoments = replayData.moments.slice(0, visibleCount);
  const { summary } = replayData;

  return (
    <div className="container" style={{ paddingTop: 34, paddingBottom: 72 }}>
      {/* Header & Date Selector */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 18,
          marginBottom: 28,
        }}
      >
        <div>
          <span className="badge-pill badge-cyan" style={{ marginBottom: 10 }}>
            <Sparkles size={13} />
            Daily Time Capsule
          </span>
          <h1 style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.65rem)', fontWeight: 700 }}>
            Daily Sky Replay
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
            Watch every happy moment of the day launch into the sky, one shooting star at a
            time.
          </p>
        </div>

        {/* Previous Days Picker */}
        <div
          className="glass-card"
          style={{
            padding: '10px 14px',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <Calendar size={16} color="#38bdf8" />
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Browse Day:</span>
          <select
            className="cosmic-select"
            value={selectedDate}
            onChange={(e) => handleDateChange(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.86rem' }}
          >
            {replayData.todayDate &&
              !replayData.availableDates.some((d) => d.date === replayData.todayDate) && (
                <option value={replayData.todayDate}>
                  Today ({formatDayLabel(replayData.todayDate)}) — 0 stars
                </option>
              )}
            {replayData.availableDates.map((d) => (
              <option key={d.date} value={d.date}>
                {d.date === replayData.todayDate ? 'Today · ' : ''}
                {formatDayLabel(d.date)} ({d.count} {d.count === 1 ? 'star' : 'stars'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Daily Summary Telemetry Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          marginBottom: 26,
        }}
      >
        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Moments Shared
            </span>
            <Sparkles size={16} color="#38bdf8" />
          </div>
          <div className="font-display" style={{ fontSize: '1.8rem', fontWeight: 700 }}>
            {summary.totalMoments}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Total Reactions
            </span>
            <Heart size={16} color="#f472b6" />
          </div>
          <div className="font-display" style={{ fontSize: '1.8rem', fontWeight: 700 }}>
            {summary.totalReactions}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Most Active Category
            </span>
            <Layers size={16} color="#a78bfa" />
          </div>
          <div className="font-display" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
            {summary.mostActiveCategory
              ? `${summary.mostActiveCategory.name} (${summary.mostActiveCategory.count})`
              : '—'}
          </div>
        </div>

        <div
          className="glass-card"
          onClick={() => summary.mostLovedMoment && setActiveMoment(summary.mostLovedMoment)}
          style={{
            padding: 20,
            cursor: summary.mostLovedMoment ? 'pointer' : 'default',
            borderColor: summary.mostLovedMoment ? 'rgba(251, 191, 36, 0.35)' : undefined,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Most Loved Moment
            </span>
            <Award size={16} color="#fde68a" />
          </div>
          <div
            style={{
              fontSize: '0.92rem',
              fontWeight: 600,
              color: '#f8fafc',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {summary.mostLovedMoment ? `“${summary.mostLovedMoment.content}”` : 'No stars yet'}
          </div>
          {summary.mostLovedMoment && (
            <div style={{ fontSize: '0.76rem', color: '#fde68a', marginTop: 4 }}>
              {summary.mostLovedMoment.display_name} · {summary.mostLovedMoment.reactions?.total || 0}{' '}
              reactions
            </div>
          )}
        </div>
      </div>

      {/* Main Replay Theater: Sky Stage + Animated Moment Feed */}
      {loading ? (
        <div className="glass-card" style={{ height: 420, opacity: 0.5 }} />
      ) : replayData.moments.length === 0 ? (
        <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
          <Sparkles size={32} color="#38bdf8" style={{ marginBottom: 14 }} />
          <h2 style={{ fontSize: '1.4rem', marginBottom: 8 }}>No stars recorded for this day</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
            Be the one to ignite today’s night sky with a happy moment, or choose another date
            above.
          </p>
          <button type="button" onClick={onOpenShareModal} className="btn btn-primary">
            Share Today’s First Moment
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 22,
            alignItems: 'stretch',
          }}
        >
          {/* Left/Top: Animated Replay Sky Canvas */}
          <div
            className="glass-panel"
            style={{
              position: 'relative',
              minHeight: 440,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              background:
                'radial-gradient(circle at 28% 30%, rgba(56,189,248,0.14), transparent 55%), radial-gradient(circle at 75% 70%, rgba(139,92,246,0.18), transparent 60%), #050817',
            }}
          >
            {/* Top Controls */}
            <div
              style={{
                position: 'relative',
                zIndex: 10,
                padding: '16px 18px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                background: 'linear-gradient(180deg, rgba(3,5,16,0.8), transparent)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  onClick={handlePlayReplay}
                  className="btn btn-primary btn-sm"
                >
                  {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                  {isPlaying
                    ? 'PAUSE'
                    : visibleCount < replayData.moments.length && visibleCount > 0
                      ? 'RESUME REPLAY'
                      : 'PLAY REPLAY'}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="btn btn-secondary btn-sm"
                  title="Restart Replay"
                >
                  <RotateCcw size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
                  className="btn btn-secondary btn-sm font-mono"
                >
                  {speed}x Speed
                </button>
                <span className="font-mono" style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                  {visibleCount} / {replayData.moments.length}
                </span>
              </div>
            </div>

            {/* Stars Appearing One by One */}
            <div style={{ position: 'absolute', inset: 0 }}>
              <AnimatePresence>
                {visibleMoments.map((m, idx) => {
                  const tint = STAR_TINT_STYLES[m.star_tint] || STAR_TINT_STYLES.cyan;
                  const size = Math.round(13 * (m.star_size || 1));
                  const isLatest = idx === visibleMoments.length - 1;

                  return (
                    <motion.button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveMoment(m)}
                      initial={{
                        left: '-8%',
                        top: `${Math.max(8, m.star_y - 22)}%`,
                        scale: 0.4,
                        opacity: 0,
                      }}
                      animate={{
                        left: `${m.star_x}%`,
                        top: `${m.star_y}%`,
                        scale: isLatest && isPlaying ? 1.35 : 1,
                        opacity: 1,
                      }}
                      transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                      title={`${m.display_name}: ${m.content}`}
                      style={{
                        position: 'absolute',
                        transform: 'translate(-50%, -50%)',
                        width: size + 14,
                        height: size + 14,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: isLatest ? 8 : 4,
                      }}
                    >
                      {isLatest && isPlaying && (
                        <span
                          style={{
                            position: 'absolute',
                            width: size + 26,
                            height: size + 26,
                            borderRadius: '50%',
                            border: `2px solid ${tint.glow}`,
                            animation: 'pulseRing 1.4s ease-out infinite',
                          }}
                        />
                      )}
                      <span
                        style={{
                          width: size,
                          height: size,
                          borderRadius: '50%',
                          background: tint.core,
                          boxShadow: `0 0 18px 5px ${tint.halo}, 0 0 34px 8px rgba(139,92,246,0.3)`,
                        }}
                      />
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Bottom Progress Bar */}
            <div style={{ position: 'relative', zIndex: 10, padding: '12px 18px' }}>
              <div
                style={{
                  height: 6,
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.1)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${
                      replayData.moments.length > 0
                        ? (visibleCount / replayData.moments.length) * 100
                        : 0
                    }%`,
                    background: 'linear-gradient(90deg, #38bdf8, #8b5cf6, #f472b6)',
                    transition: 'width 0.35s ease',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right: Synchronized Moment Cards Feed */}
          <div
            className="glass-card"
            style={{
              padding: 20,
              maxHeight: 500,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 4,
              }}
            >
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                Moments Timeline ({visibleMoments.length})
              </h2>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {formatDayLabel(selectedDate)}
              </span>
            </div>

            <AnimatePresence initial={false}>
              {[...visibleMoments].reverse().map((m) => {
                const catColor = CATEGORY_COLORS[m.category] || '#a78bfa';
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, x: 18, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ duration: 0.35 }}
                    onClick={() => setActiveMoment(m)}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 14,
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(148,163,184,0.16)',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 6,
                        fontSize: '0.76rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <span style={{ fontWeight: 700, color: '#f8fafc' }}>{m.display_name}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={11} />
                        {formatTimeOnly(m.created_at)}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: '#e2e8f0', lineHeight: 1.5, marginBottom: 8 }}>
                      “{m.content}”
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span
                        className="badge-pill"
                        style={{
                          fontSize: '0.7rem',
                          padding: '2px 9px',
                          background: `${catColor}20`,
                          borderColor: `${catColor}45`,
                        }}
                      >
                        {m.category}
                      </span>
                      <span className="font-mono" style={{ fontSize: '0.78rem', color: '#f9a8d4' }}>
                        ❤️ {m.reactions?.total || 0}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}

      {activeMoment && (
        <MomentModal
          moment={activeMoment}
          onClose={() => setActiveMoment(null)}
          onMomentUpdate={(updated) => {
            setActiveMoment(updated);
            setReplayData((prev) => ({
              ...prev,
              moments: prev.moments.map((m) => (m.id === updated.id ? updated : m)),
            }));
          }}
        />
      )}
    </div>
  );
}
