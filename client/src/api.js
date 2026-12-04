
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
});

// Attach the token to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// If the saved token is rejected, clear it and go to login.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    return Promise.reject(err);
  }
);

export const errorMessage = (err) =>
  err.response?.data?.error?.message ||
  'Something went wrong. Please try again.';

// Today in the browser's local time as YYYY-MM-DD.
export const todayLocal = () => new Date().toLocaleDateString('en-CA');

export default api;
