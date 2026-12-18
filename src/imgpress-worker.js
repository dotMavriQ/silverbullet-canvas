// Lossless image compressor, worker side (part of the SilverBullet canvas library). One job per worker: the main thread
// creates a worker, sends one image, gets one answer and terminates it, so
// nothing (wasm memory, decoded pixels) outlives a paste.
//
// Strictly lossless: a candidate is only accepted if decoding it gives exactly
// the same RGBA pixels as the original. Otherwise the original is kept.

import { init as initWebpEnc } from "@jsquash/webp/encode.js";
import webpEncode from "@jsquash/webp/encode.js";
import { init as initWebpDec } from "@jsquash/webp/decode.js";
import webpDecode from "@jsquash/webp/decode.js";
import initPng, {
  decode as pngDecodeWasm,
  decode_rgba16 as pngDecode16Wasm,
} from "@jsquash/png/codec/pkg/squoosh_png.js";
import initOxipng, {
  optimise as oxipngOptimise,
} from "@jsquash/oxipng/codec/pkg/squoosh_oxipng.js";
import { simd } from "wasm-feature-detect";

const here = (name) => new URL(name, import.meta.url);

async function compile(name) {
  const res = await fetch(here(name));
  if (!res.ok) throw new Error(`could not load ${name}: ${res.status}`);
  return WebAssembly.compile(await res.arrayBuffer());
}

// ---- PNG chunk inspection -------------------------------------------------

function pngInfo(bytes) {
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) if (bytes[i] !== sig[i]) return null;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const info = { bitDepth: 8, chunks: new Set() };
  let p = 8;
  while (p + 8 <= bytes.length) {
    const len = dv.getUint32(p);
    const type = String.fromCharCode(...bytes.subarray(p + 4, p + 8));
    info.chunks.add(type);
    if (type === "IHDR") info.bitDepth = bytes[p + 16];
    if (type === "IEND") break;
    p += 12 + len;
  }
  return info;
}

function webpKind(bytes) {
  // RIFF....WEBP then first chunk: "VP8 " lossy, "VP8L" lossless, "VP8X" extended
  const s = String.fromCharCode(...bytes.subarray(0, 16));
  if (!s.startsWith("RIFF") || s.slice(8, 12) !== "WEBP") return null;
  const first = s.slice(12, 16);
  if (first === "VP8 ") return "lossy";
  if (first === "VP8L") return "lossless";
  // VP8X: flags byte at 20; bit 1 = animation, bit 5 = ICC
  const flags = bytes[20];
  if (flags & 0x02) return "animated";
  if (flags & 0x20) return "icc";
  // look for the image chunk
  const all = String.fromCharCode(...bytes.subarray(0, Math.min(bytes.length, 4096)));
  if (all.includes("VP8L")) return "lossless";
  return "lossy";
}

function samePixels(a, b) {
  if (!a || !b || a.width !== b.width || a.height !== b.height) return false;
  const x = a.data, y = b.data;
  if (x.length !== y.length) return false;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
}

// ---- the job ----------------------------------------------------------------

async function run({ buf, type }) {
  const original = new Uint8Array(buf);
  const result = {
    kept: true,
    type,
    ext: null,
    buf: null,
    before: original.length,
    after: original.length,
    note: "",
  };
  const candidates = [];

  if (type === "image/png") {
    const info = pngInfo(original);
    if (!info) { result.note = "not a PNG"; return result; }
    if (info.chunks.has("acTL")) { result.note = "animated PNG, kept as is"; return result; }

    await initPng(await compile("canvas-squoosh_png_bg.wasm"));
    const deep = info.bitDepth === 16;
    const decode = (b) => (deep ? pngDecode16Wasm(new Uint8Array(b)) : pngDecodeWasm(new Uint8Array(b)));
    const pixels = decode(original);

    // Lossless WebP beats an optimised PNG on practically every image, so it
    // goes first; oxipng (slow at its max preset) only runs when WebP can't
    // hold exactly the same image or doesn't come out smaller.
    const webpSafe = !deep && !info.chunks.has("iCCP") && !info.chunks.has("gAMA") && !info.chunks.has("cHRM");
    let w = null;
    if (webpSafe) {
      w = await webpLossless(pixels);
      if (w) candidates.push(w);
    } else {
      result.note = deep ? "16-bit PNG: WebP skipped" : "PNG has a colour profile: WebP skipped";
    }
    if (!w || w.bytes.length >= original.length) {
      await initOxipng(await compile("canvas-squoosh_oxipng_bg.wasm"));
      const ox = oxipngOptimise(original, 6, false, false);
      if (ox && samePixels(pixels, decode(ox))) {
        candidates.push({ bytes: ox, type: "image/png", ext: "png", how: "optimised PNG" });
      }
    }
  } else if (type === "image/webp") {
    const kind = webpKind(original);
    if (kind !== "lossless") {
      result.note = `${kind || "unknown"} WebP, kept as is`;
      return result;
    }
    await initWebpDec(await compile("canvas-webp_dec.wasm"));
    const pixels = await webpDecode(original.buffer.slice(original.byteOffset, original.byteOffset + original.byteLength));
    const w = await webpLossless(pixels);
    if (w) candidates.push(w);
  } else {
    result.note = `${type} kept as is`;
    return result;
  }

  candidates.sort((a, b) => a.bytes.length - b.bytes.length);
  const best = candidates[0];
  if (best && best.bytes.length < original.length) {
    result.kept = false;
    result.type = best.type;
    result.ext = best.ext;
    result.buf = best.bytes.buffer.slice(best.bytes.byteOffset, best.bytes.byteOffset + best.bytes.byteLength);
    result.after = best.bytes.length;
    result.note = best.how;
  } else if (!result.note) {
    result.note = "already as small as it gets";
  }
  return result;
}

let webpReady = null;
async function webpLossless(pixels) {
  if (!webpReady) {
    webpReady = (async () => {
      const useSimd = await simd();
      await initWebpEnc(await compile(useSimd ? "canvas-webp_enc_simd.wasm" : "canvas-webp_enc.wasm"));
      await initWebpDec(await compile("canvas-webp_dec.wasm"));
    })();
  }
  await webpReady;
  const img = new ImageData(new Uint8ClampedArray(pixels.data), pixels.width, pixels.height);
  // = cwebp -lossless -z 9 -exact: max effort, keep RGB under transparent pixels
  const out = await webpEncode(img, { lossless: 1, quality: 100, method: 6, exact: 1 });
  const bytes = new Uint8Array(out);
  const back = await webpDecode(out.slice(0));
  if (!samePixels(pixels, back)) return null;
  return { bytes, type: "image/webp", ext: "webp", how: "lossless WebP" };
}

self.onmessage = async (e) => {
  try {
    const r = await run(e.data);
    self.postMessage(r, r.buf ? [r.buf] : []);
  } catch (err) {
    self.postMessage({ kept: true, error: String(err && err.message || err) });
  }
};
