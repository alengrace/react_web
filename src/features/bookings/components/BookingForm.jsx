import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ErrorMessage from '../../../shared/components/ErrorMessage';
import { RequestStatus } from '../../../shared/constants/requestStatus';
import { formatCurrency, toLocalDateInputValue } from '../../../shared/utils/format';
import { createBooking, resetCreateStatus } from '../actions';
import { selectCreateError, selectCreateFieldErrors, selectCreateStatus } from '../selectors';

const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
const HOUR_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8];
const MAX_NOTES = 500;
const MIN_LEAD_TIME_MS = 60 * 60 * 1000;

function validate({ date, time, notes }) {
  const errors = {};
  if (!date) {
    errors.scheduledAt = 'Choose a date';
  } else if (new Date(`${date}T${time}`).getTime() < Date.now() + MIN_LEAD_TIME_MS) {
    errors.scheduledAt = 'Bookings need at least 1 hour notice';
  }
  if (notes.length > MAX_NOTES) errors.notes = `Keep notes under ${MAX_NOTES} characters`;
  return errors;
}

export default function BookingForm({ service }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const status = useSelector(selectCreateStatus);
  const serverError = useSelector(selectCreateError);
  const serverFieldErrors = useSelector(selectCreateFieldErrors);

  const [form, setForm] = useState({ date: '', time: '09:00', hours: 2, notes: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const errors = { ...serverFieldErrors, ...fieldErrors };

  const total = useMemo(() => service.hourlyRate * form.hours, [service.hourlyRate, form.hours]);
  const minDate = useMemo(() => toLocalDateInputValue(), []);

  useEffect(() => () => dispatch(resetCreateStatus()), [dispatch]);

  const update = (name) => (event) => {
    const value = name === 'hours' ? Number(event.target.value) : event.target.value;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const clientErrors = validate(form);
    setFieldErrors(clientErrors);
    if (Object.keys(clientErrors).length) return;

    const booking = await dispatch(
      createBooking({
        serviceId: service.id,
        scheduledAt: new Date(`${form.date}T${form.time}`).toISOString(),
        hours: form.hours,
        notes: form.notes,
      }),
    );
    if (booking) navigate('/bookings', { state: { justBookedId: booking.id } });
  };

  const submitting = status === RequestStatus.LOADING;

  return (
    <form className="booking-form" onSubmit={handleSubmit} noValidate>
      {serverError && <ErrorMessage message={serverError} />}

      <div className="field-row">
        <div className="field">
          <label htmlFor="booking-date">Date</label>
          <input id="booking-date" type="date" min={minDate} value={form.date} onChange={update('date')} />
        </div>
        <div className="field">
          <label htmlFor="booking-time">Start time</label>
          <select id="booking-time" value={form.time} onChange={update('time')}>
            {TIME_SLOTS.map((slot) => (
              <option key={slot}>{slot}</option>
            ))}
          </select>
        </div>
      </div>
      {errors.scheduledAt && <p className="field__error">{errors.scheduledAt}</p>}

      <div className="field">
        <label htmlFor="booking-hours">Duration</label>
        <select id="booking-hours" value={form.hours} onChange={update('hours')}>
          {HOUR_OPTIONS.map((h) => (
            <option key={h} value={h}>
              {h} hour{h > 1 ? 's' : ''}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="booking-notes">Notes for the pro (optional)</label>
        <textarea
          id="booking-notes"
          rows={3}
          maxLength={MAX_NOTES}
          value={form.notes}
          onChange={update('notes')}
          placeholder="Access instructions, details of the job…"
        />
        {errors.notes && <p className="field__error">{errors.notes}</p>}
      </div>

      <p className="booking-form__total">
        Estimated total <strong>{formatCurrency(total)}</strong>
      </p>
      <button type="submit" className="btn btn--block" disabled={submitting}>
        {submitting ? 'Booking…' : 'Confirm booking'}
      </button>
    </form>
  );
}
