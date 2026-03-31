import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      "/auth": "http://localhost:4000",
      "/me": "http://localhost:4000",
      "/users": "http://localhost:4000",
      "/favourites": "http://localhost:4000",
      "/properties": "http://localhost:4000",
      "/upload": "http://localhost:4000",
      "/public": "http://localhost:4000",
      "/health": "http://localhost:4000"
    },
    hmr: {
      overlay: false,
    },
  },
  plugins: [react()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
}));
