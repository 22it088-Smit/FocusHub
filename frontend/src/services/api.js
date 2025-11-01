import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// attach token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ff_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

// Normalize error into a string
const extractError = (err) => {
  const r = err?.response?.data;
  if (!r) return err?.message || String(err);
  if (typeof r === 'string') return r;
  if (r.error) return typeof r.error === 'string' ? r.error : JSON.stringify(r.error);
  try { return JSON.stringify(r); } catch (e) { return String(r); }
};

// Exported alias that components can use to normalize error shapes before rendering
export const normalizeError = extractError;

// generic helpers
export const get = async (url, params = {}) => {
  try {
    const res = await api.get(url, { params });
    return res.data;
  } catch (err) {
    const e = extractError(err);
    console.error(`GET ${url} failed:`, e);
    return { ok: false, error: e };
  }
};

export const post = async (url, data = {}) => {
  try {
    const res = await api.post(url, data);
    return res.data;
  } catch (err) {
    const e = extractError(err);
    console.error(`POST ${url} failed:`, e);
    return { ok: false, error: e };
  }
};

export const put = async (url, data = {}) => {
  try {
    const res = await api.put(url, data);
    return res.data;
  } catch (err) {
    const e = extractError(err);
    console.error(`PUT ${url} failed:`, e);
    return { ok: false, error: e };
  }
};

// PATCH is required by frontend (habits.js)
export const patch = async (url, data = {}) => {
  try {
    const res = await api.patch(url, data);
    return res.data;
  } catch (err) {
    const e = extractError(err);
    console.error(`PATCH ${url} failed:`, e);
    return { ok: false, error: e };
  }
};

// DELETE helper (named "del" to avoid keyword)
export const del = async (url) => {
  try {
    const res = await api.delete(url);
    return res.data;
  } catch (err) {
    const e = extractError(err);
    console.error(`DELETE ${url} failed:`, e);
    return { ok: false, error: e };
  }
};

/* Task-specific helpers expected by TaskManager.jsx */
export const getTasks = async () => get('/api/tasks');
export const createTask = async (taskData) => post('/api/tasks', taskData);
export const updateTask = async (taskId, taskData) => put(`/api/tasks/${taskId}`, taskData);
export const deleteTask = async (taskId) => del(`/api/tasks/${taskId}`);
export const startTaskSession = async (taskId, minutes = null) => post(`/api/tasks/${taskId}/session`, { minutes });
export const getTaskTime = async (taskId) => get(`/api/tasks/${taskId}/time`);

// Export axios instance as default in case some modules import default
export default api;