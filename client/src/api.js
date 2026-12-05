const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new Error('Cannot connect to the backend. Make sure the Node.js server is running.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || `Request failed (${response.status})`);
  }
  return payload;
}

export const studentApi = {
  health: () => request('/health'),
  getAll: () => request('/students'),
  create: (student) => request('/students', { method: 'POST', body: JSON.stringify(student) }),
  update: (id, student) => request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(student) }),
  remove: (id) => request(`/students/${id}`, { method: 'DELETE' })
};
