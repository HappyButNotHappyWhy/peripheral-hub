import { defineConfig } from 'vite';

// Set by `tauri dev --host` when testing on a physical device / another machine.
const host = process.env.TAURI_DEV_HOST;

// https://v2.tauri.app/start/frontend/vite/
export default defineConfig({
  // Tauri owns the terminal output; don't let Vite clear it.
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host ? { protocol: 'ws', host, port: 1421 } : undefined,
    watch: {
      // Rust sources are watched by Cargo / tauri-cli, not Vite.
      ignored: ['**/src-tauri/**'],
    },
  },
  envPrefix: ['VITE_', 'TAURI_ENV_*'],
  build: {
    // WebView2 on Windows is evergreen Chromium, so modern output is safe.
    target: 'esnext',
  },
});
