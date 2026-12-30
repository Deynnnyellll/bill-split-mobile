# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

## Testing

- Run `npm test`. Tests live in `src/tests/*.test.mjs` and use Node's built-in `node:test`. Do not add a test framework without asking.
- To test a `.jsx` util, import it with `loadUtil('<name>')` from `src/tests/load-util.mjs`. Do not import `.jsx` files directly from tests.
- Utils under test must stay free of JSX and React Native imports. Keep the logic pure so it can run in Node.
- Add a test for any change to `parse-receipt-lines.jsx`, `split-ratio.jsx`, or `share-code.jsx`.
- Use `npx eslint <path>` to lint changed files.

## Receipt OCR

- OCR runs in the browser with tesseract.js v7. Engine files are in `public/tesseract/`. `workerBlobURL: false` is required in `createWorker` (see `src/utils/receipt-ocr.jsx`).
- `src/utils/parse-receipt-lines.jsx` turns OCR lines into item suggestions. Sample receipts are in `src/ocr datasets/`. Check parser changes against them before finishing.

## Shell

- `timeout` is not available on macOS. Run long commands without it.
- Write multi-line scripts with the editor tool instead of a heredoc in `run_commands`. Heredocs have broken in this environment.
