import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { matchRoutes } from 'react-router-dom';
import { Provider } from 'react-redux';
import App from '../../src/app/App';
import routes from '../../src/app/routes';
import configureStore from '../../src/app/store/configureStore';
import { serializeState } from '../../src/app/store/serialize';
import getClientScripts from './assets';
import htmlTemplate from './htmlTemplate';

/**
 * Isomorphic rendering:
 *  1. match the URL against the shared route table,
 *  2. run each matched route's `loadData` thunk to fill a fresh Redux store,
 *  3. render the app to HTML and embed the store state for client hydration.
 */
export default async function renderPage(req, res, next) {
  try {
    const store = configureStore();
    const matches = matchRoutes(routes, req.url) || [];

    await Promise.all(
      matches
        .filter(({ route }) => typeof route.loadData === 'function')
        .map(({ route, params }) => store.dispatch(route.loadData({ params, query: req.query }))),
    );

    const html = renderToString(
      <Provider store={store}>
        <StaticRouter location={req.url}>
          <App />
        </StaticRouter>
      </Provider>,
    );

    const status = matches.find(({ route }) => route.status)?.route.status || 200;
    res
      .status(status)
      .type('html')
      .send(htmlTemplate({ html, state: serializeState(store.getState()), scripts: getClientScripts() }));
  } catch (error) {
    next(error);
  }
}
