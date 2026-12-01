import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/sky';

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isRegister) {
        await register({
          username: username.trim(),
          display_name: displayName.trim() || username.trim(),
          email: email.trim(),
          password,
        });
        showToast('Account created! Your sky awaits.', {
          type: 'success',
          title: 'Welcome to STARFALL',
        });
      } else {
        await login({
          identifier: identifier.trim(),
          password,
        });
        showToast('Welcome back under the stars!', { type: 'success' });
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="container"
      style={{
        paddingTop: 48,
        paddingBottom: 80,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: 460,
          padding: '34px 30px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <span className="badge-pill badge-cyan" style={{ marginBottom: 12 }}>
            <Sparkles size={13} />
            {isRegister ? 'Join the Constellation' : 'Welcome Back'}
          </span>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>
            {isRegister ? 'Create your STARFALL account' : 'Sign in to STARFALL'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
            {isRegister
              ? 'Share happy moments and spread positivity across the shared sky.'
              : 'Launch new shooting stars and react to moments around the world.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 6,
            padding: 5,
            borderRadius: 999,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(148,163,184,0.16)',
            marginBottom: 22,
          }}
        >
          <Link
            to="/login"
            style={{
              textAlign: 'center',
              padding: '8px 12px',
              borderRadius: 999,
              fontSize: '0.88rem',
              fontWeight: 600,
              background: !isRegister ? 'rgba(139,92,246,0.34)' : 'transparent',
              color: !isRegister ? '#fff' : 'var(--text-muted)',
            }}
          >
            Login
          </Link>
          <Link
            to="/register"
            style={{
              textAlign: 'center',
              padding: '8px 12px',
              borderRadius: 999,
              fontSize: '0.88rem',
              fontWeight: 600,
              background: isRegister ? 'rgba(139,92,246,0.34)' : 'transparent',
              color: isRegister ? '#fff' : 'var(--text-muted)',
            }}
          >
            Sign Up
          </Link>
        </div>

        {error && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              background: 'rgba(244,63,94,0.14)',
              border: '1px solid rgba(244,63,94,0.42)',
              color: '#fecdd3',
              fontSize: '0.88rem',
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {isRegister ? (
            <>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    marginBottom: 6,
                  }}
                >
                  Username
                </label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g., stargazer_21"
                  required
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    marginBottom: 6,
                  }}
                >
                  Display Name
                </label>
                <input
                  type="text"
                  className="cosmic-input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g., Maya Kapoor"
                  required
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    marginBottom: 6,
                  }}
                >
                  Email Address
                </label>
                <input
                  type="email"
                  className="cosmic-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </>
          ) : (
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: 6,
                }}
              >
                Email or Username
              </label>
              <input
                type="text"
                className="cosmic-input"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="email or username"
                required
              />
            </div>
          )}

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: 6,
              }}
            >
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                className="cosmic-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? 'Minimum 6 characters' : 'Enter your password'}
                style={{ paddingRight: 42 }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#94a3b8',
                }}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary btn-lg"
            style={{ marginTop: 8 }}
          >
            {submitting
              ? isRegister
                ? 'Creating Account...'
                : 'Signing In...'
              : isRegister
                ? 'Create Account'
                : 'Sign In'}
            <ArrowRight size={16} />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
