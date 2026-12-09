import fs from 'fs';
import path from 'path';
import config from '../config';

const MANIFEST_PATH = path.resolve(__dirname, '../../public/dist/manifest.json');
const ENTRY_ORDER = ['vendor.js', 'main.js'];
const FALLBACK = ['/static/dist/vendor.js', '/static/dist/main.js'];

let cached = null;

/** Script URLs for the client bundle, resolved through webpack's manifest (hashed names in prod). */
export default function getClientScripts() {
  if (cached && config.isProd) return cached;
  try {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    cached = ENTRY_ORDER.filter((key) => manifest[key]).map((key) => manifest[key]);
  } catch {
    cached = FALLBACK; // bundle not built yet (first seconds of `npm run dev`)
  }
  return cached;
}
