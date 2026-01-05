/** next.config.js */
const path = require('path');

const nextConfig = {
  reactStrictMode: true,
  experimental: { appDir: true },
  webpack: (config, { isServer }) => {
    // Alias RN async storage to browser shim
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      '@react-native-async-storage/async-storage': path.resolve(__dirname, 'shims/async-storage.ts'),
    };

    // Prevent webpack trying to polyfill certain node builtins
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
