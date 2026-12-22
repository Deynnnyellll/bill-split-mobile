// Web stand-in for @gutenye/ocr-react-native. OCR is native-only; scan is hidden
// on web, so this is never called. It exists only so Metro can bundle the web app.
export default {
  create() {
    return Promise.reject(new Error('OCR is not available on web.'));
  },
};
