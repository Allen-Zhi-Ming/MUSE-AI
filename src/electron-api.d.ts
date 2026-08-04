export {};

declare global {
  interface Window {
    museAPI?: {
      windowAction: (action: "minimize" | "maximize" | "close" | "resize", payload?: { width: number; height: number; center?: boolean }) => Promise<unknown>;
      state: {
        save: (data: unknown) => Promise<unknown>;
        load: () => Promise<unknown>;
      };
      auth: {
        google: (token: string) => Promise<any>;
      };
      file: {
        parse: (fileData: { name: string; type: string; buffer: ArrayBuffer }) => Promise<any>;
        exportDocument: (data: { filename: string; content: string }) => Promise<any>;
      };
      ai: {
        fetchModels: (params: any) => Promise<any>;
        chat: (params: any) => Promise<any>;
        generateImage: (params: any) => Promise<any>;
        summarize: (params: { content: string }) => Promise<any>;
        onChatStreamData: (callback: (data: any) => void) => () => void;
        onChatStreamDone: (callback: (data: any) => void) => () => void;
      };
      vault?: {
        save: (key: string, value: string) => Promise<unknown>;
        load: (key: string) => Promise<any>;
        delete: (key: string) => Promise<unknown>;
      };
      mcp?: {
        status: () => Promise<any>;
        listTools: () => Promise<any>;
        callTool: (name: string, args: any) => Promise<any>;
      };
    };
    ipcRenderer?: {
      on: (channel: string, listener: (...args: any[]) => void) => unknown;
      off: (channel: string, listener: (...args: any[]) => void) => unknown;
      send: (channel: string, ...args: any[]) => unknown;
      invoke: (channel: string, ...args: any[]) => Promise<any>;
    };
  }
}
