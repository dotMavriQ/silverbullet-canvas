// Lossless image compressor, main-thread side (part of the SilverBullet canvas library).
//
// install(): one capture-phase paste listener and one drop listener on the
// page editor. When an image is pasted or dropped, it is compressed losslessly
// in a short-lived worker and then handed to SilverBullet's normal upload flow
// (its own "silverbullet:upload-files" event), so naming and the inserted link
// work exactly as before. Anything else is left alone. If compression fails,
// the original file is uploaded unchanged.
//
// compress(file): used by the canvas editor too.

const WORKER_URL = new URL("./canvas-imgpress-worker.js", import.meta.url);
const COMPRESSIBLE = new Set(["image/png", "image/webp"]);
const TIMEOUT_MS = 60_000;

export function canCompress(file) {
  return !!file && COMPRESSIBLE.has(file.type);
}

function stamp() {
  // same shape SilverBullet uses for pasted files: 2026-12-18_14-30-05
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`;
}

function withExt(name, ext) {
  const base = name && name !== "image.png" && name !== "image.webp"
    ? name.replace(/\.[^.\/]+$/, "")
    : stamp();
  return `${base}.${ext}`;
}

/** Compress one image file. Always resolves; on any problem, returns the original. */
export async function compress(file) {
  const before = file.size;
  if (!canCompress(file)) return { file, kept: true, before, after: before, note: `${file.type || "file"} kept as is` };
  let worker;
  try {
    const buf = await file.arrayBuffer();
    worker = new Worker(WORKER_URL, { type: "module", name: "canvas-imgpress" });
    const r = await new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error("timed out")), TIMEOUT_MS);
      worker.onmessage = (e) => { clearTimeout(t); resolve(e.data); };
      worker.onerror = (e) => { clearTimeout(t); reject(new Error(e.message || "worker error")); };
      worker.postMessage({ buf, type: file.type }, [buf]);
    });
    if (r.error) throw new Error(r.error);
    if (r.kept || !r.buf) {
      const name = file.name && file.name !== "image.png" ? file.name : withExt("", file.type.split("/")[1]);
      return { file: new File([file], name, { type: file.type }), kept: true, before, after: before, note: r.note };
    }
    const out = new File([r.buf], withExt(file.name, r.ext), { type: r.type });
    return { file: out, kept: false, before, after: out.size, note: r.note };
  } catch (err) {
    console.warn("[canvas-imgpress] kept original:", err);
    return { file, kept: true, before, after: before, note: `compression failed (${err.message}), original kept` };
  } finally {
    worker?.terminate();
  }
}

export function describe(r) {
  const kb = (n) => (n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);
  if (r.kept) return `Image: ${r.note}`;
  const pct = Math.round((1 - r.after / r.before) * 100);
  return `Image: ${kb(r.before)} → ${kb(r.after)} (−${pct}%, ${r.note}, pixel-identical)`;
}

function imageFilesFrom(list) {
  return [...(list || [])].filter((f) => f && f.type && f.type.startsWith("image/"));
}

function inPageEditor(target) {
  return target instanceof Element && !!target.closest("#sb-main .cm-editor");
}

/** Makes compress() available to the canvas editor (same-origin iframe). */
export function expose() {
  globalThis.__sbCanvasImgpress = { compress, describe, canCompress };
}

/**
 * Hook into paste/drop of images in the page editor. `notify(msg)` shows a
 * message (optional). Returns an uninstall function. Calling install() again
 * removes the previous listeners first, so reloads never stack them.
 */
export function install(notify) {
  const g = globalThis;
  if (typeof g.__sbCanvasImgpressUninstall === "function") g.__sbCanvasImgpressUninstall();

  const say = (msg) => { try { notify && notify(msg); } catch { /* ignore */ } };
  let busy = false;

  const handOver = async (files) => {
    busy = true;
    try {
      say("Compressing image…");
      const r = await compress(files[0]);
      say(describe(r));
      document.dispatchEvent(new CustomEvent("silverbullet:upload-files", { detail: { files: [r.file] } }));
    } finally {
      busy = false;
    }
  };

  const onPaste = (e) => {
    if (busy || !inPageEditor(e.target)) return;
    const files = imageFilesFrom([...(e.clipboardData?.items || [])]
      .filter((i) => i.kind === "file").map((i) => i.getAsFile()));
    if (!files.length || !canCompress(files[0])) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    handOver(files);
  };

  const onDrop = (e) => {
    if (busy || !inPageEditor(e.target)) return;
    const files = imageFilesFrom(e.dataTransfer?.files);
    if (!files.length || !canCompress(files[0])) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    handOver(files);
  };

  document.addEventListener("paste", onPaste, true);
  document.addEventListener("drop", onDrop, true);

  const uninstall = () => {
    document.removeEventListener("paste", onPaste, true);
    document.removeEventListener("drop", onDrop, true);
    if (g.__sbCanvasImgpressUninstall === uninstall) delete g.__sbCanvasImgpressUninstall;
  };
  g.__sbCanvasImgpressUninstall = uninstall;
  expose();
  return uninstall;
}
