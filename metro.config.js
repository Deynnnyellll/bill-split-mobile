// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// @gutenye/ocr-react-native is native-only (TurboModule + bundled ONNX models).
// Metro can't resolve its files for web, so point web imports at an empty stub.
// On iOS/Android the real package is used. Scan is hidden on web (OCR_SUPPORTED).
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web' && moduleName === '@gutenye/ocr-react-native') {
    return {
      type: 'sourceFile',
      filePath: path.join(__dirname, 'src/utils/ocr-web-stub.js'),
    };
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
