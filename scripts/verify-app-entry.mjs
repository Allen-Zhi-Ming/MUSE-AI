import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const routingModuleUrl = new URL("../src/lib/appEntry.ts", import.meta.url);
assert.equal(
  existsSync(fileURLToPath(routingModuleUrl)),
  true,
  "app entry routing must centralize web and packaged-file behavior",
);

const {
  getWorkspaceHref,
  requiresWorkspaceSession,
  resolveAppEntry,
} = await import(routingModuleUrl.href);

const webRoot = new URL("https://muse.example/");
const webWorkspace = new URL("https://muse.example/workspace");
const webWorkspaceChild = new URL("https://muse.example/workspace/project-1");
const fileIndex = new URL("file:///C:/Program%20Files/Muse/resources/app.asar/dist/index.html");
const fileOmnibar = new URL("file:///C:/Program%20Files/Muse/resources/app.asar/dist/index.html#/omnibar");

assert.equal(resolveAppEntry(webRoot), "public-home", "web root must remain the public home");
assert.equal(resolveAppEntry(webWorkspace), "workspace", "web /workspace must enter the workspace");
assert.equal(resolveAppEntry(webWorkspaceChild), "workspace", "web workspace descendants must enter the workspace");
assert.equal(resolveAppEntry(fileIndex), "workspace", "packaged file index must enter the workspace");
assert.equal(resolveAppEntry(fileOmnibar), "omnibar", "packaged #/omnibar must keep the omnibar entry");

assert.equal(requiresWorkspaceSession(webWorkspace), true, "web workspace keeps the existing session gate");
assert.equal(requiresWorkspaceSession(fileIndex), false, "packaged local workspace must not be blocked by the web session gate");

assert.equal(getWorkspaceHref(webRoot), "/workspace", "web CTA must keep the origin-root workspace URL");
assert.equal(getWorkspaceHref(fileIndex), "./index.html", "packaged CTA must stay on the packaged index");
const packagedCtaUrl = new URL(getWorkspaceHref(fileIndex), fileIndex);
assert.equal(packagedCtaUrl.protocol, "file:");
assert.equal(packagedCtaUrl.pathname, fileIndex.pathname);
assert.notEqual(packagedCtaUrl.pathname, "/workspace", "packaged CTA must never resolve to a disk-root /workspace path");

const [app, marketing, electronMain] = await Promise.all([
  readFile(new URL("../src/App.tsx", import.meta.url), "utf8"),
  readFile(new URL("../src/components/MarketingPage.tsx", import.meta.url), "utf8"),
  readFile(new URL("../electron/main.ts", import.meta.url), "utf8"),
]);

assert.match(app, /resolveAppEntry\(window\.location\)/, "App must use the shared entry resolver");
assert.match(app, /requiresWorkspaceSession\(window\.location\)/, "App must keep the web-only session gate explicit");
assert.match(marketing, /getWorkspaceHref\(window\.location\)/, "MarketingPage must use the shared CTA resolver");
assert.equal((marketing.match(/href=\{workspaceHref\}/g) ?? []).length, 3, "all authenticated workspace CTAs must use the safe target");
assert.match(electronMain, /#\/omnibar/, "Electron must preserve the omnibar hash entry");
assert.match(electronMain, /loadFile\(path\.join\(process\.env\.DIST, 'index\.html'\)\)/, "Electron main window must keep loading the packaged index");

console.log("MUSE_AI_APP_ENTRY=PASS");
