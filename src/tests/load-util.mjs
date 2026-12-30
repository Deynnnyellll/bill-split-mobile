// Test helper: loads a util from src/utils/<name>.jsx into Node.
// Node can't import .jsx directly, so the file is copied to a .mjs file inside
// node_modules/.cache. That location lets bare imports (e.g. lz-string) resolve.
// The utils used here contain no JSX syntax, only ES module code.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const cacheDir = path.join(root, 'node_modules', '.cache', 'test-modules');

export async function loadUtil(name) {
  const source = readFileSync(path.join(root, 'src', 'utils', `${name}.jsx`), 'utf8');
  mkdirSync(cacheDir, { recursive: true });
  // Local imports point at other utils (e.g. './split-ratio'); map them to their
  // cached .mjs copies so they resolve from the cache folder.
  const rewritten = source.replace(/from '\.\/([\w-]+)'/g, "from './$1.mjs'");
  const out = path.join(cacheDir, `${name}.mjs`);
  writeFileSync(out, rewritten);
  // Make sure the imported local util is also cached.
  for (const dep of source.matchAll(/from '\.\/([\w-]+)'/g)) {
    await loadUtil(dep[1]);
  }
  return import(pathToFileURL(out).href);
}
