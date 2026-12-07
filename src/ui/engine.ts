/**
 * Everything search by meaning needs, loaded together after the visitor's press: the language
 * model, the runtime it runs on and the paragraph vectors. This module and what it imports
 * are a chunk of their own, so none of it is in the first view's script.
 */
import { DenseIndex } from "../core/dense.ts";
import { unpack } from "../core/pack.ts";
import { download } from "./download.ts";
import { loadEmbedder, RUNTIME_WIRE_BYTES, type EmbedderSource } from "./embedder.ts";
import type { Engine } from "./meaning.ts";

const base = import.meta.env.BASE_URL;

/**
 * Loads the three parts. `onShare` gets the share of the whole download that has arrived,
 * from 0 to 1, every time bytes come in. Each part weighs what it costs on the wire, and all
 * three weights are known before the first byte, so the share never has to be taken back.
 */
export async function loadEngine(source: EmbedderSource, vectorBytes: number, onShare: (share: number) => void): Promise<Engine> {
  const weight = { vectors: vectorBytes, runtime: RUNTIME_WIRE_BYTES, model: source.bytes };
  const arrived = { vectors: 0, runtime: 0, model: 0 };
  const tell = (): void => {
    const all = weight.vectors + weight.runtime + weight.model;
    onShare((weight.vectors * arrived.vectors + weight.runtime * arrived.runtime + weight.model * arrived.model) / all);
  };

  // The size is checked, so a cut-off download is an error and not a wrong ranking.
  const vectors = download(`${base}data/passages.i8.bin`, (loaded) => {
    arrived.vectors = Math.min(1, loaded / vectorBytes);
    tell();
  }).then((bytes) => {
    if (bytes.byteLength !== vectorBytes) throw new Error(`the vector file has ${bytes.byteLength} bytes, expected ${vectorBytes}`);
    return new Int8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  });
  const embedder = loadEmbedder(source, {
    progress(part, share) {
      arrived[part] = share;
      tell();
    },
    // A server that does not compress the file sends all of it, and the share has to count that.
    runtimeWire(bytes) {
      weight.runtime = bytes;
      tell();
    },
  });
  const [embed, packed] = await Promise.all([embedder, vectors]);
  return { embed, index: new DenseIndex(unpack(packed, source.dims), source.dims) };
}
