import { Map, OrderedMap, Set, fromJS } from 'immutable';
import { RequestStatus } from '../../shared/constants/requestStatus';
import { LOGOUT } from '../auth/actionTypes';
import * as types from './actionTypes';

export const initialState = Map({
  byId: OrderedMap(), // newest first
  status: RequestStatus.IDLE,
  error: null,
  createStatus: RequestStatus.IDLE,
  createError: null,
  createFieldErrors: Map(),
  pendingIds: Set(), // bookings with a cancel request in flight
});

export default function bookingsReducer(state = initialState, action) {
  switch (action.type) {
    case types.FETCH_BOOKINGS_REQUEST:
      return state.set('status', RequestStatus.LOADING).set('error', null);

    case types.FETCH_BOOKINGS_SUCCESS:
      return state
        .set('byId', OrderedMap(action.payload.map((booking) => [booking.id, fromJS(booking)])))
        .set('status', RequestStatus.SUCCEEDED);

    case types.FETCH_BOOKINGS_FAILURE:
      return state.set('status', RequestStatus.FAILED).set('error', action.error);

    case types.CREATE_BOOKING_REQUEST:
      return state.merge({ createStatus: RequestStatus.LOADING, createError: null, createFieldErrors: Map() });

    case types.CREATE_BOOKING_SUCCESS:
      return state
        .set('byId', OrderedMap([[action.payload.id, fromJS(action.payload)]]).concat(state.get('byId')))
        .set('createStatus', RequestStatus.SUCCEEDED);

    case types.CREATE_BOOKING_FAILURE:
      return state.merge({
        createStatus: RequestStatus.FAILED,
        createError: action.error,
        createFieldErrors: Map(action.meta?.fieldErrors || {}),
      });

    case types.RESET_CREATE_STATUS:
      return state.merge({ createStatus: RequestStatus.IDLE, createError: null, createFieldErrors: Map() });

    // Optimistic update: show "cancelled" immediately, roll back on failure.
    case types.CANCEL_BOOKING_REQUEST:
      return state
        .setIn(['byId', action.payload.id, 'status'], 'cancelled')
        .update('pendingIds', (ids) => ids.add(action.payload.id))
        .set('error', null);

    case types.CANCEL_BOOKING_SUCCESS:
      return state
        .setIn(['byId', action.payload.id], fromJS(action.payload))
        .update('pendingIds', (ids) => ids.delete(action.payload.id));

    case types.CANCEL_BOOKING_FAILURE:
      return state
        .setIn(['byId', action.meta.id, 'status'], action.meta.previousStatus)
        .update('pendingIds', (ids) => ids.delete(action.meta.id))
        .set('error', action.error);

    case LOGOUT:
      return initialState; // never keep one user's data around for the next

    default:
      return state;
  }
}
