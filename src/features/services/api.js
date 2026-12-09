import { http } from '../../shared/api/httpClient';

export const listServices = (query) => http.get('/api/services', { query });

export const getService = (id) => http.get(`/api/services/${encodeURIComponent(id)}`);
