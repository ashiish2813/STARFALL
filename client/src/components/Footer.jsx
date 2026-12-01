import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer
      style={{
        position: 'relative',
        zIndex: 2,
        marginTop: 'auto',
        borderTop: '1px solid rgba(148, 163, 184, 0.12)',
        background: 'rgba(3, 5, 16, 0.65)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div
        className="container"
        style={{
          paddingTop: 28,
          paddingBottom: 28,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Sparkles size={16} color="#38bdf8" />
          <span className="font-display" style={{ fontWeight: 700, letterSpacing: '0.06em' }}>
            STARFALL
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            — Every little moment deserves to shine.
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 20,
            fontSize: '0.88rem',
            color: 'var(--text-muted)',
          }}
        >
          <Link to="/sky" style={{ transition: 'color 0.2s' }}>
            Shared Sky
          </Link>
          <Link to="/replay" style={{ transition: 'color 0.2s' }}>
            Daily Replay
          </Link>
          <Link to="/share" style={{ transition: 'color 0.2s' }}>
            Share a Moment
          </Link>
          <Link to="/about" style={{ transition: 'color 0.2s' }}>
            About
          </Link>
        </div>
      </div>
    </footer>
  );
}
