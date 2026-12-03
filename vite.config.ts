import { defineConfig } from "vite";

export default defineConfig({
  base: "/retrieval-bench/",
  build: {
    target: "es2023",
    assetsInlineLimit: 0,
  },
});
