/**
 * One Babel config, three consumers:
 *  - webpack (babel-loader): keep ES modules so webpack can tree-shake, target browsers.
 *  - Node (@babel/register for SSR + benchmarks) and Jest: CommonJS, target the running Node.
 */
module.exports = (api) => {
  const isWebpack = api.caller((caller) => Boolean(caller && caller.name === 'babel-loader'));
  api.cache.using(() => process.env.NODE_ENV);

  const envOptions = isWebpack
    ? { modules: false, targets: 'defaults and supports es6-module' }
    : { targets: { node: 'current' } };

  return {
    presets: [
      ['@babel/preset-env', envOptions],
      ['@babel/preset-react', { runtime: 'automatic' }],
    ],
  };
};
