import { handleUnauthorized } from '../auth/actions';
import { selectToken } from '../auth/selectors';
import * as bookingsApi from './api';
import * as types from './actionTypes';

export const fetchBookings = () => async (dispatch, getState) => {
  dispatch({ type: types.FETCH_BOOKINGS_REQUEST });
  try {
    const { data } = await bookingsApi.listBookings(selectToken(getState()));
    dispatch({ type: types.FETCH_BOOKINGS_SUCCESS, payload: data });
  } catch (error) {
    if (dispatch(handleUnauthorized(error))) return;
    dispatch({ type: types.FETCH_BOOKINGS_FAILURE, error: error.message });
  }
};

/** Resolves to the created booking, or null on failure (errors are in the store). */
export const createBooking = (input) => async (dispatch, getState) => {
  dispatch({ type: types.CREATE_BOOKING_REQUEST });
  try {
    const { data } = await bookingsApi.createBooking(input, selectToken(getState()));
    dispatch({ type: types.CREATE_BOOKING_SUCCESS, payload: data });
    return data;
  } catch (error) {
    if (!dispatch(handleUnauthorized(error))) {
      dispatch({ type: types.CREATE_BOOKING_FAILURE, error: error.message, meta: { fieldErrors: error.details } });
    }
    return null;
  }
};

export const resetCreateStatus = () => ({ type: types.RESET_CREATE_STATUS });

export const cancelBooking = (id) => async (dispatch, getState) => {
  const previousStatus = getState().bookings.getIn(['byId', id, 'status']);
  dispatch({ type: types.CANCEL_BOOKING_REQUEST, payload: { id } });
  try {
    const { data } = await bookingsApi.cancelBooking(id, selectToken(getState()));
    dispatch({ type: types.CANCEL_BOOKING_SUCCESS, payload: data });
  } catch (error) {
    dispatch({ type: types.CANCEL_BOOKING_FAILURE, error: error.message, meta: { id, previousStatus } });
    dispatch(handleUnauthorized(error));
  }
};
