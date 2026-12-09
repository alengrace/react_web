import { memo } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency, formatDateTime } from '../../../shared/utils/format';

const isCancellable = (booking) => booking.status !== 'cancelled' && Date.parse(booking.scheduledAt) > Date.now();

const BookingRow = memo(function BookingRow({ booking, isPending, highlighted, onCancel }) {
  return (
    <li className={`card booking${highlighted ? ' booking--new' : ''}`}>
      <div>
        <h3>
          <Link to={`/services/${booking.serviceId}`}>{booking.serviceName}</Link>
        </h3>
        <p className="muted">
          {formatDateTime(booking.scheduledAt)} · {booking.hours}h · {booking.provider}
        </p>
        {booking.notes && <p className="booking__notes">“{booking.notes}”</p>}
      </div>
      <div className="booking__aside">
        <span className={`status status--${booking.status}`}>{booking.status}</span>
        <strong>{formatCurrency(booking.total)}</strong>
        {isCancellable(booking) && (
          <button
            type="button"
            className="btn btn--small btn--danger"
            disabled={isPending}
            onClick={() => onCancel(booking.id)}
          >
            Cancel
          </button>
        )}
      </div>
    </li>
  );
});

export default function BookingList({ bookings, pendingIds, highlightedId, onCancel }) {
  return (
    <ul className="booking-list">
      {bookings.map((booking) => (
        <BookingRow
          key={booking.id}
          booking={booking}
          isPending={pendingIds.has(booking.id)}
          highlighted={booking.id === highlightedId}
          onCancel={onCancel}
        />
      ))}
    </ul>
  );
}
