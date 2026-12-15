import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getStoredToken = () =>
  localStorage.getItem('stm_token') || sessionStorage.getItem('stm_token');

export const setStoredToken = (token, rememberMe = true) => {
  localStorage.removeItem('stm_token');
  sessionStorage.removeItem('stm_token');
  if (token) {
    if (rememberMe) {
      localStorage.setItem('stm_token', token);
    } else {
      sessionStorage.setItem('stm_token', token);
    }
  }
};

export const clearStoredToken = () => {
  localStorage.removeItem('stm_token');
  sessionStorage.removeItem('stm_token');
};

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const status = error.response?.status;
    if (config && !config._retried && (!error.response || status === 502 || status === 504)) {
      config._retried = true;
      await new Promise((r) => setTimeout(r, 1200));
      return api(config);
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  demoLogin: () => api.post('/auth/demo'),
  getMe: () => api.get('/auth/me'),
};

export const subjectAPI = {
  getAll: () => api.get('/subjects'),
  create: (payload) => api.post('/subjects', payload),
  importBulk: (items) => api.post('/subjects/import', { items }),
  markAttendance: (id, action, date) => api.patch(`/subjects/${id}/attendance`, { action, date }),
  addSlot: (id, payload) => api.post(`/subjects/${id}/slots`, payload),
  removeSlot: (id, slotId) => api.delete(`/subjects/${id}/slots/${slotId}`),
  toggleSyllabus: (id, topicId) => api.patch(`/subjects/${id}/syllabus/${topicId}`),
  remove: (id) => api.delete(`/subjects/${id}`),
};

export const noteAPI = {
  getAll: () => api.get('/notes'),
  create: (payload) => api.post('/notes', payload),
  update: (id, payload) => api.put(`/notes/${id}`, payload),
  remove: (id) => api.delete(`/notes/${id}`),
};

export const assignmentAPI = {
  getAll: () => api.get('/assignments'),
  create: (payload) => api.post('/assignments', payload),
  importBulk: (items) => api.post('/assignments/import', { items }),
  toggle: (id) => api.patch(`/assignments/${id}/toggle`),
  remove: (id) => api.delete(`/assignments/${id}`),
};

export const placementAPI = {
  getAll: () => api.get('/placements'),
  create: (payload) => api.post('/placements', payload),
  update: (id, payload) => api.put(`/placements/${id}`, payload),
  remove: (id) => api.delete(`/placements/${id}`),
};

export const emailAPI = {
  getAll: () => api.get('/emails'),
  create: (payload) => api.post('/emails', payload),
  confirm: (id) => api.post(`/emails/${id}/confirm`),
};

export const integrationAPI = {
  getStatus: () => api.get('/integrations/status'),
};

export const taskAPI = {
  getAll: (params = {}) => api.get('/tasks', { params }),
  getById: (id) => api.get(`/tasks/${id}`),
  create: (payload) => api.post('/tasks', payload),
  update: (id, payload) => api.put(`/tasks/${id}`, payload),
  updateStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }),
  remove: (id) => api.delete(`/tasks/${id}`),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (payload) => api.put('/users/profile', payload),
};

export default api;
