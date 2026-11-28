import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token from localStorage
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('flowpilot_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const api = {
  // Auth
  register: (data: any) => apiClient.post('/auth/register', data),
  login: (data: any) => apiClient.post('/auth/login', data),
  getMe: () => apiClient.get('/auth/me'),

  // Workflows
  getWorkflows: () => apiClient.get('/workflows'),
  getWorkflow: (id: string) => apiClient.get(`/workflows/${id}`),
  createWorkflow: (data: any) => apiClient.post('/workflows', data),
  updateWorkflow: (id: string, data: any) => apiClient.put(`/workflows/${id}`, data),
  deleteWorkflow: (id: string) => apiClient.delete(`/workflows/${id}`),
  duplicateWorkflow: (id: string) => apiClient.post(`/workflows/${id}/duplicate`),
  validateWorkflow: (data: any) => apiClient.post('/workflows/validate', data),
  executeTestRun: (data: any) => apiClient.post('/workflows/execute-test', data),

  // Executions
  getExecutions: () => apiClient.get('/executions'),
  getExecution: (id: string) => apiClient.get(`/executions/${id}`),

  // AI Assistant
  generateWorkflow: (prompt: string, existingWorkflow?: any) =>
    apiClient.post('/ai/generate', { prompt, existingWorkflow }),
  chatAi: (message: string, workflow?: any) =>
    apiClient.post('/ai/chat', { message, workflow }),
  debugWorkflow: (workflow: any) =>
    apiClient.post('/ai/debug', { workflow }),
  optimizeWorkflow: (workflow: any) =>
    apiClient.post('/ai/optimize', { workflow }),
  getSuggestions: (workflow: any) =>
    apiClient.post('/ai/suggest', { workflow }),
  testAiKey: (data: any) =>
    apiClient.post('/ai/test-key', data),

  // Dashboard Metrics
  getDashboardStats: () => apiClient.get('/dashboard/stats'),
};
