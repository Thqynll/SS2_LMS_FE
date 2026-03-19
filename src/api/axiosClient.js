import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:5000/api', // Thay bằng URL backend
  headers: {
    'Content-Type': 'application/json',
  },
});

//gắn token vào header
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const handleLogout = () => {
  localStorage.removeItem('token'); // Xóa token
  window.location.href = '/login'; // Chuyển hướng về trang login
};

export { handleLogout };

export default axiosClient;