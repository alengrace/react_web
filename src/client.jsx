import { Profiler, StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import App from './app/App';
import configureStore from './app/store/configureStore';
import { deserializeState } from './app/store/serialize';
import { observePageMetrics, onRenderProfile } from './shared/utils/perf';

// Start from the exact state the server rendered with, so hydration matches.
const store = configureStore(deserializeState(window.__PRELOADED_STATE__));
delete window.__PRELOADED_STATE__;

hydrateRoot(
  document.getElementById('root'),
  <StrictMode>
    <Profiler id="App" onRender={onRenderProfile}>
      <Provider store={store}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Provider>
    </Profiler>
  </StrictMode>,
);

if (process.env.NODE_ENV !== 'production') observePageMetrics();
