import axios from 'axios';

export const TOKEN_KEY = 'antixor_token';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const errMsg = (e) => e?.response?.data?.message || (e?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Is the backend running?' : e?.message) || 'Something went wrong';
export const money = (n) => `${import.meta.env.VITE_CURRENCY || '$'}${Number(n || 0).toFixed(2)}`;
export default api;
