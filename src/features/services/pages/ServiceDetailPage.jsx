import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import ErrorMessage from '../../../shared/components/ErrorMessage';
import Spinner from '../../../shared/components/Spinner';
import { RequestStatus } from '../../../shared/constants/requestStatus';
import { formatCurrency } from '../../../shared/utils/format';
import { selectAuthInitialized, selectIsAuthenticated } from '../../auth/selectors';
import BookingForm from '../../bookings/components/BookingForm';
import { fetchServiceById } from '../actions';
import { makeSelectServiceById, selectServiceDetailError, selectServiceDetailStatus } from '../selectors';

export default function ServiceDetailPage() {
  const { serviceId } = useParams();
  const dispatch = useDispatch();
  const selectService = useMemo(makeSelectServiceById, []);

  const service = useSelector((state) => selectService(state, serviceId));
  const status = useSelector((state) => selectServiceDetailStatus(state, serviceId));
  const error = useSelector((state) => selectServiceDetailError(state, serviceId));
  const authInitialized = useSelector(selectAuthInitialized);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  useEffect(() => {
    dispatch(fetchServiceById(serviceId));
  }, [dispatch, serviceId]);

  if (!service) {
    return status === RequestStatus.FAILED ? (
      <>
        <ErrorMessage message={error} />
        <Link to="/">← Back to all services</Link>
      </>
    ) : (
      <Spinner label="Loading service…" />
    );
  }

  return (
    <article className="detail">
      <Link to="/" className="back-link">
        ← All services
      </Link>
      <div className="detail__grid">
        <section className="card">
          <span className="badge">{service.category}</span>
          <h1>{service.name}</h1>
          <p className="muted">by {service.provider}</p>
          <p>{service.description}</p>
          <dl className="facts">
            <div>
              <dt>Rate</dt>
              <dd>{formatCurrency(service.hourlyRate)}/hr</dd>
            </div>
            <div>
              <dt>Rating</dt>
              <dd>
                ★ {service.rating} ({service.reviewCount} reviews)
              </dd>
            </div>
            <div>
              <dt>Typical response</dt>
              <dd>{service.responseTimeMins} min</dd>
            </div>
          </dl>
        </section>

        <aside className="card">
          <h2>Book this service</h2>
          {authInitialized &&
            (isAuthenticated ? (
              <BookingForm service={service} />
            ) : (
              <p>
                <Link to="/login" state={{ from: `/services/${service.id}` }}>
                  Sign in
                </Link>{' '}
                to book this service.
              </p>
            ))}
        </aside>
      </div>
    </article>
  );
}
