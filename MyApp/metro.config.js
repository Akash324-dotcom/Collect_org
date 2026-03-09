const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Destructure resolver to make it easier to modify
const { resolver } = config;

// Ensure 'json' is in assetExts so Lottie can find it as a file
resolver.assetExts.push('json');

// If your animations use specific source maps, you might also need to add 'lottie'
resolver.assetExts.push('lottie');

module.exports = config;