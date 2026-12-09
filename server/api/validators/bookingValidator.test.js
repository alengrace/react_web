import { validateCreateBooking } from './bookingValidator';

const NOW = Date.parse('2030-01-01T10:00:00Z');
const valid = { serviceId: 'svc_plumbing', scheduledAt: '2030-01-02T09:00:00Z', hours: 2, notes: ' Ring twice ' };

describe('validateCreateBooking', () => {
  it('accepts a valid booking and normalizes it', () => {
    const { value, errors } = validateCreateBooking(valid, { now: NOW });
    expect(errors).toEqual({});
    expect(value).toEqual({
      serviceId: 'svc_plumbing',
      scheduledAt: '2030-01-02T09:00:00.000Z',
      hours: 2,
      notes: 'Ring twice',
    });
  });

  it('rejects bookings with less than one hour notice', () => {
    const { errors } = validateCreateBooking({ ...valid, scheduledAt: '2030-01-01T10:30:00Z' }, { now: NOW });
    expect(errors.scheduledAt).toMatch(/1 hour/);
  });

  it('rejects out-of-range or fractional hours', () => {
    expect(validateCreateBooking({ ...valid, hours: 0 }, { now: NOW }).errors.hours).toBeDefined();
    expect(validateCreateBooking({ ...valid, hours: 9 }, { now: NOW }).errors.hours).toBeDefined();
    expect(validateCreateBooking({ ...valid, hours: 1.5 }, { now: NOW }).errors.hours).toBeDefined();
  });

  it('reports every invalid field at once', () => {
    const { value, errors } = validateCreateBooking({ notes: 42 }, { now: NOW });
    expect(value).toBeNull();
    expect(Object.keys(errors).sort()).toEqual(['hours', 'notes', 'scheduledAt', 'serviceId']);
  });
});
