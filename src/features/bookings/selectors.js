import { createSelector } from 'reselect';

const selectBookingsById = (state) => state.bookings.get('byId');

export const selectBookings = createSelector([selectBookingsById], (byId) =>
  byId.valueSeq().map((booking) => booking.toJS()).toArray(),
);

export const selectBookingsStatus = (state) => state.bookings.get('status');
export const selectBookingsError = (state) => state.bookings.get('error');
export const selectCreateStatus = (state) => state.bookings.get('createStatus');
export const selectCreateError = (state) => state.bookings.get('createError');
export const selectCreateFieldErrors = createSelector([(state) => state.bookings.get('createFieldErrors')], (errors) =>
  errors.toObject(),
);
export const selectPendingIds = (state) => state.bookings.get('pendingIds');
