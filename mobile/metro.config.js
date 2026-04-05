const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

config.resolver.alias = {
  '@': path.resolve(__dirname, 'src'),
  '@/components': path.resolve(__dirname, 'components'),
  '@/hooks': path.resolve(__dirname, 'hooks'),
  '@/constants': path.resolve(__dirname, 'constants'),
};

module.exports = config;