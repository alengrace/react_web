import { combineReducers } from 'redux';
import authReducer from '../../features/auth/reducer';
import bookingsReducer from '../../features/bookings/reducer';
import servicesReducer from '../../features/services/reducer';

// Each top-level slice is an Immutable.js collection owned by one feature.
const rootReducer = combineReducers({
  auth: authReducer,
  services: servicesReducer,
  bookings: bookingsReducer,
});

export default rootReducer;
