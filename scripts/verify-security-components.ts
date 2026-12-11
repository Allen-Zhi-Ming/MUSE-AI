import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import * as xlsx from "xlsx";
import { McpOrchestrator } from "../electron/mcp/Orchestrator";
import { createSpreadsheetExport } from "../electron/ipc/spreadsheetExport";

// Synthetic files and process receipts remain inside this worktree's ignored output.
const base = path.resolve("output", "security-component-fixtures");
await mkdir(base, { recursive: true });
const priorRuns = (await readdir(base, { withFileTypes: true })).filter(entry => entry.isDirectory() && entry.name.startsWith("run-"));
assert.ok(priorRuns.length < 20, "Fixture retention limit reached; review old runs before creating more");
const fixture = await mkdtemp(path.join(base, "run-"));
const root = path.join(fixture, "allowed");
await mkdir(root);
const outside = path.join(fixture, "outside.txt");
await writeFile(outside, "private synthetic sentinel", "utf8");

assert.equal(xlsx.version, "0.20.3");
const rows = [["科目", "分數"], ["Math", 91], ["文字", "a,b"]];
for (const bookType of ["xlsx", "xls", "csv"] as const) {
  const wb = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(wb, xlsx.utils.aoa_to_sheet(rows), "Sheet1");
  const bytes = xlsx.write(wb, { type: "buffer", bookType });
  const recovered = xlsx.read(bytes, { type: "buffer" });
  assert.deepEqual(xlsx.utils.sheet_to_json(recovered.Sheets[recovered.SheetNames[0]], { header: 1 }), rows);
}
for (const extension of ["xlsx", "csv"] as const) {
  const bytes = createSpreadsheetExport("科目,分數\nMath,91", extension);
  const recovered = xlsx.read(bytes, { type: "buffer" });
  assert.deepEqual(xlsx.utils.sheet_to_json(recovered.Sheets[recovered.SheetNames[0]], { header: 1, raw: false }), [["科目", "分數"], ["Math", "91"]]);
  if (extension === "csv") assert.notEqual(bytes.subarray(0, 2).toString(), "PK", "CSV must not contain an XLSX archive");
}

const license = await readFile("node_modules/@modelcontextprotocol/server-filesystem/LICENSE");
assert.equal(createHash("sha256").update(license).digest("hex"), "0382b0057770ca05e9c350a50aa3b1c1fea84da0bc81d723bf00b9aa841be58a");
const mcp = new McpOrchestrator();
let pid: number | undefined;
let identity: unknown;
try {
  await mcp.startDefaultServer(root);
  const status = mcp.getStatus();
  assert.equal(status.connected, true);
  assert.ok(status.toolCount > 0);
  pid = (mcp as any).transport?.pid;
  assert.ok(pid && Number.isInteger(pid));
  if (process.platform === "win32") {
    identity = JSON.parse(execFileSync("powershell.exe", ["-NoProfile", "-Command", `Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}' | Select-Object ProcessId,Name,CreationDate,ExecutablePath | ConvertTo-Json -Compress`], { encoding: "utf8" }));
  } else identity = { pid };
  await writeFile(path.join(fixture, "runtime-receipt.json"), JSON.stringify({ project: "Muse AI Evo", task: process.env.CODEX_THREAD_ID ?? "unknown", kind: "short-lived-mcp-fixture", root, pid, identity, started: new Date().toISOString() }, null, 2));
  const inside = path.join(root, "synthetic.txt");
  const written: any = await mcp.callTool("write_file", { path: inside, content: "synthetic only" });
  assert.notEqual(written.isError, true);
  assert.equal(await readFile(inside, "utf8"), "synthetic only");
  const read: any = await mcp.callTool("read_file", { path: inside });
  assert.notEqual(read.isError, true);
  assert.ok(JSON.stringify(read).includes("synthetic only"));
  const denied: any = await mcp.callTool("read_file", { path: outside });
  assert.equal(denied.isError, true, "MCP must reject paths outside its configured root");
} finally {
  await mcp.stop();
}
assert.equal(mcp.getStatus().connected, false);
if (pid) {
  let alive = true;
  try { process.kill(pid, 0); } catch (err: any) { if (err.code === "ESRCH") alive = false; else throw err; }
  assert.equal(alive, false, "the fixture MCP child must exit after cooperative close");
  await writeFile(path.join(fixture, "runtime-exit.json"), JSON.stringify({ pid, identity, exited: true, checked: new Date().toISOString() }, null, 2));
}
console.log(`SECURITY_COMPONENTS=PASS fixture=${fixture}`);
