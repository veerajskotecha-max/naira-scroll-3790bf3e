import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
/* What the first lines of the page need of every piece: its colour, whether that is a light one, its picture. */
const first = {
  name: "first",
  transformIndexHtml: (html: string) => {
    const all = JSON.parse(fs.readFileSync(path.resolve(__dirname, "src/colour.json"), "utf8")).filter((p: { jewel?: unknown }) => p.jewel);
    return html.replace("/*PIECES*/{}", JSON.stringify(Object.fromEntries(all.map((p: { handle: string; name: string; colour?: string; field: string; light?: boolean; link?: string; whole: { src: string } }) => [p.handle, { name: p.colour ?? p.name, field: p.field, ...(p.light && { light: 1 }), ...(p.link ? { link: p.link } : { whole: p.whole.src }) }]))));
  },
};
export default defineConfig({
  root: __dirname,
  base: "./",
  plugins: [react(), first],
  resolve: { alias: [{ find: "@/lib/nairaFlower/scene", replacement: path.resolve(__dirname, "src/stubs/scene.ts") }, { find: "@", replacement: path.resolve(__dirname, process.env.SRC ?? "../../mirror/src") }], dedupe: ["react", "react-dom"] },
  server: { fs: { strict: false }, port: 4801, host: "127.0.0.1" },
  build: { outDir: process.env.OUT ?? "../dist", emptyOutDir: true, target: "es2020", assetsInlineLimit: 0, rollupOptions: { output: { inlineDynamicImports: true } }, chunkSizeWarningLimit: 900 },
});
