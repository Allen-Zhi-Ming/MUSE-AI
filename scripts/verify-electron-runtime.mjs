import assert from "node:assert/strict";
import path from "node:path";
import { readFile } from "node:fs/promises";

const runtimeConfigUrl = new URL("../electron/mcp/runtimeConfig.ts", import.meta.url);
const { resolveMcpRoot } = await import(runtimeConfigUrl.href);

assert.equal(resolveMcpRoot(undefined), null, "MCP must stay disabled when MUSE_MCP_ROOT is missing");
assert.equal(resolveMcpRoot("   "), null, "MCP must stay disabled when MUSE_MCP_ROOT is blank");
assert.throws(() => resolveMcpRoot("relative/path"), /absolute/i, "relative MCP roots must be rejected");
assert.throws(() => resolveMcpRoot(path.parse(process.cwd()).root), /root/i, "filesystem roots must be rejected");

const safeRoot = path.join(process.cwd(), "fixtures", "..", "workspace");
assert.equal(resolveMcpRoot(safeRoot), path.normalize(safeRoot), "an explicit non-root absolute path must be normalized");

const [main, orchestrator, packageJson, viteConfig] = await Promise.all([
  readFile(new URL("../electron/main.ts", import.meta.url), "utf8"),
  readFile(new URL("../electron/mcp/Orchestrator.ts", import.meta.url), "utf8"),
  readFile(new URL("../package.json", import.meta.url), "utf8"),
  readFile(new URL("../vite.config.ts", import.meta.url), "utf8"),
]);

assert.match(main, /resolveMcpRoot\(/, "Electron startup must resolve an explicit MCP root");
assert.doesNotMatch(main, /startDefaultServer\(\s*["'`]c:[\\/]/i, "Electron must never expose the C: volume by default");
assert.match(main, /await mcpOrchestrator\.stop\(\)/, "Electron shutdown must stop the MCP child process");

assert.doesNotMatch(orchestrator, /\bnpx(?:\.cmd)?\b|["']-y["']/, "MCP startup must not download or execute an unpinned package");
assert.match(orchestrator, /process\.execPath/, "MCP startup must use the packaged Electron executable");
assert.match(orchestrator, /ELECTRON_RUN_AS_NODE/, "the Electron executable must opt into Node mode for the MCP server");
assert.match(orchestrator, /getDefaultEnvironment\(/, "MCP startup must inherit only the SDK safe environment allowlist");
assert.doesNotMatch(orchestrator, /capabilities:\s*\{\s*tools:/, "the client must not advertise a server-only tools capability");

assert.match(viteConfig, /import\s+\{\s*notBundle\s*\}\s+from\s+["']vite-plugin-electron\/plugin["']/, "Electron builds must use the plugin's dependency externalizer");
assert.match(viteConfig, /plugins:\s*\[notBundle\(\)\]/, "Electron main dependencies must remain runtime dependencies");

const parsedPackage = JSON.parse(packageJson);
assert.equal(
  parsedPackage.dependencies?.["@modelcontextprotocol/server-filesystem"],
  "1.0.0",
  "the filesystem MCP server must be an exact runtime dependency",
);

console.log("MUSE_ELECTRON_RUNTIME=PASS");
