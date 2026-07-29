import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Unknown error';
    return Promise.reject(new Error(message));
  }
);

// ── Analyze ─────────────────────────────────────────────────────────────
export const analyzeCiphertext = (ciphertext) =>
  api.post('/analyze', { ciphertext }).then((r) => r.data);

export const analyzeFile = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/analyze/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data);
};

// ── Dataset ──────────────────────────────────────────────────────────────
export const fetchDatasetStats = () =>
  api.get('/dataset').then((r) => r.data);

export const fetchDatasetSample = (n = 20, label = null) => {
  const params = { n };
  if (label) params.label = label;
  return api.get('/dataset/sample', { params }).then((r) => r.data);
};

// ── Train ────────────────────────────────────────────────────────────────
export const retrainModel = (file = null, useExisting = false) => {
  const form = new FormData();
  if (file) form.append('file', file);
  return api.post(`/train?use_existing=${useExisting}`, file ? form : null, {
    headers: file ? { 'Content-Type': 'multipart/form-data' } : {},
  }).then((r) => r.data);
};

// ── Health ───────────────────────────────────────────────────────────────
export const checkHealth = () =>
  api.get('/health').then((r) => r.data);

export default api;
