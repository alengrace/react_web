import * as types from './actionTypes';
import * as authApi from './api';
import { clearStoredToken, getStoredToken, getTokenExpiry, isTokenExpired, storeToken } from '../../shared/utils/token';

export const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please sign in again.';
const MAX_TIMEOUT_MS = 2 ** 31 - 1; // setTimeout overflows above this

let expiryTimer = null;

/** Sign the user out automatically the moment the JWT expires. */
function scheduleAutoLogout(dispatch, token) {
  clearTimeout(expiryTimer);
  const expiry = getTokenExpiry(token);
  if (!expiry) return;
  const delay = Math.max(expiry - Date.now(), 0);
  if (delay < MAX_TIMEOUT_MS) {
    expiryTimer = setTimeout(() => dispatch(logout(SESSION_EXPIRED_MESSAGE)), delay);
  }
}

export const logout = (reason = null) => (dispatch) => {
  clearTimeout(expiryTimer);
  clearStoredToken();
  dispatch({ type: types.LOGOUT, payload: { reason } });
};

export const login = (credentials) => async (dispatch) => {
  dispatch({ type: types.LOGIN_REQUEST });
  try {
    const { token, user } = await authApi.login(credentials);
    storeToken(token);
    scheduleAutoLogout(dispatch, token);
    dispatch({ type: types.LOGIN_SUCCESS, payload: { token, user } });
    return true;
  } catch (error) {
    dispatch({ type: types.LOGIN_FAILURE, error: error.message });
    return false;
  }
};

/** Runs once on app start in the browser: re-validate a stored token with the API. */
export const restoreSession = () => async (dispatch) => {
  const token = getStoredToken();
  if (!token || isTokenExpired(token)) {
    clearStoredToken();
    dispatch({ type: types.SESSION_CHECKED });
    return;
  }

  try {
    const { user } = await authApi.fetchCurrentUser(token);
    scheduleAutoLogout(dispatch, token);
    dispatch({ type: types.SESSION_RESTORED, payload: { token, user } });
  } catch (error) {
    if (error.status === 401) clearStoredToken(); // revoked/invalid; keep it on network errors
    dispatch({ type: types.SESSION_CHECKED });
  }
};

/** Shared by other features' thunks: a 401 from any API call ends the session. Returns true if handled. */
export const handleUnauthorized = (error) => (dispatch) => {
  if (error && error.status === 401) {
    dispatch(logout(SESSION_EXPIRED_MESSAGE));
    return true;
  }
  return false;
};
