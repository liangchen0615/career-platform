import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// 用户认证
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// 简历管理
export const resumeService = {
  upload: (file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    
    return api.post('/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });
  },
  getAll: () => api.get('/resumes'),
  getById: (id) => api.get(`/resumes/${id}`),
  delete: (id) => api.delete(`/resumes/${id}`),
  getBreakdown: (id) => api.get(`/resumes/${id}/breakdown`),
  matchJob: (id, targetJob) => api.post(`/resumes/${id}/match`, { targetJob }),
};

// 自我总结
export const summaryService = {
  create: (data) => api.post('/summaries', data),
  update: (id, data) => api.put(`/summaries/${id}`, data),
  getByUserId: () => api.get('/summaries'),
  getById: (id) => api.get(`/summaries/${id}`),
};

// 分析报告
export const reportService = {
  create: (resumeId, summaryId) => api.post('/reports', { resumeId, summaryId }),
  getAll: () => api.get('/reports'),
  getById: (id) => api.get(`/reports/${id}`),
  getProgress: (id) => api.get(`/reports/${id}/progress`),
  exportPDF: (id) => api.get(`/reports/${id}/export`, { responseType: 'blob' }),
};

// 趋势数据
export const trendService = {
  getHotTracks: () => api.get('/trends/hot-tracks'),
  getIndustryAnalysis: () => api.get('/trends/industry-analysis'),
};

export default api;
