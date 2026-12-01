import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Telescope, Heart, Compass, PlayCircle } from 'lucide-react';

export default function AboutPage({ onOpenShareModal }) {
  return (
    <div className="container" style={{ paddingTop: 48, paddingBottom: 80 }}>
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ maxWidth: 860, margin: '0 auto' }}
      >
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <span className="badge-pill badge-cyan" style={{ marginBottom: 16 }}>
            <Compass size={13} />
            About STARFALL
          </span>
          <h1
            style={{
              fontSize: 'clamp(2rem, 4vw, 3.1rem)',
              fontWeight: 700,
              lineHeight: 1.15,
              marginBottom: 18,
            }}
          >
            “A little happiness can light up{' '}
            <span className="text-cosmic-gradient">someone’s entire universe.</span>”
          </h1>
          <p
            style={{
              fontSize: '1.08rem',
              color: 'var(--text-secondary)',
              maxWidth: 680,
              margin: '0 auto',
              lineHeight: 1.75,
            }}
          >
            STARFALL is built on a simple conviction: joy doesn’t need to be monumental to be
            luminous. When everyday moments of kindness, pride, and gratitude come together in
            one shared sky, we discover how connected our humanity truly is.
          </p>
        </div>

        {/* How STARFALL Works */}
        <div style={{ marginBottom: 48 }}>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 700, marginBottom: 20 }}>
            How STARFALL Works
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 18,
            }}
          >
            {[
              {
                step: '01',
                title: 'Share a Moment',
                desc: 'Write a short happy memory—up to 200 characters—along with an optional mood, category, or city.',
                icon: <Sparkles size={22} color="#38bdf8" />,
              },
              {
                step: '02',
                title: 'Launch a Shooting Star',
                desc: 'Your moment is saved persistently and broadcast in real time as an animated shooting star across everyone’s sky.',
                icon: <Telescope size={22} color="#a78bfa" />,
              },
              {
                step: '03',
                title: 'Spread Positivity',
                desc: 'Visitors click stars to read stories, send reactions, discover random stars, and relive the day in Daily Sky Replay.',
                icon: <Heart size={22} color="#f472b6" />,
              },
            ].map((item) => (
              <div key={item.step} className="glass-card" style={{ padding: 24 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 16,
                  }}
                >
                  {item.icon}
                  <span className="font-mono" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    STEP {item.step}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: 8 }}>{item.title}</h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Why Small Moments Matter + Our Mission */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 20,
            marginBottom: 44,
          }}
        >
          <div className="glass-card" style={{ padding: 28 }}>
            <h2 style={{ fontSize: '1.35rem', marginBottom: 12 }}>Why Small Moments Matter</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, fontSize: '0.96rem' }}>
              Modern feeds often reward noise and comparison. STARFALL flips the telescope: a
              finished run, a warm croissant from a neighbor, a fixed bug, or a quiet sunset
              becomes a gentle constellation. Reading someone else’s quiet victory reminds us
              that goodness is happening everywhere, every minute.
            </p>
          </div>

          <div className="glass-card" style={{ padding: 28 }}>
            <h2 style={{ fontSize: '1.35rem', marginBottom: 12 }}>Our Mission</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, fontSize: '0.96rem' }}>
              To build a calm, luminous, zero-toxicity corner of the internet where collective
              optimism takes visual form. Every star is permanent, every reaction is heartfelt,
              and every day’s sky can be replayed like a shared time capsule of light.
            </p>
          </div>
        </div>

        {/* CTA Banner */}
        <div
          className="glass-panel"
          style={{
            padding: '32px 28px',
            textAlign: 'center',
            background:
              'linear-gradient(135deg, rgba(56,189,248,0.14), rgba(139,92,246,0.16), rgba(244,114,182,0.1))',
          }}
        >
          <h2 style={{ fontSize: '1.5rem', marginBottom: 10 }}>
            Ready to add your light to the sky?
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>
            Explore the interactive constellation or launch your own shooting star right now.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/sky" className="btn btn-primary">
              <Telescope size={16} />
              Explore Shared Sky
            </Link>
            <button type="button" onClick={onOpenShareModal} className="btn btn-secondary">
              <Sparkles size={16} />
              Share a Moment
            </button>
            <Link to="/replay" className="btn btn-secondary">
              <PlayCircle size={16} />
              Daily Replay
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
