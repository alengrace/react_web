import { RequestStatus } from '../../shared/constants/requestStatus';
import * as types from './actionTypes';
import authReducer, { initialState } from './reducer';

describe('auth reducer', () => {
  it('returns the initial state', () => {
    expect(authReducer(undefined, { type: '@@INIT' })).toBe(initialState);
  });

  it('stores token and user on login success', () => {
    const state = authReducer(initialState, {
      type: types.LOGIN_SUCCESS,
      payload: { token: 'abc', user: { id: 'u1', name: 'Ada' } },
    });
    expect(state.get('token')).toBe('abc');
    expect(state.getIn(['user', 'name'])).toBe('Ada');
    expect(state.get('status')).toBe(RequestStatus.SUCCEEDED);
    expect(state.get('initialized')).toBe(true);
  });

  it('keeps the error and clears credentials on failure', () => {
    const state = authReducer(initialState.set('token', 'old'), {
      type: types.LOGIN_FAILURE,
      error: 'Invalid email or password',
    });
    expect(state.get('token')).toBeNull();
    expect(state.get('error')).toBe('Invalid email or password');
  });

  it('resets on logout but remembers the session check and the reason', () => {
    const loggedIn = authReducer(initialState, {
      type: types.LOGIN_SUCCESS,
      payload: { token: 'abc', user: { id: 'u1', name: 'Ada' } },
    });
    const state = authReducer(loggedIn, { type: types.LOGOUT, payload: { reason: 'expired' } });
    expect(state.get('token')).toBeNull();
    expect(state.get('user')).toBeNull();
    expect(state.get('initialized')).toBe(true);
    expect(state.get('error')).toBe('expired');
  });

  it('does not mutate the previous state', () => {
    const before = initialState;
    authReducer(before, { type: types.LOGIN_REQUEST });
    expect(before.get('status')).toBe(RequestStatus.IDLE);
  });
});
