// Run manually after changes to the authoritative app documents.
// node scripts/sync-legal-content.mjs [--check] [--source <translations-directory>]
// Never required at runtime or during a Vercel build.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceFlag = process.argv.indexOf('--source');
if (sourceFlag !== -1 && !process.argv[sourceFlag + 1]) throw Error('Missing --source directory.');
const source = sourceFlag === -1 ? resolve(root, '../parplay/src/i18n/translations') : resolve(process.argv[sourceFlag + 1]);
for (const name of ['legal.en.ts', 'legal.nb.ts', 'legal.ts']) {
  const expected = readFileSync(resolve(source, name));
  const destination = resolve(root, 'src/legal/translations', name);
  if (process.argv.includes('--check')) {
    if (!expected.equals(readFileSync(destination))) throw Error('Legal content differs from app: ' + name);
  } else {
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, expected);
  }
}
console.log(process.argv.includes('--check') ? 'Legal content matches app byte for byte.' : 'Legal content synchronized from app.');
