const path = require('path');
const { WebpackManifestPlugin } = require('webpack-manifest-plugin');

module.exports = (env, argv) => {
  const isProd = argv.mode === 'production';

  return {
    entry: { main: './src/client.jsx' },
    output: {
      path: path.resolve(__dirname, 'public/dist'),
      // Content hashes in production give long-term caching; the SSR server
      // looks the real file names up in manifest.json.
      filename: isProd ? '[name].[contenthash:8].js' : '[name].js',
      publicPath: '/static/dist/',
      clean: true,
    },
    devtool: isProd ? 'source-map' : 'eval-cheap-module-source-map',
    resolve: { extensions: ['.js', '.jsx'] },
    module: {
      rules: [{ test: /\.jsx?$/, exclude: /node_modules/, use: 'babel-loader' }],
    },
    optimization: {
      // Vendor code changes rarely, so it is cached separately from app code.
      splitChunks: {
        cacheGroups: {
          vendor: { test: /[\\/]node_modules[\\/]/, name: 'vendor', chunks: 'all' },
        },
      },
    },
    performance: {
      hints: isProd ? 'warning' : false,
      maxEntrypointSize: 350 * 1024,
      maxAssetSize: 300 * 1024,
    },
    plugins: [new WebpackManifestPlugin({ fileName: 'manifest.json' })],
  };
};
