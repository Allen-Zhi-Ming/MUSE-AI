/// <reference types="vite/client" />

import type { IpcRendererApi, MuseApi } from '../electron/preload';

declare global {
  interface Window {
    ipcRenderer?: IpcRendererApi;
    museAPI?: MuseApi;
  }
}

export {};
