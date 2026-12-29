const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// `romcal` ships one bundle per rite; the app only needs the Roman 1969 one (same alias as the Vue app's vite config)
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  romcal: path.resolve(__dirname, 'node_modules/romcal/rites/roman1969/dist/esm/romcal.js'),
};

module.exports = config;
