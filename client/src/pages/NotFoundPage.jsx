import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Telescope, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div
      className="container"
      style={{
        paddingTop: 72,
        paddingBottom: 90,
        textAlign: 'center',
      }}
    >
      <div className="glass-panel" style={{ maxWidth: 500, margin: '0 auto', padding: '44px 32px' }}>
        <Compass size={44} color="#38bdf8" style={{ marginBottom: 16 }} />
        <div
          className="font-mono text-cosmic-gradient"
          style={{ fontSize: '3.6rem', fontWeight: 700, lineHeight: 1 }}
        >
          404
        </div>
        <h1 style={{ fontSize: '1.55rem', marginTop: 10, marginBottom: 10 }}>
          Drifted Beyond the Constellation
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 26 }}>
          This sector of space doesn’t hold any stars yet. Let’s guide you back to the shared
          sky.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-secondary">
            <Home size={16} />
            Go Home
          </Link>
          <Link to="/sky" className="btn btn-primary">
            <Telescope size={16} />
            Explore Sky
          </Link>
        </div>
      </div>
    </div>
  );
}
