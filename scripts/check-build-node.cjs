const [major, minor] = process.versions.node.split('.').map(Number);
if (major !== 24 || minor < 15) {
  console.error(`Desktop build requires Node.js >=24.15.0 <25; running ${process.version}.`);
  process.exit(1);
}
