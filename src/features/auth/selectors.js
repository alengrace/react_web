export const selectToken = (state) => state.auth.get('token');
export const selectIsAuthenticated = (state) => Boolean(state.auth.get('token'));
export const selectAuthInitialized = (state) => state.auth.get('initialized');
export const selectAuthStatus = (state) => state.auth.get('status');
export const selectAuthError = (state) => state.auth.get('error');
export const selectCurrentUserName = (state) => state.auth.getIn(['user', 'name'], null);
