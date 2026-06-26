const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
export const SERVER_URL = API_URL.replace('/api/v1', '');

export function getToken() {
  return localStorage.getItem('tempo_admin_token');
}

export function setToken(token) {
  localStorage.setItem('tempo_admin_token', token);
}

export function clearToken() {
  localStorage.removeItem('tempo_admin_token');
}

export function assetUrl(path) {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('blob:')) return path;
  return `${SERVER_URL}${path}`;
}

export async function api(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = { ...options.headers };

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    throw err;
  }

  return data;
}

export const authApi = {
  login: (email, password) =>
    api('/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => api('/admin/logout', { method: 'POST' }),
  me: () => api('/admin/me'),
  sessions: () => api('/admin/sessions'),
  revokeSession: (id) => api(`/admin/sessions/${id}`, { method: 'DELETE' }),
};

export const settingsApi = {
  get: () => api('/settings'),
  update: (formData) => api('/settings', { method: 'PUT', body: formData }),
};

export const toursApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api(`/tours/manage/list${qs ? `?${qs}` : ''}`);
  },
  get: (id) => api(`/tours/manage/${id}`),
  create: (formData) => api('/tours', { method: 'POST', body: formData }),
  update: (id, formData) => api(`/tours/${id}`, { method: 'PUT', body: formData }),
  cancel: (id) => api(`/tours/${id}/cancel`, { method: 'PATCH' }),
  delete: (id) => api(`/tours/${id}`, { method: 'DELETE' }),
  initRecurrence: (id) => api(`/tours/${id}/init-recurrence`, { method: 'POST' }),
  duplicate: (id, body) =>
    api(`/tours/${id}/duplicate`, { method: 'POST', body: JSON.stringify(body) }),
  getGroup: (groupId) => api(`/tours/group/${groupId}`),
  endGroup: (groupId) => api(`/tours/group/${groupId}/end`, { method: 'PATCH' }),
};

export const leadsApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api(`/leads${qs ? `?${qs}` : ''}`);
  },
  update: (id, body) => api(`/leads/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  convert: (id, body = {}) =>
    api(`/leads/${id}/convert`, { method: 'POST', body: JSON.stringify(body) }),
};

export const bookingsApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api(`/bookings${qs ? `?${qs}` : ''}`);
  },
  update: (id, body) => api(`/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
};

export const contactApi = {
  list: () => api('/contact'),
};

export const dashboardApi = {
  getStats: () => api('/admin/dashboard'),
};

export const mainCategoriesApi = {
  list: () => api('/main-categories/manage/list'),
  get: (id) => api(`/main-categories/manage/${id}`),
  create: (formData) => api('/main-categories', { method: 'POST', body: formData }),
  update: (id, formData) => api(`/main-categories/${id}`, { method: 'PUT', body: formData }),
  delete: (id) => api(`/main-categories/${id}`, { method: 'DELETE' }),
};

export const contentApi = {
  listTestimonials: () => api('/content/testimonials/manage/list'),
  createTestimonial: (body) => api('/content/testimonials', { method: 'POST', body: JSON.stringify(body) }),
  updateTestimonial: (id, body) => api(`/content/testimonials/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTestimonial: (id) => api(`/content/testimonials/${id}`, { method: 'DELETE' }),
  listFaqs: () => api('/content/faqs/manage/list'),
  createFaq: (body) => api('/content/faqs', { method: 'POST', body: JSON.stringify(body) }),
  updateFaq: (id, body) => api(`/content/faqs/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteFaq: (id) => api(`/content/faqs/${id}`, { method: 'DELETE' }),
};
