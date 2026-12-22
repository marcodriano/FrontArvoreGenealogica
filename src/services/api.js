import axios from 'axios';

const TOKEN_KEY = 'token';
export const SESSION_EXPIRED = 'session-expired';

export const session = {
  get: () => localStorage.getItem(TOKEN_KEY),
  save: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000',
  // O servidor gratuito pode levar cerca de um minuto para acordar.
  timeout: 90_000,
});

http.interceptors.request.use((config) => {
  const token = session.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && session.get()) {
    session.clear();
    window.dispatchEvent(new Event(SESSION_EXPIRED));
  }
  return Promise.reject(error);
});

export function errorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.request) return 'Não foi possível falar com o servidor. Verifique sua conexão e tente de novo.';
  return 'Algo deu errado. Tente de novo.';
}

const data = (promise) => promise.then((response) => response.data);

export const api = {
  wake: () => http.get('/api/health').catch(() => {}),
  login: (body) => data(http.post('/api/auth/login', body)),
  register: (body) => data(http.post('/api/auth/register', body)),
  guest: () => data(http.post('/api/auth/guest')),
  me: () => data(http.get('/api/auth/me')),
  setFocus: (focusMember) => data(http.patch('/api/auth/me', { focusMember })),
  deleteAccount: (password) => data(http.delete('/api/auth/me', { data: { password } })),

  listMembers: () => data(http.get('/api/members')),
  createMember: (body) => data(http.post('/api/members', body)),
  updateMember: (id, body) => data(http.put(`/api/members/${id}`, body)),
  deleteMember: (id) => data(http.delete(`/api/members/${id}`)),
  link: (id, body) => data(http.post(`/api/members/${id}/links`, body)),
  unlink: (id, targetId) => data(http.delete(`/api/members/${id}/links/${targetId}`)),
};
