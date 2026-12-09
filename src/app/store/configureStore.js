import * as Immutable from 'immutable';
import { applyMiddleware, compose, createStore } from 'redux';
import { thunk } from 'redux-thunk';
import createPerformanceMonitor from './middleware/performanceMonitor';
import rootReducer from './rootReducer';

/** Creates a new store. Called once per request on the server and once in the browser. */
export default function configureStore(preloadedState) {
  const middleware = [thunk];
  if (process.env.NODE_ENV !== 'production') middleware.push(createPerformanceMonitor());

  const devtoolsCompose =
    typeof window !== 'undefined' && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
      ? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__({ serialize: { immutable: Immutable } })
      : compose;

  return createStore(rootReducer, preloadedState, devtoolsCompose(applyMiddleware(...middleware)));
}
