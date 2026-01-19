import axios from 'axios';
import { API_BASE } from '../config/api';

const instance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Accept': 'application/json',
  },
  withCredentials: true, // مهم للـ Sanctum cookies إذا كنا نعتمد عليها، لكننا سنعتمد على التوكن
});

// إضافة interceptor لإضافة التوكن لكل الطلبات
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default instance;
