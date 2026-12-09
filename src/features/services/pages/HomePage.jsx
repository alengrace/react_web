import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ErrorMessage from '../../../shared/components/ErrorMessage';
import Spinner from '../../../shared/components/Spinner';
import { RequestStatus } from '../../../shared/constants/requestStatus';
import { fetchServices } from '../actions';
import ServiceFilters from '../components/ServiceFilters';
import ServiceList from '../components/ServiceList';
import { selectCategories, selectListError, selectListStatus, selectVisibleServices } from '../selectors';

export default function HomePage() {
  const dispatch = useDispatch();
  const status = useSelector(selectListStatus);
  const error = useSelector(selectListError);
  const services = useSelector(selectVisibleServices);
  const categories = useSelector(selectCategories);

  // No-op after SSR: the store arrives pre-filled and the cache is fresh.
  useEffect(() => {
    dispatch(fetchServices());
  }, [dispatch]);

  return (
    <section>
      <header className="hero">
        <h1>Trusted local pros, on demand</h1>
        <p className="muted">Book vetted plumbers, cleaners, trainers and more — often within the hour.</p>
      </header>

      <ServiceFilters categories={categories} />

      {status === RequestStatus.FAILED && (
        <ErrorMessage message={error} onRetry={() => dispatch(fetchServices({ force: true }))} />
      )}
      {(status === RequestStatus.IDLE || status === RequestStatus.LOADING) && <Spinner label="Loading services…" />}
      {status === RequestStatus.SUCCEEDED && <ServiceList services={services} />}
    </section>
  );
}
