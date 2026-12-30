# Bill Splitter 👋

A bill-splitting app with a playful encounter-like theme: a typewriter-effect dialog box, badges, and a step-by-step "party" flow guide you through logging a bill and splitting it between trainers (people). Built with [Expo](https://expo.dev) and Expo Router.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- Web browser (`npm run web`)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

## Project structure

This project uses [file-based routing](https://docs.expo.dev/router/introduction) rooted at `src/app`. Per this project's conventions:

- New route files are authored as `.jsx` (not `.tsx`); existing `.tsx` files don't need to be converted.
- Platform-specific behavior uses Expo/Metro's extension resolution (e.g. `app-tabs.tsx` vs `app-tabs.web.tsx`).
- Path alias `@/*` maps to `src/*`, and `@/assets/*` maps to `assets/`.

## Testing

Unit tests live in `src/tests/` and use Node's built-in test runner (`node:test`), so no extra dependencies are needed.

```bash
npm test
```

| File | Covers |
| --- | --- |
| `parse-receipt-lines.test.mjs` | OCR text lines to item rows (`src/utils/parse-receipt-lines.jsx`) |
| `split-ratio.test.mjs` | Equal and percent splits, shares, validation (`src/utils/split-ratio.jsx`) |
| `share-code.test.mjs` | Share code encode/decode round trip (`src/utils/share-code.jsx`) |

`load-util.mjs` is a helper, not a test. It copies a `.jsx` util to `node_modules/.cache/test-modules/` so Node can import it. Add a new test by creating `src/tests/<name>.test.mjs` and calling `loadUtil('<name>')`.

Not yet covered: the AsyncStorage utils (`split-draft`, `split-history`, `save-pet`), the screens in `src/app`, and the OCR engine. Testing screens would need a UI test setup such as `jest-expo`.

## Receipt scanning

The scan screen (`src/app/scan-receipt.jsx`) runs OCR in the browser with [tesseract.js](https://github.com/naptha/tesseract.js) v7. The engine files are served from `public/tesseract/`. The parser then turns the OCR lines into suggested items, which the user reviews before saving. Sample receipts are in `src/ocr datasets/`.

## Other setup steps

- To set up ESLint for linting, run `npm run lint` (`expo lint`), or follow the guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/).
- Unit tests run with `npm test` (see [Testing](#testing)).
- Learn more about the TypeScript setup in this template in the guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/).

## Learn more

To learn more about developing with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with the [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

**Note:** This project targets Expo SDK ~57. Expo's APIs change frequently between versions — check the versioned docs at https://docs.expo.dev/versions/v57.0.0/ before relying on remembered patterns.
