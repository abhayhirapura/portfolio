const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeout || 12000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
      signal: controller.signal,
    });
    const isJson = (res.headers.get('content-type') || '').includes('application/json');
    const body = isJson ? await res.json() : null;
    if (!res.ok) {
      const error = new Error(body?.message || `Request failed (${res.status})`);
      error.status = res.status;
      error.code = body?.code;
      throw error;
    }
    return body;
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  health: () => request('/health'),

  getPortfolio: () => request('/portfolio', { timeout: 8000 }),

  submitContact: (payload) =>
    request('/contact', { method: 'POST', body: JSON.stringify(payload), timeout: 15000 }),

  track: (event) => {
    const body = JSON.stringify({
      ...event,
      path: typeof window !== 'undefined' ? window.location.pathname : '/',
    });
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(`${API_BASE}/analytics/events`, blob)) return;
    }
    fetch(`${API_BASE}/analytics/events`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  },

  ask: (question) =>
    request('/assistant/ask', {
      method: 'POST',
      body: JSON.stringify({ question }),
      timeout: 25000,
    }),

  admin: {
    login: (email, password) =>
      request('/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    logout: () => request('/admin/logout', { method: 'POST' }),
    me: () => request('/admin/me'),
    changePassword: (currentPassword, newPassword) =>
      request('/admin/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      }),
    messages: (query = '') => request(`/admin/messages${query}`),
    updateMessage: (id, payload) =>
      request(`/admin/messages/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    deleteMessage: (id) => request(`/admin/messages/${id}`, { method: 'DELETE' }),
    replyToMessage: (id, body) =>
      request(`/admin/messages/${id}/reply`, { method: 'POST', body: JSON.stringify({ body }) }),
    retryNotification: (id) =>
      request(`/admin/messages/${id}/retry-notification`, { method: 'POST' }),
    projects: () => request('/admin/projects'),
    createProject: (payload) => request('/admin/projects', { method: 'POST', body: JSON.stringify(payload) }),
    updateProject: (id, payload) =>
      request(`/admin/projects/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    deleteProject: (id) => request(`/admin/projects/${id}`, { method: 'DELETE' }),
    updateContent: (payload) =>
      request('/admin/content', { method: 'PATCH', body: JSON.stringify(payload) }),
    analytics: () => request('/admin/analytics'),
    uploadResume: (file) => uploadFile('/admin/resume', file),
    uploadProjectImage: (id, file) => uploadFile(`/admin/projects/${id}/image`, file),
  },
};

async function uploadFile(path, file) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    credentials: 'include',
    body: form,
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(body?.message || `Upload failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return body;
}

export { API_BASE };
