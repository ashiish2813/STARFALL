import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Shuffle,
  SlidersHorizontal,
  Heart,
  X,
} from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { momentsAPI } from '../services/api';
import {
  CATEGORY_COLORS,
  MOMENT_CATEGORIES,
  STAR_TINT_STYLES,
  formatDateTime,
} from '../services/constants';
import MomentModal from '../components/MomentModal';

const SKY_WIDTH = 1600;
const SKY_HEIGHT = 960;

const FILTER_TABS = [
  { key: 'all', label: 'All Moments' },
  { key: 'today', label: 'Today' },
  { key: 'most-loved', label: 'Most Loved' },
  { key: 'recent', label: 'Recent' },
  { key: 'popular', label: 'Popular' },
];

export default function ExploreSkyPage({ onOpenShareModal }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { stats, subscribe } = useSocket();
  const { showToast } = useToast();

  const viewportRef = useRef(null);
  const pointerStateRef = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    originPanX: 0,
    originPanY: 0,
  });

  const [moments, setMoments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(searchParams.get('filter') || 'all');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedMoment, setSelectedMoment] = useState(null);
  const [hoveredStar, setHoveredStar] = useState(null);
  const [highlightedStarId, setHighlightedStarId] = useState(null);
  const [newlyArrivedIds, setNewlyArrivedIds] = useState(new Set());
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isAnimatingView, setIsAnimatingView] = useState(false);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 220);
    return () => clearTimeout(t);
  }, [search]);

  const computeFitTransform = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return { x: 0, y: 0, scale: 1 };
    const rect = el.getBoundingClientRect();
    const scaleX = rect.width / SKY_WIDTH;
    const scaleY = rect.height / SKY_HEIGHT;
    const fitScale = Math.max(0.45, Math.min(1.05, Math.min(scaleX, scaleY) * 0.94));
    const x = (rect.width - SKY_WIDTH * fitScale) / 2;
    const y = (rect.height - SKY_HEIGHT * fitScale) / 2;
    return { x, y, scale: Number(fitScale.toFixed(3)) };
  }, []);

  const resetView = useCallback(() => {
    setIsAnimatingView(true);
    setTransform(computeFitTransform());
    setTimeout(() => setIsAnimatingView(false), 380);
  }, [computeFitTransform]);

  useEffect(() => {
    resetView();
    window.addEventListener('resize', resetView);
    return () => window.removeEventListener('resize', resetView);
  }, [resetView]);

  const focusOnMoment = useCallback((moment) => {
    const el = viewportRef.current;
    if (!el || !moment) return;
    const rect = el.getBoundingClientRect();
    const targetScale = Math.max(1.25, Math.min(1.75, rect.width > 768 ? 1.45 : 1.15));
    const starPxX = (moment.star_x / 100) * SKY_WIDTH;
    const starPxY = (moment.star_y / 100) * SKY_HEIGHT;

    setIsAnimatingView(true);
    setTransform({
      x: rect.width / 2 - starPxX * targetScale,
      y: rect.height / 2 - starPxY * targetScale,
      scale: targetScale,
    });
    setHighlightedStarId(moment.id);
    setTimeout(() => setIsAnimatingView(false), 450);
  }, []);

  const fetchMoments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await momentsAPI.list({
        filter,
        category,
        search: debouncedSearch,
      });
      setMoments(res.moments || []);
    } catch (err) {
      showToast(err.message || 'Could not load stars.', { type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filter, category, debouncedSearch, showToast]);

  useEffect(() => {
    fetchMoments();
  }, [fetchMoments]);

  // Handle ?star=<id> deep-link
  useEffect(() => {
    const starParam = searchParams.get('star');
    if (!starParam || loading) return;
    const targetId = Number(starParam);
    const match = moments.find((m) => m.id === targetId);
    if (match) {
      focusOnMoment(match);
      setSelectedMoment(match);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('star');
      setSearchParams(nextParams, { replace: true });
    } else if (targetId) {
      momentsAPI
        .getById(targetId)
        .then((res) => {
          if (res.moment) {
            setSelectedMoment(res.moment);
          }
        })
        .catch(() => {});
    }
  }, [searchParams, moments, loading, focusOnMoment, setSearchParams]);

  // Real-time Socket.IO subscriptions
  useEffect(() => {
    const unsubCreated = subscribe('momentCreated', (newMoment) => {
      setMoments((prev) => {
        if (prev.some((m) => m.id === newMoment.id)) return prev;
        if (category !== 'All' && newMoment.category !== category) return prev;
        return [newMoment, ...prev];
      });
      setNewlyArrivedIds((prev) => new Set(prev).add(newMoment.id));
      setTimeout(() => {
        setNewlyArrivedIds((prev) => {
          const next = new Set(prev);
          next.delete(newMoment.id);
          return next;
        });
      }, 2600);
    });

    const unsubReaction = subscribe('reactionUpdated', ({ momentId, reactions }) => {
      setMoments((prev) =>
        prev.map((m) => (m.id === momentId ? { ...m, reactions } : m))
      );
      setHoveredStar((prev) =>
        prev && prev.id === momentId ? { ...prev, reactions } : prev
      );
    });

    const unsubDeleted = subscribe('momentDeleted', ({ momentId }) => {
      setMoments((prev) => prev.filter((m) => m.id !== momentId));
      setSelectedMoment((prev) => (prev && prev.id === momentId ? null : prev));
    });

    return () => {
      unsubCreated();
      unsubReaction();
      unsubDeleted();
    };
  }, [category, subscribe]);

  // Subtle constellation lines connecting nearest stars within same category
  const constellationLines = useMemo(() => {
    const lines = [];
    const seen = new Set();
    for (let i = 0; i < moments.length; i++) {
      const a = moments[i];
      let nearest = null;
      let nearestDist = Infinity;
      for (let j = i + 1; j < moments.length; j++) {
        const b = moments[j];
        if (a.category !== b.category) continue;
        const dx = a.star_x - b.star_x;
        const dy = a.star_y - b.star_y;
        const dist = Math.hypot(dx, dy);
        if (dist < 34 && dist < nearestDist) {
          nearestDist = dist;
          nearest = b;
        }
      }
      if (nearest) {
        const key = `${Math.min(a.id, nearest.id)}-${Math.max(a.id, nearest.id)}`;
        if (!seen.has(key)) {
          seen.add(key);
          lines.push({ key, a, b: nearest });
        }
      }
    }
    return lines;
  }, [moments]);

  // Zoom around cursor or center
  const zoomBy = (factor, clientX = null, clientY = null) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const focalX = clientX !== null ? clientX - rect.left : rect.width / 2;
    const focalY = clientY !== null ? clientY - rect.top : rect.height / 2;

    setTransform((prev) => {
      const nextScale = Math.max(0.38, Math.min(3.0, Number((prev.scale * factor).toFixed(3))));
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: focalX - (focalX - prev.x) * ratio,
        y: focalY - (focalY - prev.y) * ratio,
      };
    });
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    zoomBy(factor, e.clientX, e.clientY);
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerStateRef.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originPanX: transform.x,
      originPanY: transform.y,
    };
  };

  const handlePointerMove = (e) => {
    const st = pointerStateRef.current;
    if (!st.dragging) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (Math.hypot(dx, dy) > 4) {
      st.moved = true;
    }
    setTransform((prev) => ({
      ...prev,
      x: st.originPanX + dx,
      y: st.originPanY + dy,
    }));
  };

  const handlePointerUp = () => {
    pointerStateRef.current.dragging = false;
  };

  const handleStarClick = (moment) => {
    if (pointerStateRef.current.moved) return;
    setHighlightedStarId(moment.id);
    setSelectedMoment(moment);
  };

  const handleRandomStar = async () => {
    try {
      const res = await momentsAPI.random(selectedMoment?.id);
      if (res.moment) {
        focusOnMoment(res.moment);
        setSelectedMoment(res.moment);
      }
    } catch (err) {
      showToast(err.message || 'No stars found.', { type: 'error' });
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        height: 'calc(100vh - 74px)',
        minHeight: 560,
        width: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* FLOATING HUD TOP FILTER BAR */}
      <div
        style={{
          position: 'relative',
          zIndex: 25,
          padding: '14px 20px 10px',
          background:
            'linear-gradient(180deg, rgba(3,5,16,0.88) 0%, rgba(3,5,16,0.45) 75%, transparent 100%)',
        }}
      >
        <div
          style={{
            maxWidth: 1320,
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          {/* Left: Filter Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 999,
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    background: active
                      ? 'linear-gradient(135deg, rgba(56,189,248,0.28), rgba(139,92,246,0.34))'
                      : 'rgba(13, 19, 44, 0.72)',
                    border: `1px solid ${
                      active ? 'rgba(56, 189, 248, 0.55)' : 'rgba(148, 163, 184, 0.18)'
                    }`,
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                    backdropFilter: 'blur(12px)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowFiltersMobile((s) => !s)}
              className="btn btn-secondary btn-sm"
              style={{ padding: '7px 12px' }}
              title="Category filter"
            >
              <SlidersHorizontal size={14} />
              {category === 'All' ? 'Categories' : category}
            </button>
          </div>

          {/* Right: Search + Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: 'min(265px, 68vw)' }}>
              <Search
                size={15}
                color="#94a3b8"
                style={{
                  position: 'absolute',
                  left: 13,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                className="cosmic-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search stars, names..."
                style={{
                  padding: '8px 32px 8px 36px',
                  fontSize: '0.85rem',
                  borderRadius: 999,
                  background: 'rgba(7, 11, 30, 0.85)',
                }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94a3b8',
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button type="button" onClick={handleRandomStar} className="btn btn-secondary btn-sm">
              <Shuffle size={14} />
              Random Star
            </button>

            <button type="button" onClick={onOpenShareModal} className="btn btn-primary btn-sm">
              <Sparkles size={14} />
              Share Star
            </button>
          </div>
        </div>

        {/* Category Filter Strip */}
        <AnimatePresence>
          {showFiltersMobile && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{
                maxWidth: 1320,
                margin: '10px auto 0',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                overflow: 'hidden',
              }}
            >
              {['All', ...MOMENT_CATEGORIES].map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 999,
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      background: active ? 'rgba(139,92,246,0.32)' : 'rgba(13,19,44,0.7)',
                      border: `1px solid ${
                        active ? 'rgba(167,139,250,0.6)' : 'rgba(148,163,184,0.16)'
                      }`,
                      color: active ? '#fff' : '#cbd5e1',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* INTERACTIVE SKY VIEWPORT */}
      <div
        ref={viewportRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        style={{
          position: 'relative',
          flex: 1,
          width: '100%',
          overflow: 'hidden',
          cursor: pointerStateRef.current.dragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        {/* Transformed Virtual Sky Canvas */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: SKY_WIDTH,
            height: SKY_HEIGHT,
            transformOrigin: '0 0',
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
            transition: isAnimatingView
              ? 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)'
              : 'none',
          }}
        >
          {/* Ambient Milky Way Glow Layer inside Sky */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(ellipse at 35% 40%, rgba(56, 189, 248, 0.08), transparent 55%), radial-gradient(ellipse at 68% 60%, rgba(139, 92, 246, 0.1), transparent 55%)',
              pointerEvents: 'none',
            }}
          />

          {/* Constellation SVG Lines */}
          <svg
            width={SKY_WIDTH}
            height={SKY_HEIGHT}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            {constellationLines.map(({ key, a, b }) => (
              <line
                key={key}
                x1={(a.star_x / 100) * SKY_WIDTH}
                y1={(a.star_y / 100) * SKY_HEIGHT}
                x2={(b.star_x / 100) * SKY_WIDTH}
                y2={(b.star_y / 100) * SKY_HEIGHT}
                stroke="rgba(148, 163, 184, 0.14)"
                strokeWidth={1.1}
                strokeDasharray="4 6"
              />
            ))}
          </svg>

          {/* Interactive Star Nodes */}
          {moments.map((moment, idx) => {
            const tint = STAR_TINT_STYLES[moment.star_tint] || STAR_TINT_STYLES.cyan;
            const reactionBoost = Math.min((moment.reactions?.total || 0) * 0.65, 6);
            const baseRadius = 11 * (moment.star_size || 1) + reactionBoost;
            const isHighlighted = highlightedStarId === moment.id;
            const isNewlyArrived = newlyArrivedIds.has(moment.id);

            const pxX = (moment.star_x / 100) * SKY_WIDTH;
            const pxY = (moment.star_y / 100) * SKY_HEIGHT;

            return (
              <motion.div
                key={moment.id}
                initial={
                  isNewlyArrived
                    ? { x: pxX - 240, y: pxY - 140, scale: 0.2, opacity: 0 }
                    : { x: pxX, y: pxY, scale: 0.8, opacity: 0 }
                }
                animate={{ x: pxX, y: pxY, scale: 1, opacity: 1 }}
                transition={{
                  duration: isNewlyArrived ? 1.15 : 0.45,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  transform: 'translate(-50%, -50%)',
                  zIndex: hoveredStar?.id === moment.id || isHighlighted ? 20 : 5,
                }}
              >
                <button
                  type="button"
                  onClick={() => handleStarClick(moment)}
                  onMouseEnter={() => setHoveredStar(moment)}
                  onMouseLeave={() => setHoveredStar((prev) => (prev?.id === moment.id ? null : prev))}
                  aria-label={`Read moment by ${moment.display_name}`}
                  style={{
                    position: 'relative',
                    transform: 'translate(-50%, -50%)',
                    width: Math.max(30, baseRadius + 16),
                    height: Math.max(30, baseRadius + 16),
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {/* Highlight / Arrival Pulse Ring */}
                  {(isHighlighted || isNewlyArrived) && (
                    <span
                      style={{
                        position: 'absolute',
                        width: baseRadius + 24,
                        height: baseRadius + 24,
                        borderRadius: '50%',
                        border: `2px solid ${tint.glow}`,
                        animation: 'pulseRing 1.8s ease-out infinite',
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  {/* Outer Twinkle Halo */}
                  <span
                    style={{
                      position: 'absolute',
                      width: baseRadius * 2.1,
                      height: baseRadius * 2.1,
                      borderRadius: '50%',
                      background: `radial-gradient(circle, ${tint.halo} 0%, transparent 72%)`,
                      animation: `twinkle ${2.8 + (idx % 4) * 0.6}s ease-in-out infinite`,
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Star Core */}
                  <span
                    style={{
                      width: baseRadius,
                      height: baseRadius,
                      borderRadius: '50%',
                      background: tint.core,
                      boxShadow: `0 0 ${Math.round(baseRadius * 1.1)}px 3px ${tint.halo}, 0 0 ${Math.round(
                        baseRadius * 2.2
                      )}px 5px rgba(139, 92, 246, 0.25)`,
                      transition: 'transform 0.2s ease',
                      transform: hoveredStar?.id === moment.id ? 'scale(1.35)' : 'scale(1)',
                    }}
                  />
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Empty or Loading State */}
        {!loading && moments.length === 0 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
              pointerEvents: 'none',
            }}
          >
            <div
              className="glass-panel"
              style={{
                padding: '28px 32px',
                maxWidth: 420,
                textAlign: 'center',
                pointerEvents: 'auto',
              }}
            >
              <Sparkles size={28} color="#fde68a" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: 8 }}>No matching stars found</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: 18 }}>
                Try clearing your filters or launch a brand-new shooting star into the sky!
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setFilter('all');
                    setCategory('All');
                    setSearch('');
                  }}
                >
                  Clear Filters
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={onOpenShareModal}
                >
                  Share a Moment
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hover Star Tooltip */}
        <AnimatePresence>
          {hoveredStar && !selectedMoment && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="glass-panel"
              style={{
                position: 'absolute',
                left: 20,
                bottom: 20,
                zIndex: 30,
                maxWidth: 340,
                padding: '14px 16px',
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginBottom: 6,
                }}
              >
                <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#f8fafc' }}>
                  {hoveredStar.display_name}
                </span>
                <span
                  className="badge-pill"
                  style={{
                    fontSize: '0.7rem',
                    padding: '2px 9px',
                    borderColor: `${CATEGORY_COLORS[hoveredStar.category] || '#8b5cf6'}55`,
                  }}
                >
                  {hoveredStar.category}
                </span>
              </div>
              <p
                style={{
                  fontSize: '0.86rem',
                  color: '#cbd5e1',
                  lineHeight: 1.45,
                  marginBottom: 8,
                }}
              >
                “{hoveredStar.content}”
              </p>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.74rem',
                  color: 'var(--text-muted)',
                }}
              >
                <span>{formatDateTime(hoveredStar.created_at)}</span>
                <span style={{ color: '#f9a8d4', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Heart size={11} /> {hoveredStar.reactions?.total || 0}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom-Right Zoom, Pan & Telemetry HUD */}
        <div
          style={{
            position: 'absolute',
            right: 20,
            bottom: 20,
            zIndex: 30,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 10,
          }}
        >
          <div
            className="glass-panel"
            style={{
              padding: '6px 12px',
              borderRadius: 999,
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span className="font-mono">{moments.length} stars visible</span>
            <span style={{ color: 'rgba(148,163,184,0.4)' }}>•</span>
            <span className="font-mono">{stats.totalMoments} total</span>
          </div>

          <div
            className="glass-panel"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: 6,
              borderRadius: 999,
            }}
          >
            <button
              type="button"
              onClick={() => zoomBy(1.22)}
              title="Zoom in"
              aria-label="Zoom in"
              className="btn btn-ghost btn-sm"
              style={{ padding: '7px 10px' }}
            >
              <ZoomIn size={16} />
            </button>
            <span
              className="font-mono"
              style={{ fontSize: '0.76rem', color: 'var(--text-muted)', minWidth: 42, textAlign: 'center' }}
            >
              {Math.round(transform.scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => zoomBy(0.82)}
              title="Zoom out"
              aria-label="Zoom out"
              className="btn btn-ghost btn-sm"
              style={{ padding: '7px 10px' }}
            >
              <ZoomOut size={16} />
            </button>
            <div style={{ width: 1, height: 18, background: 'rgba(148,163,184,0.2)' }} />
            <button
              type="button"
              onClick={resetView}
              title="Reset view"
              className="btn btn-ghost btn-sm"
              style={{ padding: '7px 12px', fontSize: '0.78rem' }}
            >
              <RotateCcw size={14} />
              Reset View
            </button>
          </div>
        </div>
      </div>

      {/* MOMENT DETAIL POPUP */}
      {selectedMoment && (
        <MomentModal
          moment={selectedMoment}
          onClose={() => setSelectedMoment(null)}
          onMomentUpdate={(updated) => {
            setSelectedMoment(updated);
            setMoments((prev) =>
              prev.map((m) => (m.id === updated.id ? updated : m))
            );
          }}
        />
      )}
    </div>
  );
}
