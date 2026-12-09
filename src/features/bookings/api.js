import { http } from '../../shared/api/httpClient';

export const listBookings = (token) => http.get('/api/bookings', { token });

export const createBooking = (input, token) => http.post('/api/bookings', input, { token });

export const cancelBooking = (id, token) =>
  http.patch(`/api/bookings/${encodeURIComponent(id)}`, { status: 'cancelled' }, { token });
