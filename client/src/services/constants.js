export const MOMENT_CATEGORIES = [
  'Achievement',
  'Friendship',
  'Family',
  'Kindness',
  'Adventure',
  'Everyday Happiness',
  'Personal Growth',
];

export const MOMENT_MOODS = [
  'Grateful',
  'Euphoric',
  'Peaceful',
  'Proud',
  'Hopeful',
  'Loved',
  'Inspired',
];

export const REACTION_TYPES = [
  {
    key: 'love',
    emoji: '❤️',
    label: 'Love',
    color: '#f472b6',
    bg: 'rgba(244, 114, 182, 0.16)',
    border: 'rgba(244, 114, 182, 0.42)',
  },
  {
    key: 'inspiring',
    emoji: '✨',
    label: 'Inspiring',
    color: '#a78bfa',
    bg: 'rgba(139, 92, 246, 0.18)',
    border: 'rgba(139, 92, 246, 0.44)',
  },
  {
    key: 'amazing',
    emoji: '🌟',
    label: 'Amazing',
    color: '#fde68a',
    bg: 'rgba(251, 191, 36, 0.16)',
    border: 'rgba(251, 191, 36, 0.42)',
  },
  {
    key: 'smile',
    emoji: '😊',
    label: 'Made Me Smile',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.16)',
    border: 'rgba(56, 189, 248, 0.42)',
  },
];

export const STAR_TINT_STYLES = {
  cyan: {
    core: '#e0f2fe',
    glow: '#38bdf8',
    halo: 'rgba(56, 189, 248, 0.55)',
  },
  violet: {
    core: '#ede9fe',
    glow: '#8b5cf6',
    halo: 'rgba(139, 92, 246, 0.58)',
  },
  rose: {
    core: '#fce7f3',
    glow: '#f472b6',
    halo: 'rgba(244, 114, 182, 0.58)',
  },
  gold: {
    core: '#fef3c7',
    glow: '#fbbf24',
    halo: 'rgba(251, 191, 36, 0.55)',
  },
  ice: {
    core: '#ffffff',
    glow: '#93c5fd',
    halo: 'rgba(147, 197, 253, 0.55)',
  },
};

export const CATEGORY_COLORS = {
  Achievement: '#fbbf24',
  Friendship: '#f472b6',
  Family: '#fb7185',
  Kindness: '#34d399',
  Adventure: '#38bdf8',
  'Everyday Happiness': '#a78bfa',
  'Personal Growth': '#60a5fa',
};

export function formatDateTime(dateStr) {
  if (!dateStr) return '';
  const iso = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatTimeOnly(dateStr) {
  if (!dateStr) return '';
  const iso = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDayLabel(yyyyMmDd) {
  if (!yyyyMmDd) return '';
  const [y, m, d] = yyyyMmDd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
