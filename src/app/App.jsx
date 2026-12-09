import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Route, Routes } from 'react-router-dom';
import { restoreSession } from '../features/auth/actions';
import ProtectedRoute from '../features/auth/components/ProtectedRoute';
import Layout from '../shared/components/Layout';
import routes from './routes';

export default function App() {
  const dispatch = useDispatch();

  // Effects never run during SSR, so the session is restored only in the browser.
  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  return (
    <Layout>
      <Routes>
        {routes.map(({ path, Component, requiresAuth }) => (
          <Route
            key={path}
            path={path}
            element={
              requiresAuth ? (
                <ProtectedRoute>
                  <Component />
                </ProtectedRoute>
              ) : (
                <Component />
              )
            }
          />
        ))}
      </Routes>
    </Layout>
  );
}
