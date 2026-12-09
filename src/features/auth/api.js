import { http } from '../../shared/api/httpClient';

export const login = ({ email, password }) => http.post('/api/auth/login', { email, password });

export const fetchCurrentUser = (token) => http.get('/api/auth/me', { token });
