import axios from 'axios';
console.log("API URL:", import.meta.env.VITE_API_URL)
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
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
  return response.data;
};

/**
 * POST /auth/register
 * Body: { username, email, password }
 * Returns: { user_id, username, email }
 */
export const registerUser = async (username, email, password) => {
  const response = await axiosClient.post('/auth/register', {
    username,
    email,
    password,
  });
  return response.data;
};

/**
 * GET /auth/me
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
 * GET /documents/
 * Query params: search, file_type, status, page (default 1), page_size (default 10)
 * Returns: { total_count, documents: DocumentResponse[] }
 */
export const getDocumentList = async (params = {}) => {
  const response = await axiosClient.get('/documents/', { params });
  return response.data;
};

/**
 * GET /documents/{document_id}/status
 * Returns processing status for a document
 */
export const getDocumentStatus = async (documentId) => {
  const response = await axiosClient.get(`/documents/${documentId}/status`);
  return response.data;
};

/**
 * GET /documents/{document_id}/view
 * Returns document content (PDF view data)
 */
export const viewDocument = async (documentId) => {
  const response = await axiosClient.get(`/documents/${documentId}/view`);
  return response.data;
};

/**
 * GET /documents/{document_id}/summarize
 * Returns AI-generated HTML summary
 */
export const getDocumentSummary = async (documentId) => {
  const response = await axiosClient.get(`/documents/${documentId}/summarize`);
  return response.data;
};

/**
 * GET /documents/{document_id}/history-pro
 * Returns document history events
 */
export const getDocumentHistory = async (documentId) => {
  const response = await axiosClient.get(`/documents/${documentId}/history-pro`);
  return response.data;
};

/**
 * GET /documents/{document_id}/generated_content
 * Returns AI-generated content for the document
 */
export const getGeneratedContent = async (documentId) => {
  const response = await axiosClient.get(`/documents/${documentId}/generated_content`);
  return response.data;
};

/**
 * POST /documents/{document_id}/generate-quiz
 * Query params: num_questions (default 5), difficulty (EASY|MEDIUM|HARD, default MEDIUM)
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
 * DELETE /documents/{document_id}/delete
 * Deletes a document and its AI data
 */
export const deleteDocument = async (documentId) => {
  const response = await axiosClient.delete(`/documents/${documentId}/delete`);
  return response.data;
};

// ──────────────────────────────────────────────
// Quiz APIs
// ──────────────────────────────────────────────

/**
 * GET /quizzes/
 * Query params: search, file_type, status, page, page_size
 */
export const getQuizzes = async (params = {}) => {
  const response = await axiosClient.get('/quizzes/', { params });
  return response.data;
};

/**
 * GET /quizzes/{quiz_id}
 */
export const getQuizById = async (quizId) => {
  const response = await axiosClient.get(`/quizzes/${quizId}`);
  return response.data;
};

/**
 * DELETE /quizzes/{quiz_id}
 */
export const deleteQuiz = async (quizId) => {
  const response = await axiosClient.delete(`/quizzes/${quizId}`);
  return response.data;
};

/**
 * POST /quizzes/{quiz_id}/submit
 */
export const submitQuiz = async (quizId, answers) => {
  const response = await axiosClient.post(`/quizzes/${quizId}/submit`, { answers });
  return response.data;
};

/**
 * GET /quizzes/{quiz_id}/attempts
 */
export const getQuizAttempts = async (quizId) => {
  const response = await axiosClient.get(`/quizzes/${quizId}/attempts`);
  return response.data;
};

// ──────────────────────────────────────────────
// Essay APIs
// ──────────────────────────────────────────────

/**
 * POST /essays/generate/{document_id}
 */
export const createEssay = async (documentId) => {
  const response = await axiosClient.post(`/essays/generate/${documentId}`);
  return response.data;
};

/**
 * GET /essays/list-by-documents
 */
export const getEssaysOverview = async () => {
  const response = await axiosClient.get('/essays/list-by-documents');
  return response.data;
};

/**
 * GET /essays/{essay_id}
 */
export const getEssayDetail = async (essayId) => {
  const response = await axiosClient.get(`/essays/${essayId}`);
  return response.data;
};

/**
 * POST /essays/{essay_id}/submit
 */
export const submitEssay = async (essayId, textAnswer) => {
  const response = await axiosClient.post(`/essays/${essayId}/submit`, { text_answer: textAnswer });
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