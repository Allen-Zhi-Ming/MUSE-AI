const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const asar = require('@electron/asar');

const root = process.argv[2];
if (!root || !path.isAbsolute(root)) throw new Error('Pass the absolute path to an isolated unpacked app directory');
const resources = path.join(root, 'resources');
const archive = path.join(resources, 'app.asar');
const names = asar.listPackage(archive).map(name => name.replace(/\\/g, '/').replace(/^\/+/, ''));
for (const required of [
  'package.json', 'dist/index.html', 'dist-electron/main.js', 'dist-electron/preload.mjs',
  'node_modules/@modelcontextprotocol/server-filesystem/package.json',
  'node_modules/@modelcontextprotocol/server-filesystem/dist/index.js',
  'node_modules/@modelcontextprotocol/sdk/package.json', 'node_modules/xlsx/LICENSE',
  ...['google-auth-library', 'dotenv', 'xlsx', 'docx', 'pdfkit', 'pdf-parse', '@google/genai', 'openai', 'cheerio'].map(name => `node_modules/${name}/package.json`),
]) assert.ok(names.includes(required), `Missing packaged runtime file: ${required}`);
assert.ok(names.some(name => name.startsWith('dist/assets/') && name.endsWith('.js')), 'Missing renderer assets');
const forbidden = /(?:^|\/)(?:workspace_data\.json|\.env(?:\.[^/]*)?|[^/]+\.(?:pem|key|p12|pfx)|(?:credentials?|service[-_]?account)\.json|id_(?:rsa|ed25519)|private-canary|pack-canary|\.antigravity)(?:\/|$)/i;
for (const name of names) assert.doesNotMatch(name, forbidden, `Forbidden ASAR path: ${name}`);
for (const topLevel of ['output/', 'cache/', 'worktrees/', 'backups/', '.git/', 'src/', 'electron/', 'vendor/', 'private/']) {
  assert.ok(!names.some(name => name.startsWith(topLevel)), `Unexpected root directory: ${topLevel}`);
}
function inspectResources(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const relative = path.relative(resources, full).replace(/\\/g, '/');
    assert.ok(!entry.isSymbolicLink(), `Unexpected resources symlink: ${relative}`);
    assert.doesNotMatch(relative, forbidden, `Forbidden resource path: ${relative}`);
    assert.doesNotMatch(relative, /^(?:output|cache|worktrees|backups|private)(?:\/|$)/i, `Unexpected resource directory: ${relative}`);
    if (entry.isDirectory()) inspectResources(full);
  }
}
inspectResources(resources);
console.log('PACKAGED_BOUNDARY=PASS');
