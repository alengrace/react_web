import { Link } from 'react-router-dom';
import EmptyState from './EmptyState';

export default function NotFoundPage() {
  return (
    <EmptyState title="Page not found">
      The page you are looking for does not exist. <Link to="/">Browse services</Link>
    </EmptyState>
  );
}
