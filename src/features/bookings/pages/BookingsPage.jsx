import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import EmptyState from '../../../shared/components/EmptyState';
import ErrorMessage from '../../../shared/components/ErrorMessage';
import Spinner from '../../../shared/components/Spinner';
import { RequestStatus } from '../../../shared/constants/requestStatus';
import { cancelBooking, fetchBookings } from '../actions';
import BookingList from '../components/BookingList';
import { selectBookings, selectBookingsError, selectBookingsStatus, selectPendingIds } from '../selectors';

export default function BookingsPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const bookings = useSelector(selectBookings);
  const status = useSelector(selectBookingsStatus);
  const error = useSelector(selectBookingsError);
  const pendingIds = useSelector(selectPendingIds);
  const justBookedId = location.state?.justBookedId;

  useEffect(() => {
    dispatch(fetchBookings());
  }, [dispatch]);

  // Stable callback so memoized rows don't re-render when the page does.
  const handleCancel = useCallback(
    (id) => {
      if (window.confirm('Cancel this booking?')) dispatch(cancelBooking(id));
    },
    [dispatch],
  );

  const isFirstLoad = status !== RequestStatus.SUCCEEDED && bookings.length === 0;

  return (
    <section>
      <h1>My bookings</h1>
      {justBookedId && <div className="alert alert--success">Booking confirmed. The pro has been notified.</div>}
      {error && <ErrorMessage message={error} onRetry={() => dispatch(fetchBookings())} />}

      {isFirstLoad && status !== RequestStatus.FAILED && <Spinner label="Loading your bookings…" />}
      {status === RequestStatus.SUCCEEDED && bookings.length === 0 && (
        <EmptyState title="No bookings yet">
          <Link to="/">Find a service</Link> and book your first pro.
        </EmptyState>
      )}
      {bookings.length > 0 && (
        <BookingList bookings={bookings} pendingIds={pendingIds} highlightedId={justBookedId} onCancel={handleCancel} />
      )}
    </section>
  );
}
