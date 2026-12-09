import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../features/auth/actions';
import { selectAuthInitialized, selectCurrentUserName, selectIsAuthenticated } from '../../features/auth/selectors';

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const initialized = useSelector(selectAuthInitialized);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const userName = useSelector(selectCurrentUserName);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand">
          <span className="brand__mark" aria-hidden="true">●</span> OnDemand
        </Link>
        <nav className="site-nav" aria-label="Main">
          <NavLink to="/" end>
            Services
          </NavLink>
          {isAuthenticated && <NavLink to="/bookings">My bookings</NavLink>}
          {/* Rendered only after the client checks storage, so SSR and hydration markup match. */}
          {initialized &&
            (isAuthenticated ? (
              <>
                <span className="site-nav__user">Hi, {userName}</span>
                <button type="button" className="btn btn--small btn--ghost" onClick={handleLogout}>
                  Sign out
                </button>
              </>
            ) : (
              <NavLink to="/login" className="btn btn--small">
                Sign in
              </NavLink>
            ))}
        </nav>
      </div>
    </header>
  );
}
