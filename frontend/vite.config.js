import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
  const env = loadEnv(mode, process.cwd(), "");

  // Use VITE_PROXY_TARGET if set (from Docker), otherwise default to 127.0.0.1 (for local run)
  const proxyTarget =
    process.env.VITE_PROXY_TARGET ||
    env.VITE_PROXY_TARGET ||
    "http://127.0.0.1:9090";

  // Configure HMR port if running in Docker (mapped port)
  const hmrConfig = process.env.VITE_HMR_PORT
    ? {
        clientPort: parseInt(process.env.VITE_HMR_PORT),
      }
    : undefined;

  return {
    plugins: [react()],
    server: {
      port: 3000,
      host: true, // Listen on all addresses
      watch: {
        usePolling: true, // Needed for Docker on Windows
      },
      hmr: hmrConfig,
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
        },
        "/share": {
          target: proxyTarget,
          changeOrigin: true,
        },
        "/ws": {
          target: proxyTarget,
          ws: true,
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: "dist",
      sourcemap: true,
    },
  };
});
