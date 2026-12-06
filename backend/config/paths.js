import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = typeof import.meta?.url === 'string' ? fileURLToPath(import.meta.url) : '';
const __dirname = __filename ? path.dirname(__filename) : process.cwd();

let isSea = false;
try {
  if (typeof require === 'function') {
    isSea = require('node:sea').isSea();
  }
} catch {
  isSea = false;
}

function getPortableBaseDir() {
  if (isSea) return path.dirname(process.execPath);
  if (fs.existsSync(path.join(process.cwd(), 'config', 'settings.json'))) {
    return process.cwd();
  }
  return null;
}

export function getConfigPath(filename) {
  const portableBase = getPortableBaseDir();
  if (portableBase) {
    return path.join(portableBase, 'config', filename);
  }
  return path.join(__dirname, filename);
}

export function getFrontendDistPath() {
  const portableBase = getPortableBaseDir();
  if (portableBase) {
    return path.join(portableBase, 'frontend', 'dist');
  }
  return path.join(__dirname, '../../frontend/dist');
}
