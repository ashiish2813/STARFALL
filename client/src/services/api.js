const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

export function getStoredToken() {
  return localStorage.getItem('starfall_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('starfall_token', token);
  } else {
    localStorage.removeItem('starfall_token');
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({
    success: false,
    message: 'Unexpected response from STARFALL server.',
  }));

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authAPI = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
};

export const momentsAPI = {
  list: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.filter) searchParams.set('filter', params.filter);
    if (params.category && params.category !== 'All') searchParams.set('category', params.category);
    if (params.search) searchParams.set('search', params.search);
    if (params.limit) searchParams.set('limit', String(params.limit));
    const qs = searchParams.toString();
    return request(`/moments${qs ? `?${qs}` : ''}`);
  },
  stats: () => request('/moments/stats'),
  featured: () => request('/moments/featured'),
  random: (excludeId) =>
    request(`/moments/random${excludeId ? `?exclude=${excludeId}` : ''}`),
  replay: (date) => request(`/moments/replay${date ? `?date=${date}` : ''}`),
  getById: (id) => request(`/moments/${id}`),
  create: (payload) =>
    request('/moments', { method: 'POST', body: JSON.stringify(payload) }),
  remove: (id) => request(`/moments/${id}`, { method: 'DELETE' }),
};

export const reactionsAPI = {
  add: (momentId, reactionType) =>
    request(`/reactions/${momentId}`, {
      method: 'POST',
      body: JSON.stringify({ reactionType }),
    }),
  remove: (momentId, reactionType) =>
    request(`/reactions/${momentId}/${reactionType}`, {
      method: 'DELETE',
    }),
};

export const usersAPI = {
  myProfile: () => request('/users/me/profile'),
};
