import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import Spinner from '../../../shared/components/Spinner';
import { selectAuthInitialized, selectIsAuthenticated } from '../selectors';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const initialized = useSelector(selectAuthInitialized);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // On the server (and until the client restores the session) we don't know yet.
  if (!initialized) return <Spinner label="Checking your session…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
