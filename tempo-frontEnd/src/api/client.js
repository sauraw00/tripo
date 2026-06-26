const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
export const SERVER_URL = API_URL.replace('/api/v1', '');

export function assetUrl(path) {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('blob:')) return path;
  return `${SERVER_URL}${path}`;
}

export async function api(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const settingsApi = {
  getPublic: () => api('/settings/public'),
};

export const toursApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api(`/tours${qs ? `?${qs}` : ''}`);
  },
  getBySlug: (slug) => api(`/tours/by-slug/${slug}`),
};

export const mainCategoriesApi = {
  list: () => api('/main-categories'),
  getBySlug: (slug) => api(`/main-categories/by-slug/${slug}`),
};

export const contentApi = {
  listTestimonials: () => api('/content/testimonials'),
  listFaqs: () => api('/content/faqs'),
};

export const leadsApi = {
  create: (body) => api('/leads', { method: 'POST', body: JSON.stringify(body) }),
};

export const contactApi = {
  create: (body) => api('/contact', { method: 'POST', body: JSON.stringify(body) }),
};
