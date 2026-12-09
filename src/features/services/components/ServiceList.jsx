import EmptyState from '../../../shared/components/EmptyState';
import ServiceCard from './ServiceCard';

export default function ServiceList({ services }) {
  if (services.length === 0) {
    return <EmptyState title="No services match your search">Try another category or keyword.</EmptyState>;
  }

  return (
    <ul className="service-grid" aria-label="Available services">
      {services.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </ul>
  );
}
