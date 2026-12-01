import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Heart,
  Star,
  Edit3,
  Trash2,
  Telescope,
  Check,
  Award,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authAPI, momentsAPI, usersAPI } from '../services/api';
import {
  CATEGORY_COLORS,
  REACTION_TYPES,
  formatDateTime,
} from '../services/constants';
import MomentModal from '../components/MomentModal';

const AVATAR_SWATCHES = [
  '#38bdf8',
  '#8b5cf6',
  '#f472b6',
  '#fbbf24',
  '#34d399',
  '#60a5fa',
];

export default function ProfilePage({ onOpenShareModal }) {
  const { user, isAuthenticated, loading: authLoading, updateUserLocal } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('moments');
  const [selectedMoment, setSelectedMoment] = useState(null);

  const [editing, setEditing] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editColor, setEditColor] = useState('#38bdf8');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await usersAPI.myProfile();
      setProfileData(res);
      setEditDisplayName(res.user.display_name || '');
      setEditBio(res.user.bio || '');
      setEditColor(res.user.avatar_color || '#38bdf8');
    } catch (err) {
      showToast(err.message || 'Could not load profile.', { type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, showToast]);

  useEffect(() => {
    if (!authLoading) {
      loadProfile();
    }
  }, [authLoading, loadProfile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await authAPI.updateProfile({
        display_name: editDisplayName.trim(),
        bio: editBio.trim(),
        avatar_color: editColor,
      });
      updateUserLocal(res.user);
      setProfileData((prev) => (prev ? { ...prev, user: res.user } : prev));
      setEditing(false);
      showToast('Profile updated!', { type: 'success' });
    } catch (err) {
      showToast(err.message || 'Could not update profile.', { type: 'error' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeleteMoment = async (e, momentId) => {
    e.stopPropagation();
    try {
      await momentsAPI.remove(momentId);
      showToast('Moment removed from the sky.', { type: 'info' });
      loadProfile();
    } catch (err) {
      showToast(err.message || 'Could not delete moment.', { type: 'error' });
    }
  };

  if (authLoading || loading) {
    return (
      <div className="container" style={{ paddingTop: 48 }}>
        <div className="glass-card" style={{ height: 240, opacity: 0.5 }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ paddingTop: 64, textAlign: 'center' }}>
        <div className="glass-panel" style={{ maxWidth: 460, margin: '0 auto', padding: 36 }}>
          <h1 style={{ fontSize: '1.6rem', marginBottom: 10 }}>Your Constellation Profile</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>
            Sign in to view your shining moments, reactions received, and contribution to
            STARFALL.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
            <Link to="/login" state={{ from: '/profile' }} className="btn btn-secondary">
              Login
            </Link>
            <Link to="/register" state={{ from: '/profile' }} className="btn btn-primary">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const profileUser = profileData?.user || user;
  const stats = profileData?.stats || {
    totalMoments: 0,
    totalReactionsReceived: 0,
    totalReactionsGiven: 0,
    contributionPercent: 0,
    totalSkyMoments: 0,
  };
  const myMoments = profileData?.moments || [];
  const recentReactions = profileData?.recentReactionsGiven || [];
  const initials = (profileUser.display_name || profileUser.username || 'S')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="container" style={{ paddingTop: 36, paddingBottom: 80 }}>
      {/* Profile Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel"
        style={{ padding: '30px 28px', marginBottom: 26 }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <div
              style={{
                width: 82,
                height: 82,
                borderRadius: '50%',
                background: profileUser.avatar_color || '#38bdf8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.75rem',
                fontWeight: 700,
                color: '#030510',
                boxShadow: `0 0 34px ${profileUser.avatar_color || '#38bdf8'}66`,
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>
                  {profileUser.display_name}
                </h1>
                <span className="badge-pill">@{profileUser.username}</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', marginTop: 6, maxWidth: 520 }}>
                {profileUser.bio || 'Stargazer spreading everyday moments of joy across STARFALL.'}
              </p>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginTop: 8,
                  fontSize: '0.8rem',
                  color: 'var(--text-muted)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Calendar size={13} />
                  Joined {formatDateTime(profileUser.created_at)}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="btn btn-secondary btn-sm"
            >
              <Edit3 size={14} />
              {editing ? 'Cancel Edit' : 'Edit Profile'}
            </button>
            <button type="button" onClick={onOpenShareModal} className="btn btn-primary btn-sm">
              <Sparkles size={14} />
              Share New Star
            </button>
          </div>
        </div>

        {/* Inline Edit Profile Form */}
        {editing && (
          <form
            onSubmit={handleSaveProfile}
            style={{
              marginTop: 24,
              paddingTop: 22,
              borderTop: '1px solid rgba(148,163,184,0.16)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
              alignItems: 'end',
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: 6 }}>
                Display Name
              </label>
              <input
                type="text"
                className="cosmic-input"
                value={editDisplayName}
                onChange={(e) => setEditDisplayName(e.target.value)}
                maxLength={40}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: 6 }}>
                Cosmic Bio
              </label>
              <input
                type="text"
                className="cosmic-input"
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="A short note about what makes you smile..."
                maxLength={160}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: 6 }}>
                Avatar Glow
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {AVATAR_SWATCHES.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => setEditColor(swatch)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: swatch,
                      border: editColor === swatch ? '2px solid #fff' : '2px solid transparent',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {editColor === swatch && <Check size={14} color="#030510" />}
                  </button>
                ))}
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn btn-primary btn-sm"
                  style={{ marginLeft: 'auto' }}
                >
                  {savingProfile ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </form>
        )}
      </motion.div>

      {/* Stats Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 16,
          marginBottom: 30,
        }}
      >
        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Total Moments Posted
            </span>
            <Star size={17} color="#fde68a" />
          </div>
          <div className="font-display" style={{ fontSize: '1.9rem', fontWeight: 700 }}>
            {stats.totalMoments}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Reactions Received
            </span>
            <Heart size={17} color="#f472b6" />
          </div>
          <div className="font-display" style={{ fontSize: '1.9rem', fontWeight: 700 }}>
            {stats.totalReactionsReceived}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Reactions Shared
            </span>
            <Sparkles size={17} color="#38bdf8" />
          </div>
          <div className="font-display" style={{ fontSize: '1.9rem', fontWeight: 700 }}>
            {stats.totalReactionsGiven}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Contribution to STARFALL
            </span>
            <Award size={17} color="#a78bfa" />
          </div>
          <div className="font-display" style={{ fontSize: '1.9rem', fontWeight: 700 }}>
            {stats.contributionPercent}%
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            of {stats.totalSkyMoments} total stars in the sky
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={() => setActiveTab('moments')}
            className={`btn btn-sm ${activeTab === 'moments' ? 'btn-primary' : 'btn-secondary'}`}
          >
            MY SHINING MOMENTS ({myMoments.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reactions')}
            className={`btn btn-sm ${activeTab === 'reactions' ? 'btn-primary' : 'btn-secondary'}`}
          >
            MY REACTIONS ({recentReactions.length})
          </button>
        </div>
      </div>

      {activeTab === 'moments' ? (
        myMoments.length === 0 ? (
          <div className="glass-card" style={{ padding: 44, textAlign: 'center' }}>
            <Sparkles size={30} color="#fde68a" style={{ marginBottom: 12 }} />
            <h2 style={{ fontSize: '1.35rem', marginBottom: 8 }}>No shining moments yet</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              Launch your first happy memory into the night sky and watch it shine here.
            </p>
            <button type="button" onClick={onOpenShareModal} className="btn btn-primary">
              Post Your First Star
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(295px, 1fr))',
              gap: 18,
            }}
          >
            {myMoments.map((m) => {
              const catColor = CATEGORY_COLORS[m.category] || '#a78bfa';
              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedMoment(m)}
                  className="glass-card glass-card-hover"
                  style={{
                    padding: 22,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14,
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 12,
                      }}
                    >
                      <span
                        className="badge-pill"
                        style={{
                          fontSize: '0.73rem',
                          background: `${catColor}20`,
                          borderColor: `${catColor}45`,
                        }}
                      >
                        {m.category}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {formatDateTime(m.created_at)}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.98rem', lineHeight: 1.6 }}>“{m.content}”</p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderTop: '1px solid rgba(148,163,184,0.12)',
                      paddingTop: 12,
                    }}
                  >
                    <span className="font-mono" style={{ fontSize: '0.82rem', color: '#f9a8d4' }}>
                      ❤️ {m.reactions?.total || 0} reactions
                    </span>

                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/sky?star=${m.id}`);
                        }}
                        className="btn btn-ghost btn-sm"
                        title="Locate in Sky"
                        style={{ padding: '5px 9px' }}
                      >
                        <Telescope size={15} color="#38bdf8" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteMoment(e, m.id)}
                        className="btn btn-ghost btn-sm"
                        title="Remove star"
                        style={{ padding: '5px 9px' }}
                      >
                        <Trash2 size={15} color="#fb7185" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : recentReactions.length === 0 ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
            You haven’t reacted to any stars yet. Explore the sky and spread some positivity!
          </p>
          <Link to="/sky" className="btn btn-primary btn-sm">
            Explore the Sky
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {recentReactions.map((r) => {
            const meta = REACTION_TYPES.find((t) => t.key === r.reaction_type);
            return (
              <div
                key={r.id}
                onClick={() => navigate(`/sky?star=${r.moment_id}`)}
                className="glass-card glass-card-hover"
                style={{
                  padding: '16px 20px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 14,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.94rem', color: '#f1f5f9', marginBottom: 4 }}>
                    “{r.content}”
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    By {r.author_display_name} · {r.category} · {formatDateTime(r.reacted_at)}
                  </div>
                </div>
                <span className="badge-pill" style={{ background: meta?.bg, borderColor: meta?.border }}>
                  {meta?.emoji} {meta?.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {selectedMoment && (
        <MomentModal
          moment={selectedMoment}
          onClose={() => setSelectedMoment(null)}
          onMomentUpdate={(updated) => {
            setSelectedMoment(updated);
            loadProfile();
          }}
        />
      )}
    </div>
  );
}
