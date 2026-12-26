import { defineConfig } from "vite";
// Relative base so the static build works on GitHub Pages under any repo path.
// server.fs.allow: the app shares retrieval code with the Node tools (../tools/lib).
export default defineConfig({ base: "./", server: { fs: { allow: [".."] } } });
