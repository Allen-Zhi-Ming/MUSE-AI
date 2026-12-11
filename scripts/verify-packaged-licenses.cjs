// Verify an explicitly supplied, unsigned electron-builder directory.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const asar = require('@electron/asar');
const root = process.argv[2];
if (!root || !path.isAbsolute(root)) throw new Error('Pass the absolute path to an isolated unpacked app directory');
const resources = path.join(root, 'resources');
const archive = path.join(resources, 'app.asar');
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
for (const entry of [
  { archive: ['node_modules','xlsx','LICENSE'], copy: ['licenses','sheetjs','LICENSE'], expected: '4d2a38ac35cda06a555c84074a819d413339cd3691b822cae50f8f322fe01f64' },
  { archive: ['node_modules','@modelcontextprotocol','server-filesystem','LICENSE'], copy: ['licenses','mcp-filesystem','LICENSE'], expected: '0382b0057770ca05e9c350a50aa3b1c1fea84da0bc81d723bf00b9aa841be58a' },
]) {
  assert.equal(digest(asar.extractFile(archive, path.join(...entry.archive))), entry.expected);
  assert.equal(digest(fs.readFileSync(path.join(resources, ...entry.copy))), entry.expected);
}
for (const parts of [['dist','index.html'],['dist-electron','main.js'],['dist-electron','preload.mjs']]) {
  assert.ok(asar.extractFile(archive,path.join(...parts)).length > 0, `${parts.join('/')} is missing`);
}
const preload = asar.extractFile(archive,path.join('dist-electron','preload.mjs')).toString('utf8');
assert.match(preload, /require\(["']electron["']\)/, 'sandboxed preload must use the Electron CommonJS bridge');
assert.doesNotMatch(preload, /^\s*import\s/m, 'sandboxed preload must not be an ESM preload');
console.log('PACKAGED_LICENSES=PASS');
