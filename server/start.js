// Entry point: load env vars, then let Babel compile the server and the shared
// React code (src/) on the fly so the same components render on both sides.
require('dotenv/config');
require('@babel/register')({
  extensions: ['.js', '.jsx'],
  ignore: [/node_modules/],
});
require('./index');
