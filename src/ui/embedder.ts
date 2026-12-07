/**
 * The language model in the browser. This module is its own chunk: the page imports it only
 * after the visitor asks for search by meaning, so the first view never pays for it.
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
}

export type Embed = (text: string) => Promise<Float32Array>;

/**
 * Loads the model and returns a function that embeds one text. `onProgress` gets the share of
 * the weight file that has arrived, from 0 to 1.
 */
export async function loadEmbedder(source: EmbedderSource, onProgress: (share: number) => void): Promise<Embed> {
  // The plain WebAssembly build served by this site. The library's default is a larger build from a CDN.
  const onnx = env.backends.onnx;
  if (!onnx?.wasm) throw new Error("this build of the library has no WebAssembly backend");
  onnx.wasm.wasmPaths = { mjs: new URL(runtimeScript, location.href).href, wasm: new URL(runtimeBinary, location.href).href };
  env.allowLocalModels = false;

  const extract = await pipeline("feature-extraction", source.model, {
    revision: source.revision,
    dtype: source.dtype,
    device: "wasm",
    progress_callback: (event) => {
      if (event.status === "progress" && event.file.endsWith(".onnx") && event.total > 0) onProgress(event.loaded / event.total);
    },
  });
  return async (text) => {
    // Mean of the token vectors, scaled to length 1: the same call scripts/embed.ts makes.
    const output = await extract(text, { pooling: "mean", normalize: true });
    const vector = output.data as Float32Array;
    if (vector.length !== source.dims) throw new Error(`the model returned ${vector.length} values, expected ${source.dims}`);
    return vector;
  };
}
