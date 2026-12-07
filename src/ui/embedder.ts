/**
 * The language model in the browser. This module loads only after the visitor asks for search
 * by meaning, so the first view never pays for it.
 *
 * The runtime's two files are downloaded here, with the page's own `fetch`, and handed to the
 * runtime as bytes. The library would fetch them itself, but only once the model is in, which
 * left a long silent wait, and a failed start of the runtime cannot be tried again.
 */
import { env, pipeline } from "@huggingface/transformers";
import runtimeScript from "onnxruntime-web/ort-wasm-simd-threaded.mjs?url";
import runtimeBinary from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { download } from "./download.ts";

export interface EmbedderSource {
  /** The model's repository on Hugging Face and the commit to read it at. */
  model: string;
  revision: string;
  /** Which build of the weights to load. */
  dtype: "q8";
  dims: number;
  /** Size of the weight file, from results.json. */
  bytes: number;
}

export type Embed = (text: string) => Promise<Float32Array>;

export interface Listener {
  /** The share of one part that has arrived, from 0 to 1. */
  progress(part: "runtime" | "model", share: number): void;
  /** What the runtime file costs on the wire, once the server has said so. */
  runtimeWire(bytes: number): void;
}

/** The runtime's WebAssembly file as the browser unpacks it, and as a server that compresses it sends it. Both written in by the build (vite.config.ts). */
const RUNTIME_BYTES = __RUNTIME_BYTES__;
export const RUNTIME_WIRE_BYTES = __RUNTIME_WIRE_BYTES__;

/**
 * Downloads the runtime and hands it to the library as bytes. Nothing of this reaches the
 * runtime's own loader, so a failed download leaves no state behind and can be tried again.
 */
async function loadRuntime(listener: Listener): Promise<void> {
  const onnx = env.backends.onnx;
  if (!onnx?.wasm) throw new Error("this build of the library has no WebAssembly backend");
  const [script, binary] = await Promise.all([
    fetch(new URL(runtimeScript, location.href)).then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    }),
    download(
      new URL(runtimeBinary, location.href),
      (loaded) => listener.progress("runtime", Math.min(1, loaded / RUNTIME_BYTES)),
      (bytes) => listener.runtimeWire(bytes),
    ),
  ]);
  listener.progress("runtime", 1);
  // The runtime's loader reads this to decide whether it runs in Node. In a blob it has no page to ask.
  const code = script.replaceAll("globalThis.process?.versions?.node", "false");
  onnx.wasm.wasmBinary = binary.buffer as ArrayBuffer;
  onnx.wasm.wasmPaths = { mjs: URL.createObjectURL(new Blob([code], { type: "text/javascript" })), wasm: new URL(runtimeBinary, location.href).href };
  // The library has its own loader for these two files. It has them now, so it must not fetch them again.
  env.useWasmCache = false;
}

/** Loads the runtime, then the model, and returns a function that embeds one text. */
export async function loadEmbedder(source: EmbedderSource, listener: Listener): Promise<Embed> {
  env.allowLocalModels = false;
  await loadRuntime(listener);
  const extract = await pipeline("feature-extraction", source.model, {
    revision: source.revision,
    dtype: source.dtype,
    device: "wasm",
    progress_callback: (event) => {
      if (event.status === "progress" && event.file.endsWith(".onnx") && event.total > 0) listener.progress("model", Math.min(1, event.loaded / event.total));
    },
  });
  listener.progress("model", 1);
  return async (text) => {
    // Mean of the token vectors, scaled to length 1: the same call scripts/embed.ts makes.
    const output = await extract(text, { pooling: "mean", normalize: true });
    const vector = output.data as Float32Array;
    if (vector.length !== source.dims) throw new Error(`the model returned ${vector.length} values, expected ${source.dims}`);
    return vector;
  };
}
