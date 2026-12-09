import { Map, fromJS } from 'immutable';
import { RequestStatus } from '../../shared/constants/requestStatus';
import * as types from './actionTypes';

export const initialState = Map({
  token: null,
  user: null, // Immutable Map once signed in
  status: RequestStatus.IDLE,
  error: null,
  // false until the browser has checked localStorage; always false during SSR.
  initialized: false,
});

export default function authReducer(state = initialState, action) {
  switch (action.type) {
    case types.LOGIN_REQUEST:
      return state.set('status', RequestStatus.LOADING).set('error', null);

    case types.LOGIN_SUCCESS:
    case types.SESSION_RESTORED:
      return state.withMutations((s) =>
        s
          .set('token', action.payload.token)
          .set('user', fromJS(action.payload.user))
          .set('status', RequestStatus.SUCCEEDED)
          .set('error', null)
          .set('initialized', true),
      );

    case types.LOGIN_FAILURE:
      return state.withMutations((s) =>
        s.set('status', RequestStatus.FAILED).set('error', action.error).set('token', null).set('user', null),
      );

    case types.SESSION_CHECKED:
      return state.set('initialized', true);

    case types.LOGOUT:
      return initialState.set('initialized', true).set('error', action.payload?.reason || null);

    default:
      return state;
  }
}
