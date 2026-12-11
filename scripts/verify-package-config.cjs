const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const yaml = require('js-yaml');
const { getMainFileMatchers } = require('app-builder-lib/out/fileMatcher.js');

const config = yaml.load(fs.readFileSync(path.join(__dirname, '..', 'electron-builder.yml'), 'utf8'));
const root = path.resolve('synthetic-matcher-root');
const outDir = path.resolve(root, config.directories.output);
for (const input of [path.join(root, 'dist'), path.join(root, 'dist-electron')]) {
  const isWithin = (parent, child) => child === parent || child.startsWith(parent + path.sep);
  assert.ok(!isWithin(input, outDir) && !isWithin(outDir, input), `Packaging output overlaps runtime input: ${input}`);
}
const packager = { info: { projectDir: root, buildResourcesDir: 'build', isPrepackedAppAsar: false, config, debugLogger: { isEnabled: false } } };
const [matcher] = getMainFileMatchers(root, path.join(root, 'package'), x => x, {}, packager, outDir, false);
const filter = matcher.createFilter();
const allowed = (name, directory = false) => filter(path.join(root, name), { isDirectory: () => directory });
for (const name of ['dist/index.html', 'dist/assets/app.js', 'dist-electron/main.js', 'dist-electron/preload.mjs', 'package.json']) {
  assert.ok(allowed(name), `Required runtime path excluded: ${name}`);
}
for (const name of ['workspace_data.json', '.env.local', 'private/draft.txt', 'output/pack-canary.txt', '.antigravity/private.txt', 'dist/.env.local', 'dist/private.key', 'dist/credentials.json', 'dist/id_rsa', 'dist/private/draft.txt', 'dist/cache/test.txt', 'dist-electron/.env.js']) {
  assert.ok(!allowed(name), `Forbidden path included: ${name}`);
}
console.log('PACKAGE_CONFIG=PASS');
