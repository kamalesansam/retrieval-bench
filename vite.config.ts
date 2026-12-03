import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import type { Results } from "./src/results.ts";
import { fillTokens, siteTokens } from "./src/site-tokens.ts";

const base = "/retrieval-bench/";

/** Fills the {{numbers}} in the HTML from results.json, so the page says what the eval measured. */
function resultsInHtml(): Plugin {
  return {
    name: "results-in-html",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        const results = JSON.parse(readFileSync("results/results.json", "utf8")) as Results;
        return fillTokens(html, siteTokens(results));
      },
    },
  };
}

/** Preloads the display face, the largest text on first view. The file name is hashed, so it is found in the bundle. */
function preloadDisplayFont(): Plugin {
  return {
    name: "preload-display-font",
    transformIndexHtml: {
      order: "post",
      handler(_html, ctx) {
        const file = Object.keys(ctx.bundle ?? {}).find((name) => /sofia-sans-condensed-latin-700-normal.*\.woff2$/.test(name));
        if (!file) return [];
        return [
          {
            tag: "link",
            attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: "", href: `${base}${file}` },
            injectTo: "head-prepend",
          },
        ];
      },
    },
  };
}

export default defineConfig({
  base,
  plugins: [resultsInHtml(), preloadDisplayFont()],
  build: {
    target: "es2023",
    assetsInlineLimit: 0,
    rollupOptions: {
      input: { main: "index.html", notFound: "404.html" },
    },
  },
});
