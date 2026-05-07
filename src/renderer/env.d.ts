/// <reference types="vite/client" />

interface ElectronAPI {
  minimizeWindow: () => void
  closeWindow: () => void
  flashWindow: () => void
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}

export {}
