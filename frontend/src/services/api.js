import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Turn every failure into an Error with a readable message
api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message;
    if (error.response) {
      const { message: serverMessage, errors } = error.response.data || {};
      message = errors && errors.length ? errors.join('. ') : serverMessage;
      message = message || `Request failed (status ${error.response.status})`;
    } else {
      message = 'Cannot reach the server. Check that the backend is running and VITE_API_URL is correct.';
    }
    const friendly = new Error(message);
    friendly.status = error.response?.status;
    return Promise.reject(friendly);
  }
);

export const getApplications = async (params = {}) => (await api.get('/applications', { params })).data.data;
export const getApplication = async (id) => (await api.get(`/applications/${id}`)).data.data;
export const createApplication = async (payload) => (await api.post('/applications', payload)).data.data;
export const updateApplication = async (id, payload) => (await api.put(`/applications/${id}`, payload)).data.data;
export const deleteApplication = async (id) => (await api.delete(`/applications/${id}`)).data;
export const getDashboardStats = async () => (await api.get('/dashboard/stats')).data.data;
