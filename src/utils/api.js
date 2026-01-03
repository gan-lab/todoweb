import axios from 'axios';

// 创建axios实例
const api = axios.create({
  baseURL: 'https://todowebapi-iznrjerjgr.cn-hangzhou.fcapp.run',  // 阿里云 FC 公网地址
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 从localStorage获取token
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
  (response) => {
    // 统一处理响应
    const { code, msg, data } = response.data;
    if (code === 0) {
      return Promise.resolve(data);
    } else if (code === -3) {
      // 令牌失效/过期，清除本地存储并跳转登录页
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      return Promise.reject(new Error(msg));
    } else {
      return Promise.reject(new Error(msg || '请求失败'));
    }
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
