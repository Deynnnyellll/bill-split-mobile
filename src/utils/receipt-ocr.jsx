// utils/receipt-ocr.jsx
// Receipt OCR with one interface and two engines:
//  - Native (iOS/Android): PaddleOCR via @gutenye/ocr-react-native (needs a dev build).
//  - Web / PWA: Tesseract.js (WebAssembly), loaded on first use.
// Both return the same thing: text lines sorted top to bottom, so the scan
// screen and parser don't need to know which engine ran.
import { Platform } from 'react-native';

// Scanning is available on native and on the web/PWA.
export const OCR_SUPPORTED = true;

let nativePromise = null;
let webPromise = null;

// Native engine, created once. Required lazily so the web bundle never loads it.
function getNativeOcr() {
  if (!nativePromise) {
    nativePromise = Promise.resolve()
      .then(() => require('@gutenye/ocr-react-native').default.create())
      .catch((err) => {
        nativePromise = null; // allow a retry on the next scan
        throw err;
      });
  }
  return nativePromise;
}

// Web engine, created once. Every asset is served from this app's own origin
// (public/tesseract/), so no receipt data or model files go to a third-party CDN.
function getWebOcr() {
  if (!webPromise) {
    webPromise = import('tesseract.js')
      .then((mod) => {
        const Tesseract = mod.default ?? mod;
        return Tesseract.createWorker('eng', 1, {
          workerPath: '/tesseract/worker.min.js',
          corePath: '/tesseract/tesseract-core-lstm.js',
          langPath: '/tesseract/lang',
          gzip: true,
          cacheMethod: 'write',
          // Load the worker directly from /tesseract/ instead of wrapping it in a
          // blob: URL. Blob workers have no usable base URL, so the WASM core can't
          // resolve its own files ("Invalid URL" on XMLHttpRequest.open).
          workerBlobURL: false,
        });
      })
      .catch((err) => {
        webPromise = null;
        throw err;
      });
  }
  return webPromise;
}

async function recognizeNative(imageUri) {
  const ocr = await getNativeOcr();
  const lines = await ocr.detect(imageUri);
  return [...lines]
    .sort((a, b) => a.frame.top - b.frame.top || a.frame.left - b.frame.left)
    .map((line) => line.text);
}

async function recognizeWeb(imageUri) {
  const worker = await getWebOcr();
  const { data } = await worker.recognize(imageUri, {}, { blocks: true });

  const lines = (data.blocks ?? []).flatMap((block) =>
    (block.paragraphs ?? []).flatMap((p) => p.lines ?? [])
  );

  return lines
    .filter((line) => line.text && line.text.trim())
    .sort((a, b) => a.bbox.y0 - b.bbox.y0 || a.bbox.x0 - b.bbox.x0)
    .map((line) => line.text.trim());
}

/**
 * Runs OCR on a local image file (native) or an image URL (web).
 * @param {string} imageUri
 * @returns {Promise<string[]>} text lines, sorted top to bottom
 */
export async function recognizeReceiptText(imageUri) {
  return Platform.OS === 'web' ? recognizeWeb(imageUri) : recognizeNative(imageUri);
}
