import LoginPage from '../features/auth/pages/LoginPage';
import BookingsPage from '../features/bookings/pages/BookingsPage';
import { fetchServiceById, fetchServices } from '../features/services/actions';
import HomePage from '../features/services/pages/HomePage';
import ServiceDetailPage from '../features/services/pages/ServiceDetailPage';
import NotFoundPage from '../shared/components/NotFoundPage';

/**
 * Single route table shared by the client router and the SSR server.
 *  - loadData: thunk the server awaits before rendering (isomorphic data fetching)
 *  - requiresAuth: wrapped in <ProtectedRoute>
 *  - status: HTTP status the server responds with
 */
const routes = [
  { path: '/', Component: HomePage, loadData: () => fetchServices() },
  {
    path: '/services/:serviceId',
    Component: ServiceDetailPage,
    loadData: ({ params }) => fetchServiceById(params.serviceId),
  },
  { path: '/login', Component: LoginPage },
  { path: '/bookings', Component: BookingsPage, requiresAuth: true },
  { path: '*', Component: NotFoundPage, status: 404 },
];

export default routes;
