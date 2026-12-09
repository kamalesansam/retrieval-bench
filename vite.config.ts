import { readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { gzipSync } from "node:zlib";
import { defineConfig, type Plugin } from "vite";
import type { Results } from "./src/results.ts";
import { fillTokens, siteTokens } from "./src/site-tokens.ts";

const base = "/retrieval-bench/";

/**
 * The runtime's WebAssembly file. The page counts its bytes while it downloads, so it needs two
 * sizes before the first byte arrives (src/ui/embedder.ts): the file as the browser unpacks it,
 * and the file gzipped, which is about what a server that compresses it puts on the wire.
 */
const runtimeFile = readFileSync(createRequire(import.meta.url).resolve("onnxruntime-web/ort-wasm-simd-threaded.wasm"));
const runtimeBytes = runtimeFile.byteLength;
const runtimeWireBytes = gzipSync(runtimeFile).byteLength;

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

/** The vector file the page downloads has to be the one the eval scored: the build stops when its size is not the recorded one. */
function packedVectorsMatchResults(): Plugin {
  const path = "public/data/passages.i8.bin";
  return {
    name: "packed-vectors-match-results",
    apply: "build",
    buildStart() {
      const results = JSON.parse(readFileSync("results/results.json", "utf8")) as Results;
      const size = statSync(path, { throwIfNoEntry: false })?.size;
      if (size !== results.packed.bytes) {
        throw new Error(`${path} has ${size ?? "no"} bytes, results.json recorded ${results.packed.bytes}. Run \`npm run embed\` and \`npm run pack\` first.`);
      }
    },
  };
}

/**
 * The model library bundles a second, larger WebAssembly build for browsers with WebGPU. The page
 * points the library at the plain build (src/ui/embedder.ts) and never asks for the other one,
 * so it is left out of the site.
 */
function dropUnusedRuntime(): Plugin {
  return {
    name: "drop-unused-runtime",
    generateBundle(_options, bundle) {
      for (const name of Object.keys(bundle)) if (/\.asyncify-.*\.wasm$/.test(name)) delete bundle[name];
    },
  };
}

/**
 * The reranker's ranks, one character per question, are only needed once the visitor has loaded the
 * second model ("Show one it misses" with Reread in use). They are taken out of the results the first
 * view bundles and served as a module of their own, which the reranker's chunk imports.
 */
function rerankRanksOnRequest(): Plugin {
  const virtual = "virtual:rerank-ranks";
  const ranks = (): string => (JSON.parse(readFileSync("results/results.json", "utf8")) as Results).rerank.ranks;
  return {
    name: "rerank-ranks-on-request",
    enforce: "pre",
    resolveId: (id) => (id === virtual ? `\0${virtual}` : null),
    load: (id) => (id === `\0${virtual}` ? `export default ${JSON.stringify(ranks())};` : null),
    transform(code, id) {
      if (!id.endsWith("/results/results.json")) return null;
      const results = JSON.parse(code) as { rerank: Partial<Results["rerank"]> };
      delete results.rerank.ranks;
      return { code: JSON.stringify(results), map: null };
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
        const file = Object.keys(ctx.bundle ?? {}).find((name) => /cormorant-garamond-latin-600-normal.*\.woff2$/.test(name));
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
  define: { __RUNTIME_BYTES__: String(runtimeBytes), __RUNTIME_WIRE_BYTES__: String(runtimeWireBytes) },
  plugins: [resultsInHtml(), packedVectorsMatchResults(), rerankRanksOnRequest(), dropUnusedRuntime(), preloadDisplayFont()],
  build: {
    target: "es2023",
    assetsInlineLimit: 0,
    // The model library is one chunk of about 545 kB that loads only on request. The first view's script is far under the default limit.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      input: { main: "index.html", notFound: "404.html" },
    },
  },
});
