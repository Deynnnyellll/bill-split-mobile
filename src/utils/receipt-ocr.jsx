// utils/receipt-ocr.jsx
// PaddleOCR via @gutenye/ocr-react-native (native ONNX).
// NOTE: native-only. It needs a development build (npx expo run:android / run:ios)
// and does not run in Expo Go or the web/PWA build. Web uses manual entry only.
import { Platform } from 'react-native';

export const OCR_SUPPORTED = Platform.OS !== 'web';

let ocrPromise = null;

// Create the OCR engine once and reuse it, since model loading is the slow part.
// The package is required lazily so web bundles never include it.
function getOcr() {
  if (!ocrPromise) {
    ocrPromise = Promise.resolve()
      .then(() => require('@gutenye/ocr-react-native').default.create())
      .catch((err) => {
        ocrPromise = null; // allow a retry on the next scan
        throw err;
      });
  }
  return ocrPromise;
}

/**
 * Runs OCR on a local image file.
 * @param {string} imageUri - file:// URI from the camera or photo picker
 * @returns {Promise<string[]>} text lines, sorted top to bottom
 */
export async function recognizeReceiptText(imageUri) {
  const ocr = await getOcr();
  const lines = await ocr.detect(imageUri);

  return [...lines]
    .sort((a, b) => a.frame.top - b.frame.top || a.frame.left - b.frame.left)
    .map((line) => line.text);
}
