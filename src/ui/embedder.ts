/**
 * The language model in the browser. This module is its own chunk: the page imports it only
 * after the visitor asks for search by meaning, so the first view never pays for it.
 *
 * The runtime's two files are downloaded here, with the page's own `fetch`, and handed to the
 * runtime as bytes. The library would fetch them itself, but only once the model is in, which
 * left a long silent wait, and a failed start of the runtime cannot be tried again.
 */
import { env, pipeline } from "@huggingface/transformers";
import runtimeScript from "onnxruntime-web/ort-wasm-simd-threaded.mjs?url";
import runtimeBinary from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";

export interface EmbedderSource {
  /** The model's repository on Hugging Face and the commit to read it at. */
  model: string;
  revision: string;
  /** Which build of the weights to load. */
  dtype: "q8";
  dims: number;
  /** Size of the weight file, from results.json, so the progress has a total from the first byte. */
  bytes: number;
}

export type Embed = (text: string) => Promise<Float32Array>;

/** What one part of the download has done so far. `total` never changes once a part has started. */
export type Report = (part: string, loaded: number, total: number) => void;

/** Size of the runtime's WebAssembly file, written in by the build (vite.config.ts). */
const RUNTIME_BYTES = __RUNTIME_BYTES__;

/** Reads a response body, reporting the bytes as they arrive. */
async function readWithProgress(res: Response, onBytes: (loaded: number) => void): Promise<Uint8Array> {
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (!res.body) return new Uint8Array(await res.arrayBuffer());
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onBytes(loaded);
  }
  const bytes = new Uint8Array(loaded);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.byteLength;
  }
  return bytes;
}

/**
 * Downloads the runtime and hands it to the library as bytes. Nothing of this reaches the
 * runtime's own loader, so a failed download leaves no state behind and can be tried again.
 */
async function loadRuntime(report: Report): Promise<void> {
  const onnx = env.backends.onnx;
  if (!onnx?.wasm) throw new Error("this build of the library has no WebAssembly backend");
  report("runtime", 0, RUNTIME_BYTES);
  const [script, binary] = await Promise.all([
    fetch(new URL(runtimeScript, location.href)).then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    }),
    fetch(new URL(runtimeBinary, location.href)).then((res) => readWithProgress(res, (loaded) => report("runtime", loaded, RUNTIME_BYTES))),
  ]);
  // The runtime's loader reads this to decide whether it runs in Node. In a blob it has no page to ask.
  const code = script.replaceAll("globalThis.process?.versions?.node", "false");
  onnx.wasm.wasmBinary = binary.buffer as ArrayBuffer;
  onnx.wasm.wasmPaths = { mjs: URL.createObjectURL(new Blob([code], { type: "text/javascript" })), wasm: new URL(runtimeBinary, location.href).href };
  // The library has its own loader for these two files. It has them now, so it must not fetch them again.
  env.useWasmCache = false;
}

/** Loads the runtime and the model. `report` gets the bytes of each part as they arrive. */
export async function loadEmbedder(source: EmbedderSource, report: Report): Promise<Embed> {
  env.allowLocalModels = false;
  await loadRuntime(report);
  const extract = await pipeline("feature-extraction", source.model, {
    revision: source.revision,
    dtype: source.dtype,
    device: "wasm",
    progress_callback: (event) => {
      if (event.status === "progress" && event.file.endsWith(".onnx")) report("model", Math.min(event.loaded, source.bytes), source.bytes);
    },
  });
  report("model", source.bytes, source.bytes);
  return async (text) => {
    // Mean of the token vectors, scaled to length 1: the same call scripts/embed.ts makes.
    const output = await extract(text, { pooling: "mean", normalize: true });
    const vector = output.data as Float32Array;
    if (vector.length !== source.dims) throw new Error(`the model returned ${vector.length} values, expected ${source.dims}`);
    return vector;
  };
}
