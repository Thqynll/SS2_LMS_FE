import axios from 'axios';

const axiosClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true', // Skip ngrok browser warning
  },
});

// Attach token to every request
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses globally — auto logout
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Only auto-logout if we're NOT on the login page already
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ──────────────────────────────────────────────
// Auth APIs
// ──────────────────────────────────────────────

/**
 * POST /auth/login
 * Content-Type: application/x-www-form-urlencoded
 * Body: { username, password }
 * Returns: { access_token, token_type }
 */
export const loginUser = async (username, password) => {
  const params = new URLSearchParams();
  params.append('username', username);
  params.append('password', password);
  params.append('grant_type', 'password');

  const response = await axiosClient.post('/auth/login', params, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
  return response.data; // { access_token, token_type }
};

/**
 * POST /auth/register
 * Content-Type: application/json
 * Body: { username, email, password }
 * Returns: { user_id, username, email }
 */
export const registerUser = async (username, email, password) => {
  const response = await axiosClient.post('/auth/register', {
    username,
    email,
    password,
  });
  return response.data; // { user_id, username, email }
};

/**
 * GET /auth/me
 * Requires Bearer token
 * Returns: { user_id, username, email }
 */
export const getMe = async () => {
  const response = await axiosClient.get('/auth/me');
  return response.data;
};

// ──────────────────────────────────────────────
// Document APIs
// ──────────────────────────────────────────────

/**
 * POST /documents/upload
 * Content-Type: multipart/form-data
 * Body: file (binary)
 * Requires Bearer token
 */
export const uploadDocument = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axiosClient.post('/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * POST /documents/{document_id}/generate-quiz
 * Query params: num_questions (default 5), difficulty (EASY|MEDIUM|HARD, default MEDIUM)
 * Requires Bearer token
 */
export const generateQuiz = async (documentId, numQuestions = 5, difficulty = 'MEDIUM') => {
  const response = await axiosClient.post(
    `/documents/${documentId}/generate-quiz`,
    null,
    {
      params: {
        num_questions: numQuestions,
        difficulty,
      },
    }
  );
  return response.data;
};

/**
 * GET /documents
 * Requires Bearer token
 * Returns: Array of documents
 */
export const getDocuments = async () => {
  const response = await axiosClient.get('/documents');
  return response.data;
};

/**
 * GET /document_list
 * Requires Bearer token
 */
export const getDocumentList = async (params = {}) => {
  const response = await axiosClient.get('/document_list', { params });
  return response.data;
};

// ──────────────────────────────────────────────
// Utility
// ──────────────────────────────────────────────

export const handleLogout = () => {
  localStorage.removeItem('token');
  window.location.href = '/login';
};

export default axiosClient;