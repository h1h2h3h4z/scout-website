import axios from 'axios';

export const API_URL =
   'http://192.168.1.107:10000';
// process.env.REACT_APP_API_URL ||
const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('user');
  if (stored) {
    try {
      const user = JSON.parse(stored);
      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    } catch {
      /* ignore */
    }
  }
  return config;
});

export const uploadUrl = (filename) =>
  filename ? `${API_URL}/uploads/${filename}` : null;

export const exportExcelUrl = (groupId) =>
  groupId ? `${API_URL}/exporttoexcel/${groupId}` : `${API_URL}/exporttoexcel`;

export default api;
