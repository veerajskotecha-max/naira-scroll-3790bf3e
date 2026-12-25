import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
export default defineConfig({
  root: __dirname,
  base: "./",
  plugins: [react()],
  resolve: { alias: [{ find: "@/lib/nairaFlower/scene", replacement: path.resolve(__dirname, "src/stubs/scene.ts") }, { find: "@", replacement: path.resolve(__dirname, process.env.SRC ?? "../../mirror/src") }], dedupe: ["react", "react-dom"] },
  server: { fs: { strict: false }, port: 4801, host: "127.0.0.1" },
  build: { outDir: process.env.OUT ?? "../dist", emptyOutDir: true, target: "es2020", assetsInlineLimit: 0, rollupOptions: { output: { inlineDynamicImports: true } }, chunkSizeWarningLimit: 900 },
});
