/**
 * Downloads a file with the page's own `fetch` and reports its bytes as they arrive, unpacked.
 * `onWire` gets the size the file has on the wire, when the server says it: for a file the
 * server compresses, that is less than the bytes this function counts.
 */
export async function download(url: string | URL, onBytes: (loaded: number) => void, onWire?: (bytes: number) => void): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const wire = Number(res.headers.get("content-length"));
  if (onWire && Number.isFinite(wire) && wire > 0) onWire(wire);
  if (!res.body) {
    const whole = new Uint8Array(await res.arrayBuffer());
    onBytes(whole.byteLength);
    return whole;
  }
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
