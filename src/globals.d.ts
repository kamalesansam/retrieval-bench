/** Written in by the build (vite.config.ts): the size of the runtime's WebAssembly file in bytes, as the browser unpacks it. */
declare const __RUNTIME_BYTES__: number;
/** Written in by the build: the size of the same file gzipped, which is about what a server that compresses it sends. */
declare const __RUNTIME_WIRE_BYTES__: number;

/** The reranker's ranks from results.json, served apart from the first view's results (vite.config.ts). */
declare module "virtual:rerank-ranks" {
  const ranks: string;
  export default ranks;
}
