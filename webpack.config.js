const path = require('path');

module.exports = {
  resolve: {
    alias: {
      // حل مشاكل ajv-keywords
      'ajv-keywords': path.resolve(__dirname, 'node_modules/ajv-keywords/dist/keywords'),
    },
    fallback: {
      // حل مشاكل webpack
      "path": require.resolve("path-browserify"),
      "crypto": require.resolve("crypto-browserify"),
      "stream": require.resolve("stream-browserify"),
      "buffer": require.resolve("buffer"),
    },
  },
  optimize: {
    minimize: true,
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        default: {
          minChunks: 2,
          priority: -20,
          reuseExistingChunk: true,
        },
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          priority: -10,
          chunks: 'all',
        },
      },
    },
  },
  resolveLoader: {
    modules: [
      'node_modules',
      path.resolve(__dirname, 'node_modules/react-scripts/config/webpack.config.js'),
    ],
  },
};