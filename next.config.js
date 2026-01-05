const path = require('path');

const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      '@react-native-async-storage/async-storage': path.resolve(__dirname, 'shims/async-storage.js'),
      'pino-pretty': path.resolve(__dirname, 'shims/pino-pretty.js'),
    };
    config.resolve.fallback = {
      ...(config.resolve.fallback || {}),
      fs: false,
      net: false,
      tls: false,
      child_process: false,
      path: false,
      os: false,
    };
    return config;
  },
};

module.exports = nextConfig;
