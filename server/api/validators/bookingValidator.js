export const MIN_HOURS = 1;
export const MAX_HOURS = 8;
export const MAX_NOTES_LENGTH = 500;
export const MIN_LEAD_TIME_MS = 60 * 60 * 1000; // bookings need at least 1h notice

/**
 * Validates the body of POST /api/bookings.
 * Returns { value, errors } where errors is a field -> message map (empty when valid).
 */
export function validateCreateBooking(body = {}, { now = Date.now() } = {}) {
  const errors = {};
  const { serviceId, scheduledAt, hours, notes = '' } = body;

  if (typeof serviceId !== 'string' || !serviceId) {
    errors.serviceId = 'Service is required';
  }

  const time = typeof scheduledAt === 'string' ? Date.parse(scheduledAt) : NaN;
  if (Number.isNaN(time)) {
    errors.scheduledAt = 'A valid date and time is required';
  } else if (time < now + MIN_LEAD_TIME_MS) {
    errors.scheduledAt = 'Bookings need at least 1 hour notice';
  }

  if (!Number.isInteger(hours) || hours < MIN_HOURS || hours > MAX_HOURS) {
    errors.hours = `Hours must be a whole number from ${MIN_HOURS} to ${MAX_HOURS}`;
  }

  if (typeof notes !== 'string') {
    errors.notes = 'Notes must be text';
  } else if (notes.length > MAX_NOTES_LENGTH) {
    errors.notes = `Notes must be at most ${MAX_NOTES_LENGTH} characters`;
  }

  return {
    errors,
    value: Object.keys(errors).length
      ? null
      : { serviceId, scheduledAt: new Date(time).toISOString(), hours, notes: notes.trim() },
  };
}
