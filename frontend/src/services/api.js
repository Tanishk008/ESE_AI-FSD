/**
 * Axios API Service
 * Centralized HTTP client with auth token injection
 */
import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — redirect to login
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth APIs ────────────────────────────────────────────────────────────────
export const authAPI = {
  signup: (data) => API.post('/auth/signup', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
};

// ─── Employee APIs ────────────────────────────────────────────────────────────
export const employeeAPI = {
  getAll: (params) => API.get('/employees', { params }),
  search: (params) => API.get('/employees/search', { params }),
  getById: (id) => API.get(`/employees/${id}`),
  create: (data) => API.post('/employees', data),
  update: (id, data) => API.put(`/employees/${id}`, data),
  delete: (id) => API.delete(`/employees/${id}`),
  getAnalytics: () => API.get('/employees/analytics/stats'),
};

// ─── AI APIs ─────────────────────────────────────────────────────────────────
export const aiAPI = {
  recommend: (employeeId) => API.post('/ai/recommend', { employeeId }),
  recommendAll: () => API.post('/ai/recommend-all'),
};

export default API;
