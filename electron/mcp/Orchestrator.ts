import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);

function resolveFilesystemServerEntry() {
  const packageJson = require.resolve("@modelcontextprotocol/server-filesystem/package.json");
  return path.join(path.dirname(packageJson), "dist", "index.js");
}

export class McpOrchestrator {
  private client: Client | null = null;
  private transport: StdioClientTransport | null = null;
  private isConnected = false;
  private availableTools: any[] = [];
  
  constructor() {}

  public async startDefaultServer(basePath: string) {
    if (this.isConnected) return;
    let transport: StdioClientTransport | null = null;
    try {
      console.log(`[MCP] Starting default filesystem server at: ${basePath}`);
      transport = new StdioClientTransport({
        command: process.execPath,
        args: [resolveFilesystemServerEntry(), basePath],
        env: {
          ...getDefaultEnvironment(),
          ELECTRON_RUN_AS_NODE: "1"
        }
      });
      this.transport = transport;

      this.client = new Client({
        name: "muse-mcp-client",
        version: "1.0.0"
      }, {
        capabilities: {}
      });

      await this.client.connect(transport);
      this.isConnected = true;
      console.log("[MCP] Connected to MCP server");

      await this.refreshTools();
    } catch (err) {
      console.error("[MCP] Error starting server:", err);
      if (transport) {
        await transport.close().catch(() => undefined);
      }
      this.transport = null;
      this.client = null;
      this.isConnected = false;
      this.availableTools = [];
    }
  }

  public async refreshTools() {
    if (!this.client || !this.isConnected) return;
    try {
      const result = await this.client.listTools();
      this.availableTools = result.tools;
      console.log(`[MCP] Discovered ${this.availableTools.length} tools`);
    } catch (err) {
      console.error("[MCP] Error listing tools:", err);
    }
  }

  public getTools() {
    return this.availableTools;
  }

  public async callTool(name: string, args: any) {
    if (!this.client || !this.isConnected) throw new Error("MCP Client not connected");
    return await this.client.callTool({ name, arguments: args });
  }

  public getStatus() {
    return {
      connected: this.isConnected,
      toolCount: this.availableTools.length,
      tools: this.availableTools.map(t => t.name)
    };
  }

  public async stop() {
    const transport = this.transport;
    this.transport = null;
    if (transport) {
      await transport.close();
    }
    this.client = null;
    this.isConnected = false;
    this.availableTools = [];
    console.log("[MCP] Disconnected");
  }
}

export const mcpOrchestrator = new McpOrchestrator();
