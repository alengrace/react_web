import { memo } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../../shared/utils/format';

/** Memoized: filtering the list re-renders only cards that appear/disappear. */
function ServiceCard({ service }) {
  return (
    <li className="card service-card">
      <span className="badge">{service.category}</span>
      <h3 className="service-card__title">
        <Link to={`/services/${service.id}`}>{service.name}</Link>
      </h3>
      <p className="muted service-card__provider">by {service.provider}</p>
      <p className="service-card__description">{service.description}</p>
      <div className="service-card__meta">
        <span aria-label={`Rated ${service.rating} out of 5`}>
          ★ {service.rating} <span className="muted">({service.reviewCount})</span>
        </span>
        <strong>{formatCurrency(service.hourlyRate)}/hr</strong>
      </div>
    </li>
  );
}

export default memo(ServiceCard);
