import { Router } from 'express';
import { db } from '../data/db';
import authenticate from '../middleware/authenticate';
import HttpError from '../utils/HttpError';
import { validateCreateBooking } from '../validators/bookingValidator';

const router = Router();
router.use(authenticate);
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store'); // private, per-user data
  next();
});

router.get('/', (req, res) => {
  res.json({ data: db.listBookingsForUser(req.user.id) });
});

router.post('/', (req, res) => {
  const { value, errors } = validateCreateBooking(req.body);
  if (!value) throw new HttpError(422, 'Please fix the highlighted fields', errors);

  const service = db.findServiceById(value.serviceId);
  if (!service) throw new HttpError(422, 'Service not found', { serviceId: 'Unknown service' });

  if (db.hasActiveDuplicate({ userId: req.user.id, ...value })) {
    throw new HttpError(409, 'You already booked this service for that time');
  }

  const booking = db.createBooking({
    ...value,
    userId: req.user.id,
    serviceName: service.name,
    provider: service.provider,
    total: service.hourlyRate * value.hours,
    status: 'confirmed',
  });

  res.status(201).location(`/api/bookings/${booking.id}`).json({ data: booking });
});

router.patch('/:id', (req, res) => {
  const booking = db.findBookingById(req.params.id);
  // 404 (not 403) for other users' bookings so ids can't be probed.
  if (!booking || booking.userId !== req.user.id) throw new HttpError(404, 'Booking not found');

  if (!req.body || req.body.status !== 'cancelled') {
    throw new HttpError(422, 'Only { "status": "cancelled" } is supported');
  }
  if (booking.status === 'cancelled') throw new HttpError(409, 'Booking is already cancelled');
  if (Date.parse(booking.scheduledAt) <= Date.now()) {
    throw new HttpError(409, 'Past bookings cannot be cancelled');
  }

  res.json({ data: db.updateBooking(booking.id, { status: 'cancelled' }) });
});

export default router;
