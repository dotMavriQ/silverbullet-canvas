// SilverBullet Canvas: a JSON Canvas 1.0 (jsoncanvas.org) editor for SilverBullet.
// Runs inside SilverBullet's document-editor iframe. No timers except a short
// save debounce; no polling. Everything is driven by pointer/keyboard events
// and SilverBullet's file-open / request-save messages.
(() => {
  "use strict";
  const SB = globalThis.silverbullet;
  const sys = (name, ...args) => SB.syscall(name, ...args);
  const $ = (s) => document.querySelector(s);
  const stage = $("#stage"), world = $("#world"), svg = $("#edges"), nodesEl = $("#nodes");
  const marquee = $("#marquee"), statusEl = $("#status"), errorEl = $("#error");
  const SVGNS = "http://www.w3.org/2000/svg";

  // ---- state ---------------------------------------------------------------
  let doc = { nodes: [], edges: [] };
  let extraTop = {};              // unknown top-level keys, kept on save
  let path = null, rawBytes = null;
  let readOnly = false, invalid = false;
  let view = { x: 0, y: 0, z: 1 };
  const selN = new Set(), selE = new Set();
  let editing = null;             // { id, ta, before }
  const undoStack = [], redoStack = [];
  let dirty = false, saveTimer = null;
  const els = new Map();          // node id -> element
  const imgUrls = new Map();      // file path -> object URL
  const pageText = new Map();     // page path -> markdown text (for previews)

  const COLORS = ["1", "2", "3", "4", "5", "6"];
  const NODE_KEYS = ["id", "type", "text", "file", "subpath", "url", "label", "background", "backgroundStyle", "x", "y", "width", "height", "color"];
  const EDGE_KEYS = ["id", "fromNode", "fromSide", "fromEnd", "toNode", "toSide", "toEnd", "color", "label"];
  const IMG_EXT = /\.(png|jpe?g|gif|webp|avif|svg|bmp)$/i;

  // ---- theme ---------------------------------------------------------------------
  // Copy SilverBullet's own theme variables from the parent window, so the canvas
  // matches whatever theme (light or dark) is active. Re-run when SilverBullet
  // pushes a theme change into this iframe (it updates our <html> attributes and
  // #sb-theme). Observers are on this iframe's own document only, so they go away
  // with the iframe.
  const THEME_VARS = {
    "--c-bg": "--root-background-color", "--c-text": "--root-color", "--c-muted": "--subtle-color",
    "--c-line": "--ui-surface-border-color", "--c-sel": "--ui-accent-color", "--c-link": "--editor-link-color",
    "--c-bar": "--top-background-color", "--c-code": "--editor-code-background-color",
    "--c-h": "--editor-heading-color",
  };
  function syncTheme() {
    let cs, font;
    try {
      const pd = window.parent.document;
      cs = getComputedStyle(pd.documentElement);
      font = getComputedStyle(pd.querySelector("#sb-main .cm-content") || pd.body).fontFamily;
    } catch { return; }
    const st = document.documentElement.style;
    for (const [mine, theirs] of Object.entries(THEME_VARS)) {
      const v = cs.getPropertyValue(theirs).trim();
      if (v) st.setProperty(mine, v); else st.removeProperty(mine);
    }
    if (font) st.setProperty("--c-font", font);
  }
  const resync = () => requestAnimationFrame(syncTheme);
  new MutationObserver(resync).observe(document.documentElement, { attributes: true, attributeFilter: ["data-sb-scheme", "data-sb-theme"] });
  const themeStyle = document.getElementById("sb-theme");
  if (themeStyle) new MutationObserver(resync).observe(themeStyle, { childList: true, characterData: true, subtree: true });
  syncTheme();

  // ---- JSON Canvas (de)serialisation -----------------------------------------
  const newId = () => [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("");

  function ordered(o, keys) {
    const r = {};
    for (const k of keys) if (o[k] !== undefined && o[k] !== null) r[k] = o[k];
    for (const k of Object.keys(o)) if (!(k in r) && o[k] !== undefined && o[k] !== null && !k.startsWith("_")) r[k] = o[k];
    return r;
  }

  function serialize() {
    const out = {
      nodes: doc.nodes.map((n) => ordered({ ...n, x: Math.round(n.x), y: Math.round(n.y), width: Math.round(n.width), height: Math.round(n.height) }, NODE_KEYS)),
      edges: doc.edges.map((e) => ordered(e, EDGE_KEYS)),
      ...extraTop,
    };
    return JSON.stringify(out, null, "\t") + "\n";
  }

  function parse(text) {
    if (!text.trim()) return { nodes: [], edges: [], extra: {} };
    const j = JSON.parse(text);
    if (typeof j !== "object" || Array.isArray(j) || j === null) throw new Error("not a JSON Canvas object");
    const { nodes = [], edges = [], ...extra } = j;
    if (!Array.isArray(nodes) || !Array.isArray(edges)) throw new Error("nodes and edges must be arrays");
    const num = (v, d) => (Number.isFinite(+v) ? +v : d);
    const ns = nodes.filter((n) => n && typeof n === "object").map((n) => ({
      ...n, id: String(n.id || newId()), type: n.type || "text",
      x: num(n.x, 0), y: num(n.y, 0), width: num(n.width, 250), height: num(n.height, 60),
    }));
    const ids = new Set(ns.map((n) => n.id));
    const es = edges.filter((e) => e && ids.has(e.fromNode) && ids.has(e.toNode)).map((e) => ({ ...e, id: String(e.id || newId()) }));
    return { nodes: ns, edges: es, extra };
  }

  // ---- saving ----------------------------------------------------------------
  function changed() {
    if (readOnly || invalid) return;
    dirty = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { if (dirty) SB.sendMessage("file-changed"); }, 300);
  }

  // Versions of this file we loaded or saved in this session (bounded), so a
  // late echo of one of them is never mistaken for someone else's change.
  const known = new Set();
  function remember(text) {
    known.add(text);
    if (known.size > 40) known.delete(known.values().next().value);
  }

  SB.addEventListener("request-save", () => {
    dirty = false;
    let text = null;
    if (!invalid && path) { text = serialize(); remember(text); }
    const data = text == null ? rawBytes || new Uint8Array() : new TextEncoder().encode(text);
    SB.sendMessage("file-saved", { data });
  });

  function snapshot() {
    if (readOnly) return;
    undoStack.push(serialize());
    if (undoStack.length > 100) undoStack.shift();
    redoStack.length = 0;
  }
  function restore(text) {
    const p = parse(text);
    doc = { nodes: p.nodes, edges: p.edges };
    for (const id of [...selN]) if (!byId(id)) selN.delete(id);
    for (const id of [...selE]) if (!doc.edges.some((e) => e.id === id)) selE.delete(id);
    render(); changed();
  }
  function undo() { if (!undoStack.length || readOnly) return; redoStack.push(serialize()); restore(undoStack.pop()); }
  function redo() { if (!redoStack.length || readOnly) return; undoStack.push(serialize()); restore(redoStack.pop()); }

  // ---- opening ---------------------------------------------------------------
  SB.addEventListener("file-open", (ev) => {
    const { data, meta } = ev.detail;
    const samePath = meta.name === path;
    if (samePath && !invalid) {
      const text = new TextDecoder().decode(data);
      const current = serialize();
      if (text === current) return;                       // nothing new (echo of our own save)
      if (known.has(text)) { changed(); return; }         // an older version of ours, arriving late: keep the board, save it again
      if (dirty || editing) {                             // someone else's change while we're mid-edit: ours wins
        notify("This canvas was changed elsewhere too; your version is kept", "info");
        changed();
        return;
      }
    }
    known.clear();
    if (!samePath) {
      for (const u of imgUrls.values()) URL.revokeObjectURL(u);
      imgUrls.clear();
      undoStack.length = 0; redoStack.length = 0;
      selN.clear(); selE.clear();
    }
    pageText.clear();
    syncTheme();
    stopEditing(false);
    path = meta.name;
    rawBytes = data;
    readOnly = meta.perm === "ro";
    document.body.classList.toggle("ro", readOnly);
    try {
      const text = new TextDecoder().decode(data);
      const p = parse(text);
      doc = { nodes: p.nodes, edges: p.edges };
      extraTop = p.extra;
      invalid = false;
      remember(text);
      remember(serialize());
      errorEl.classList.remove("on");
    } catch (e) {
      invalid = true;
      doc = { nodes: [], edges: [] };
      errorEl.textContent = `This file isn't valid JSON Canvas, so it is shown read-only and won't be changed: ${e.message}`;
      errorEl.classList.add("on");
    }
    for (const id of els.keys()) els.get(id).remove();
    els.clear();
    render();
    if (!samePath) fit();
  });

  SB.addEventListener("focus", () => window.focus());

  // ---- geometry --------------------------------------------------------------
  const byId = (id) => doc.nodes.find((n) => n.id === id);
  const toWorld = (sx, sy) => ({ x: (sx - view.x) / view.z, y: (sy - view.y) / view.z });
  function stagePoint(e) { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function applyView() {
    world.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.z})`;
    stage.style.backgroundSize = `${24 * view.z}px ${24 * view.z}px`;
    stage.style.backgroundPosition = `${view.x}px ${view.y}px`;
  }
  function zoomAt(sx, sy, factor) {
    const z = Math.min(3, Math.max(0.1, view.z * factor));
    const w = toWorld(sx, sy);
    view.z = z; view.x = sx - w.x * z; view.y = sy - w.y * z;
    applyView();
  }
  function fit() {
    const r = stage.getBoundingClientRect();
    if (!doc.nodes.length) { view = { x: r.width / 2, y: r.height / 2, z: 1 }; applyView(); return; }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const n of doc.nodes) { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x + n.width); y1 = Math.max(y1, n.y + n.height); }
    const pad = 60, z = Math.min(1, Math.max(0.1, Math.min((r.width - pad * 2) / (x1 - x0), (r.height - pad * 2 - 50) / (y1 - y0))));
    view = { z, x: (r.width - (x1 - x0) * z) / 2 - x0 * z, y: (r.height - 50 - (y1 - y0) * z) / 2 - y0 * z };
    applyView();
  }
  function sidePoint(n, side) {
    switch (side) {
      case "top": return { x: n.x + n.width / 2, y: n.y };
      case "bottom": return { x: n.x + n.width / 2, y: n.y + n.height };
      case "left": return { x: n.x, y: n.y + n.height / 2 };
      default: return { x: n.x + n.width, y: n.y + n.height / 2 };
    }
  }
  const NORMAL = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] };
  function autoSides(a, b) {
    const dx = b.x + b.width / 2 - (a.x + a.width / 2), dy = b.y + b.height / 2 - (a.y + a.height / 2);
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? ["right", "left"] : ["left", "right"];
    return dy > 0 ? ["bottom", "top"] : ["top", "bottom"];
  }
  function nearestSide(n, p) {
    let best = "top", d = Infinity;
    for (const s of ["top", "right", "bottom", "left"]) {
      const q = sidePoint(n, s), dd = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
      if (dd < d) { d = dd; best = s; }
    }
    return best;
  }
  function nodesInside(g) {
    return doc.nodes.filter((n) => n !== g && n.x >= g.x && n.y >= g.y && n.x + n.width <= g.x + g.width && n.y + n.height <= g.y + g.height);
  }

  // ---- markdown (small, safe subset) ------------------------------------------
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function inline(s) {
    const codes = [];
    s = esc(s).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
    s = s
      .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, t, a) => `<span class="wl" data-target="${t.trim()}">${a || t}</span>`)
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (_, t, u) => `<a data-href="${u}">${t}</a>`)
      .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (_, p, u) => `${p}<a data-href="${u}">${u}</a>`)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
      .replace(/(^|\W)_([^_\s][^_]*)_(?=\W|$)/g, "$1<em>$2</em>")
      .replace(/~~([^~]+)~~/g, "<s>$1</s>")
      .replace(/==([^=]+)==/g, "<mark>$1</mark>");
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i]}</code>`);
  }
  function md(src) {
    const lines = src.replace(/\r/g, "").split("\n");
    let out = "", i = 0, para = [];
    const flush = () => { if (para.length) { out += `<p>${para.map(inline).join("<br>")}</p>`; para = []; } };
    while (i < lines.length) {
      const l = lines[i];
      let m;
      if ((m = l.match(/^```/))) {
        flush(); const buf = []; i++;
        while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
        out += `<pre><code>${esc(buf.join("\n"))}</code></pre>`; i++; continue;
      }
      if ((m = l.match(/^(#{1,6})\s+(.*)$/))) { flush(); out += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; i++; continue; }
      if (/^\s*\|/.test(l) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lines[i + 1])) {
        flush();
        const cells = (row) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => inline(c.trim()));
        let t = `<table><thead><tr>${cells(l).map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>`;
        i += 2;
        while (i < lines.length && /^\s*\|/.test(lines[i])) t += `<tr>${cells(lines[i++]).map((c) => `<td>${c}</td>`).join("")}</tr>`;
        out += `${t}</tbody></table>`; continue;
      }
      if (/^\s*([-*_])\s*\1\s*\1[\s\1]*$/.test(l)) { flush(); out += "<hr>"; i++; continue; }
      if (/^\s*>/.test(l)) {
        flush(); const buf = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ""));
        out += `<blockquote>${md(buf.join("\n"))}</blockquote>`; continue;
      }
      if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) {
        flush(); const ordered = /^\s*\d/.test(l); let items = "";
        while (i < lines.length && /^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) {
          let t = lines[i++].replace(/^\s*([-*+]|\d+[.)])\s+/, "");
          const task = t.match(/^\[([ xX])\]\s+(.*)$/);
          if (task) t = `${task[1] === " " ? "☐" : "☑"} ${task[2]}`;
          items += `<li>${inline(t)}</li>`;
        }
        out += ordered ? `<ol>${items}</ol>` : `<ul>${items}</ul>`; continue;
      }
      if (!l.trim()) { flush(); i++; continue; }
      para.push(l); i++;
    }
    flush();
    return out;
  }
  const stripFrontmatter = (t) => t.replace(/^---\n[\s\S]*?\n---\n?/, "");

  // ---- rendering ---------------------------------------------------------------
  function render() {
    applyView();
    const seen = new Set();
    doc.nodes.forEach((n, i) => {
      seen.add(n.id);
      let el = els.get(n.id);
      const sig = JSON.stringify([n.type, n.text, n.file, n.subpath, n.url, n.label]);
      if (!el) {
        el = document.createElement("div");
        el.dataset.id = n.id;
        nodesEl.appendChild(el);
        els.set(n.id, el);
      }
      if (el._sig !== sig && !(editing && editing.id === n.id)) { el._sig = sig; fillNode(el, n); }
      el.className = `node type-${n.type}${n.type === "group" ? " group" : ""}${selN.has(n.id) ? " sel" : ""}`;
      if (n.color) {
        el.dataset.color = n.color;
        el.style.setProperty("--nc", /^\d$/.test(n.color) ? `var(--c-${n.color})` : n.color);
      } else { delete el.dataset.color; el.style.removeProperty("--nc"); }
      el.style.left = `${n.x}px`; el.style.top = `${n.y}px`;
      el.style.width = `${n.width}px`; el.style.height = `${n.height}px`;
      el.style.zIndex = String(n.type === "group" ? i : 1000 + i);
    });
    for (const [id, el] of els) if (!seen.has(id)) { el.remove(); els.delete(id); }
    drawEdges();
    updateToolbar();
  }

  function positionOnly(ids) {
    for (const id of ids) {
      const n = byId(id), el = els.get(id);
      if (!n || !el) continue;
      el.style.left = `${n.x}px`; el.style.top = `${n.y}px`;
      el.style.width = `${n.width}px`; el.style.height = `${n.height}px`;
    }
    drawEdges();
  }

  function handlesHtml() {
    return `<div class="handle top" data-side="top"></div><div class="handle right" data-side="right"></div>` +
      `<div class="handle bottom" data-side="bottom"></div><div class="handle left" data-side="left"></div><div class="resize"></div>`;
  }

  function fillNode(el, n) {
    if (n.type === "text") {
      el.innerHTML = `<div class="body md">${md(n.text || "")}</div>` + handlesHtml();
    } else if (n.type === "group") {
      el.innerHTML = `<div class="label">${esc(n.label || "")}</div><div class="body"></div>` + handlesHtml();
    } else if (n.type === "link") {
      let host = n.url || "";
      try { host = new URL(n.url).hostname; } catch { /* keep */ }
      el.innerHTML = `<div class="body"><div class="host">🔗 ${esc(host)}</div><div class="url" data-href="${esc(n.url || "")}">${esc(n.url || "")}</div></div>` + handlesHtml();
    } else if (n.type === "file") {
      const f = n.file || "";
      if (IMG_EXT.test(f)) {
        el.innerHTML = `<div class="body img"><span class="missing">loading ${esc(f)}…</span></div>` + handlesHtml();
        loadImage(f).then((u) => {
          const b = el.querySelector(".body.img");
          if (!b) return;
          b.innerHTML = u ? `<img alt="" src="${u}">` : `<span class="missing">missing: ${esc(f)}</span>`;
        });
      } else if (/\.md$/i.test(f)) {
        const name = f.replace(/\.md$/i, "");
        el.innerHTML = `<div class="body md"><div class="filehead" data-target="${esc(name)}">📄 ${esc(name)}</div><div class="preview"></div></div>` + handlesHtml();
        loadPage(f).then((t) => {
          const p = el.querySelector(".preview");
          if (p) p.innerHTML = t == null ? `<span class="missing">page not found</span>` : md(stripFrontmatter(t).slice(0, 6000));
        });
      } else {
        el.innerHTML = `<div class="body md"><div class="filehead" data-target="${esc(f)}">📎 ${esc(f)}</div></div>` + handlesHtml();
      }
    } else {
      el.innerHTML = `<div class="body md"><em>${esc(n.type)} node</em></div>` + handlesHtml();
    }
  }

  async function loadImage(f) {
    if (imgUrls.has(f)) return imgUrls.get(f);
    try {
      const data = await sys("space.readDocument", f);
      const type = f.endsWith(".svg") ? "image/svg+xml" : "";
      const u = URL.createObjectURL(new Blob([data], type ? { type } : {}));
      imgUrls.set(f, u);
      return u;
    } catch { return null; }
  }
  async function loadPage(f) {
    if (pageText.has(f)) return pageText.get(f);
    let t = null;
    try { t = await sys("space.readPage", f.replace(/\.md$/i, "")); } catch { t = null; }
    pageText.set(f, t);
    return t;
  }

  function drawEdges(ghost) {
    let s = "";
    for (const e of doc.edges) {
      const a = byId(e.fromNode), b = byId(e.toNode);
      if (!a || !b) continue;
      const [as, bs] = autoSides(a, b);
      const fs = e.fromSide || as, ts = e.toSide || bs;
      s += edgeSvg(e, sidePoint(a, fs), fs, sidePoint(b, ts), ts);
    }
    if (ghost) s += `<path class="ghost" d="M${ghost.a.x},${ghost.a.y} L${ghost.b.x},${ghost.b.y}"/>`;
    svg.innerHTML = s;
  }
  function edgeSvg(e, p, ps, q, qs) {
    const d = Math.max(40, Math.hypot(q.x - p.x, q.y - p.y) * 0.4);
    const [nx1, ny1] = NORMAL[ps], [nx2, ny2] = NORMAL[qs];
    const c1 = { x: p.x + nx1 * d, y: p.y + ny1 * d }, c2 = { x: q.x + nx2 * d, y: q.y + ny2 * d };
    const path = `M${p.x},${p.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${q.x},${q.y}`;
    const col = e.color ? (/^\d$/.test(e.color) ? `var(--c-${e.color})` : e.color) : "";
    const st = col ? ` style="stroke:${col}"` : "";
    const arrow = (pt, nx, ny) => {
      const ax = -nx, ay = -ny, px = -ay, py = ax, L = 12, W = 6;
      return `<path class="line" d="M${pt.x},${pt.y} L${pt.x - ax * L + px * W},${pt.y - ay * L + py * W} L${pt.x - ax * L - px * W},${pt.y - ay * L - py * W} Z" style="fill:${col || "var(--c-muted)"};stroke:${col || "var(--c-muted)"};stroke-width:1"/>`;
    };
    let heads = "";
    if ((e.toEnd || "arrow") === "arrow") heads += arrow(q, nx2, ny2);
    if (e.fromEnd === "arrow") heads += arrow(p, nx1, ny1);
    let label = "";
    if (e.label) {
      const t = 0.5, mt = 1 - t;
      const lx = mt ** 3 * p.x + 3 * mt * mt * t * c1.x + 3 * mt * t * t * c2.x + t ** 3 * q.x;
      const ly = mt ** 3 * p.y + 3 * mt * mt * t * c1.y + 3 * mt * t * t * c2.y + t ** 3 * q.y;
      label = `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle">${esc(e.label)}</text>`;
    }
    return `<g data-edge="${e.id}"${selE.has(e.id) ? ' class="sel"' : ""}><path class="line" d="${path}"${st}/>${heads}<path class="hit" d="${path}"/>${label}</g>`;
  }

  // ---- toolbar -------------------------------------------------------------------
  function updateToolbar() {
    const any = selN.size + selE.size > 0;
    $("#colors").classList.toggle("on", any && !readOnly);
    $("#del").disabled = !any;
    $("#undo").disabled = !undoStack.length;
    $("#redo").disabled = !redoStack.length;
  }
  function status(msg) { statusEl.textContent = msg || ""; }
  const notify = (msg, type) => sys("editor.flashNotification", msg, type).catch(() => {});

  function center() { const r = stage.getBoundingClientRect(); return toWorld(r.width / 2, r.height / 2); }

  function addNode(n, select = true) {
    snapshot();
    const node = { id: newId(), ...n };
    if (node.type === "group") doc.nodes.unshift(node); else doc.nodes.push(node);
    if (select) { selN.clear(); selE.clear(); selN.add(node.id); }
    render(); changed();
    return node;
  }

  function newText(at, edit = true) {
    if (readOnly) return;
    const n = addNode({ type: "text", text: "", x: at.x - 130, y: at.y - 40, width: 260, height: 80 });
    if (edit) startEditing(n.id);
    return n;
  }

  async function addPage() {
    if (readOnly) return;
    const [pages, docs] = await Promise.all([sys("space.listPages"), sys("space.listDocuments")]);
    const opts = [
      ...pages.filter((p) => !p.name.startsWith("Library/")).map((p) => ({ name: p.name, description: "page" })),
      ...docs.filter((d) => d.name !== path && !d.name.startsWith("Library/")).map((d) => ({ name: d.name, description: "document" })),
    ];
    const pick = await sys("editor.filterBox", "Add to canvas", opts, "A page or document to show on the canvas", "Page or document");
    if (!pick) return;
    const c = center();
    const isDoc = opts.find((o) => o.name === pick.name)?.description === "document";
    const file = isDoc ? pick.name : `${pick.name}.md`;
    if (IMG_EXT.test(file)) {
      const size = await imageSizeFromPath(file);
      addNode({ type: "file", file, x: c.x - size.w / 2, y: c.y - size.h / 2, width: size.w, height: size.h });
    } else {
      addNode({ type: "file", file, x: c.x - 200, y: c.y - 200, width: 400, height: isDoc ? 70 : 400 });
    }
  }

  async function addLink() {
    if (readOnly) return;
    const url = await sys("editor.prompt", "Link URL:", "https://");
    if (!url || !/^https?:\/\/\S+$/.test(url.trim())) return;
    const c = center();
    addNode({ type: "link", url: url.trim(), x: c.x - 200, y: c.y - 50, width: 400, height: 100 });
  }

  async function addGroup() {
    if (readOnly) return;
    const label = await sys("editor.prompt", "Group name:", "Group");
    if (label == null) return;
    const inSel = doc.nodes.filter((n) => selN.has(n.id));
    let box;
    if (inSel.length) {
      const pad = 40;
      const x0 = Math.min(...inSel.map((n) => n.x)) - pad, y0 = Math.min(...inSel.map((n) => n.y)) - pad;
      const x1 = Math.max(...inSel.map((n) => n.x + n.width)) + pad, y1 = Math.max(...inSel.map((n) => n.y + n.height)) + pad;
      box = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
    } else {
      const c = center();
      box = { x: c.x - 300, y: c.y - 200, width: 600, height: 400 };
    }
    addNode({ type: "group", label, ...box });
  }

  async function imageSize(blob) {
    try {
      const bmp = await createImageBitmap(blob);
      const r = { w: bmp.width, h: bmp.height };
      bmp.close();
      return r;
    } catch { return { w: 400, h: 300 }; }
  }
  async function imageSizeFromPath(f) {
    const u = await loadImage(f);
    if (!u) return { w: 400, h: 300 };
    const s = await imageSize(await (await fetch(u)).blob());
    return scaleDown(s);
  }
  function scaleDown({ w, h }) {
    const max = 480;
    if (w <= max && h <= max) return { w, h };
    const k = max / Math.max(w, h);
    return { w: Math.round(w * k), h: Math.round(h * k) };
  }

  async function uniquePath(dir, name) {
    const dot = name.lastIndexOf(".");
    const base = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : "";
    let p = dir + base + ext, i = 2;
    while (await sys("space.fileExists", p)) p = `${dir}${base}-${i++}${ext}`;
    return p;
  }

  async function addFiles(files, at) {
    if (readOnly || !files.length) return;
    const dir = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "";
    let off = 0;
    for (const f of files) {
      let file = f, note = "";
      const press = window.parent && window.parent.__sbCanvasImgpress;
      if (f.type.startsWith("image/") && press && press.canCompress(f)) {
        status("Compressing image…");
        const r = await press.compress(f);
        file = r.file; note = press.describe(r);
      }
      let name = file.name && !/^image\.(png|webp|jpe?g|gif)$/i.test(file.name) ? file.name : null;
      if (!name) {
        const d = new Date(), p2 = (n) => String(n).padStart(2, "0");
        const ext = (file.type.split("/")[1] || "bin").replace("jpeg", "jpg").replace("svg+xml", "svg");
        name = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}_${p2(d.getHours())}-${p2(d.getMinutes())}-${p2(d.getSeconds())}.${ext}`;
      }
      const target = await uniquePath(dir, name.replace(/[\\/:]/g, "-"));
      await sys("space.writeDocument", target, new Uint8Array(await file.arrayBuffer()));
      if (file.type.startsWith("image/")) {
        const s = scaleDown(await imageSize(file));
        imgUrls.set(target, URL.createObjectURL(file));
        addNode({ type: "file", file: target, x: at.x - s.w / 2 + off, y: at.y - s.h / 2 + off, width: s.w, height: s.h });
      } else {
        addNode({ type: "file", file: target, x: at.x - 200 + off, y: at.y - 35 + off, width: 400, height: 70 });
      }
      off += 30;
      status(note);
      if (note) notify(note);
    }
  }

  function deleteSelection() {
    if (readOnly || !(selN.size + selE.size)) return;
    snapshot();
    doc.nodes = doc.nodes.filter((n) => !selN.has(n.id));
    doc.edges = doc.edges.filter((e) => !selE.has(e.id) && !selN.has(e.fromNode) && !selN.has(e.toNode));
    selN.clear(); selE.clear();
    render(); changed();
  }

  function setColor(c) {
    if (readOnly) return;
    snapshot();
    for (const n of doc.nodes) if (selN.has(n.id)) { if (c) n.color = c; else delete n.color; }
    for (const e of doc.edges) if (selE.has(e.id)) { if (c) e.color = c; else delete e.color; }
    render(); changed();
  }

  // ---- text editing ------------------------------------------------------------------
  function startEditing(id) {
    const n = byId(id), el = els.get(id);
    if (!n || !el || readOnly || n.type !== "text") return;
    stopEditing(true);
    const ta = document.createElement("textarea");
    ta.value = n.text || "";
    el.appendChild(ta);
    editing = { id, ta, before: serialize(), was: n.text || "" };
    ta.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") { e.preventDefault(); stopEditing(true); }
    });
    ta.addEventListener("input", () => { n.text = ta.value; });
    ta.addEventListener("blur", () => stopEditing(true));
    ta.addEventListener("pointerdown", (e) => e.stopPropagation());
    ta.focus();
  }
  function stopEditing(commit) {
    if (!editing) return;
    const { id, ta, before, was } = editing;
    editing = null;
    const n = byId(id);
    ta.remove();
    if (!n) return;
    if (commit && n.text !== was) {
      undoStack.push(before); redoStack.length = 0;
      if (undoStack.length > 100) undoStack.shift();
      changed();
    }
    const el = els.get(id);
    if (el) el._sig = null;
    render();
  }

  // ---- navigation from cards ---------------------------------------------------------
  function followLink(t) {
    const a = t.closest("[data-href]");
    if (a) { window.open(a.dataset.href, "_blank", "noopener"); return true; }
    const w = t.closest("[data-target]");
    if (w) { sys("editor.navigate", w.dataset.target).catch(() => notify(`Can't open ${w.dataset.target}`, "error")); return true; }
    return false;
  }

  // ---- pointer handling ----------------------------------------------------------------
  const pointers = new Map();
  let act = null;          // current drag action
  let lastTap = null;

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("#toolbar, #zoom")) return;
    pointers.set(e.pointerId, stagePoint(e));
    if (pointers.size === 2) {           // pinch
      const [p1, p2] = [...pointers.values()];
      act = { kind: "pinch", d0: Math.hypot(p1.x - p2.x, p1.y - p2.y), m0: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }, v0: { ...view } };
      return;
    }
    if (editing && !e.target.closest("textarea")) stopEditing(true);
    const p = stagePoint(e), w = toWorld(p.x, p.y);
    const start = { p, w, moved: false, target: e.target, id: e.pointerId };
    stage.setPointerCapture(e.pointerId);

    const handle = e.target.closest(".handle");
    const resize = e.target.closest(".resize");
    const nodeEl = e.target.closest(".node");
    const edgeEl = e.target.closest("[data-edge]");

    if (e.button === 1 || (e.button === 0 && spaceDown)) { act = { kind: "pan", ...start, v0: { ...view } }; stage.classList.add("panning"); return; }
    if (handle && nodeEl && !readOnly) {
      act = { kind: "connect", ...start, from: nodeEl.dataset.id, side: handle.dataset.side };
      return;
    }
    if (resize && nodeEl && !readOnly) {
      const n = byId(nodeEl.dataset.id);
      act = { kind: "resize", ...start, n, w0: n.width, h0: n.height };
      return;
    }
    if (nodeEl) {
      const id = nodeEl.dataset.id;
      if (e.shiftKey) { selN.has(id) ? selN.delete(id) : selN.add(id); }
      else if (!selN.has(id)) { selN.clear(); selE.clear(); selN.add(id); }
      // what moves: the selection, plus whatever sits inside selected groups
      const moving = new Set(selN);
      for (const id2 of selN) { const g = byId(id2); if (g && g.type === "group") nodesInside(g).forEach((n) => moving.add(n.id)); }
      act = { kind: "move", ...start, start: [...moving].map((i) => { const n = byId(i); return { n, x: n.x, y: n.y }; }) };
      render();
      return;
    }
    if (edgeEl) {
      const id = edgeEl.dataset.edge;
      if (!e.shiftKey) { selN.clear(); selE.clear(); }
      selE.add(id);
      act = { kind: "edge", ...start, edge: id };
      render();
      return;
    }
    if (e.shiftKey && e.pointerType === "mouse") { act = { kind: "marquee", ...start }; return; }
    act = { kind: "pan", ...start, v0: { ...view }, clear: true };
  });

  stage.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, stagePoint(e));
    if (!act) return;
    if (act.kind === "pinch") {
      if (pointers.size < 2) return;
      const [p1, p2] = [...pointers.values()];
      const d = Math.hypot(p1.x - p2.x, p1.y - p2.y), m = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const z = Math.min(3, Math.max(0.1, act.v0.z * d / act.d0));
      const wx = (act.m0.x - act.v0.x) / act.v0.z, wy = (act.m0.y - act.v0.y) / act.v0.z;
      view = { z, x: m.x - wx * z, y: m.y - wy * z };
      applyView();
      return;
    }
    const p = stagePoint(e), w = toWorld(p.x, p.y);
    const dx = p.x - act.p.x, dy = p.y - act.p.y;
    if (!act.moved && Math.hypot(dx, dy) < 4) return;
    const first = !act.moved;
    act.moved = true;
    switch (act.kind) {
      case "pan":
        stage.classList.add("panning");
        view.x = act.v0.x + dx; view.y = act.v0.y + dy; applyView(); break;
      case "move":
        if (readOnly) break;
        if (first) snapshot();
        for (const s of act.start) { s.n.x = s.x + dx / view.z; s.n.y = s.y + dy / view.z; }
        positionOnly(act.start.map((s) => s.n.id)); break;
      case "resize":
        if (first) snapshot();
        act.n.width = Math.max(60, act.w0 + dx / view.z); act.n.height = Math.max(40, act.h0 + dy / view.z);
        positionOnly([act.n.id]); break;
      case "connect": {
        const a = byId(act.from);
        drawEdges({ a: sidePoint(a, act.side), b: w }); break;
      }
      case "marquee": {
        const x0 = Math.min(act.p.x, p.x), y0 = Math.min(act.p.y, p.y);
        Object.assign(marquee.style, { display: "block", left: `${x0}px`, top: `${y0}px`, width: `${Math.abs(dx)}px`, height: `${Math.abs(dy)}px` });
        const a = toWorld(x0, y0), b = toWorld(x0 + Math.abs(dx), y0 + Math.abs(dy));
        selN.clear(); selE.clear();
        for (const n of doc.nodes) if (n.x < b.x && n.x + n.width > a.x && n.y < b.y && n.y + n.height > a.y) selN.add(n.id);
        for (const [id, el] of els) el.classList.toggle("sel", selN.has(id));
        break;
      }
    }
  });

  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (!act) return;
    if (act.kind === "pinch") { if (pointers.size === 0) act = null; return; }
    if (act.id !== e.pointerId) return;
    const a = act; act = null;
    stage.classList.remove("panning");
    marquee.style.display = "none";
    const p = stagePoint(e), w = toWorld(p.x, p.y);
    if (a.kind === "connect") {
      drawEdges();
      if (!a.moved) return;
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const target = hit && hit.closest(".node");
      snapshot();
      let to;
      if (target && target.dataset.id !== a.from) to = byId(target.dataset.id);
      else if (!target) {
        to = { id: newId(), type: "text", text: "", x: w.x - 130, y: w.y - 40, width: 260, height: 80 };
        doc.nodes.push(to);
      }
      if (!to) { undoStack.pop(); return; }
      doc.edges.push({ id: newId(), fromNode: a.from, fromSide: a.side, toNode: to.id, toSide: target ? nearestSide(to, w) : oppositeSide(a.side) });
      render(); changed();
      if (!target) { selN.clear(); selN.add(to.id); render(); startEditing(to.id); }
      return;
    }
    if (a.moved) {
      if (a.kind === "move" || a.kind === "resize") { render(); changed(); }
      if (a.kind === "marquee") render();
      return;
    }
    // a tap / click without movement
    if (followLink(a.target)) return;
    const kind = a.kind, id = kind === "move" ? a.start[0]?.n.id : kind === "edge" ? a.edge : null;
    const now = Date.now();
    const dbl = lastTap && now - lastTap.t < 350 && Math.hypot(lastTap.p.x - p.x, lastTap.p.y - p.y) < 12 && lastTap.kind === kind && lastTap.id === id;
    lastTap = dbl ? null : { t: now, p, kind, id };
    if (a.clear && !dbl) { selN.clear(); selE.clear(); render(); }
    if (!dbl) return;
    if (kind === "pan" && !readOnly && !invalid) newText(w);
    else if (kind === "move") onDoubleNode(byId(a.target.closest(".node").dataset.id));
    else if (kind === "edge") editEdgeLabel(a.edge);
  }
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);

  const oppositeSide = (s) => ({ top: "bottom", bottom: "top", left: "right", right: "left" }[s]);

  async function onDoubleNode(n) {
    if (!n) return;
    if (n.type === "text") return startEditing(n.id);
    if (readOnly) return;
    if (n.type === "group") {
      const label = await sys("editor.prompt", "Group name:", n.label || "");
      if (label == null) return;
      snapshot(); n.label = label; render(); changed();
    } else if (n.type === "link") {
      const url = await sys("editor.prompt", "Link URL:", n.url || "");
      if (!url) return;
      snapshot(); n.url = url.trim(); render(); changed();
    } else if (n.type === "file") {
      sys("editor.navigate", /\.md$/i.test(n.file) ? n.file.replace(/\.md$/i, "") : n.file);
    }
  }
  async function editEdgeLabel(id) {
    const e = doc.edges.find((x) => x.id === id);
    if (!e || readOnly) return;
    const label = await sys("editor.prompt", "Arrow label (empty = none):", e.label || "");
    if (label == null) return;
    snapshot();
    if (label.trim()) e.label = label.trim(); else delete e.label;
    render(); changed();
  }

  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const p = stagePoint(e);
    if (e.ctrlKey || e.metaKey) zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.01));
    else { view.x -= e.deltaX; view.y -= e.deltaY; applyView(); }
  }, { passive: false });

  // ---- keyboard, paste, drop -------------------------------------------------------------
  let spaceDown = false;
  window.addEventListener("keydown", (e) => {
    if (editing || e.defaultPrevented) return;
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === " ") { spaceDown = true; return; }
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); deleteSelection(); }
    else if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (mod && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) { e.preventDefault(); redo(); }
    else if (mod && e.key.toLowerCase() === "a") { e.preventDefault(); doc.nodes.forEach((n) => selN.add(n.id)); render(); }
    else if (e.key === "Escape") { selN.clear(); selE.clear(); render(); }
    else if (e.key === "Enter" && selN.size === 1) { e.preventDefault(); onDoubleNode(byId([...selN][0])); }
  });
  window.addEventListener("keyup", (e) => { if (e.key === " ") spaceDown = false; });

  document.addEventListener("paste", (e) => {
    if (editing || readOnly || invalid) return;
    const files = [...(e.clipboardData?.items || [])].filter((i) => i.kind === "file").map((i) => i.getAsFile()).filter(Boolean);
    const c = center();
    if (files.length) { e.preventDefault(); addFiles(files, c); return; }
    const text = e.clipboardData?.getData("text/plain");
    if (!text || !text.trim()) return;
    e.preventDefault();
    if (/^https?:\/\/\S+$/.test(text.trim())) addNode({ type: "link", url: text.trim(), x: c.x - 200, y: c.y - 50, width: 400, height: 100 });
    else addNode({ type: "text", text, x: c.x - 150, y: c.y - 60, width: 300, height: Math.min(400, 60 + 22 * text.split("\n").length) });
  });
  stage.addEventListener("dragover", (e) => { e.preventDefault(); });
  stage.addEventListener("drop", (e) => {
    e.preventDefault();
    if (readOnly || invalid) return;
    const files = [...(e.dataTransfer?.files || [])];
    const p = stagePoint(e);
    if (files.length) addFiles(files, toWorld(p.x, p.y));
  });

  // ---- buttons -------------------------------------------------------------------------
  const on = (id, fn) => $(id).addEventListener("click", (e) => { e.stopPropagation(); fn(); });
  on("#b-card", () => newText(center()));
  on("#b-page", addPage);
  on("#b-link", addLink);
  on("#b-group", addGroup);
  on("#b-image", () => $("#file").click());
  $("#file").addEventListener("change", (e) => { const fs = [...e.target.files]; e.target.value = ""; addFiles(fs, center()); });
  on("#del", deleteSelection);
  on("#undo", undo);
  on("#redo", redo);
  on("#z-in", () => { const r = stage.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 1.25); });
  on("#z-out", () => { const r = stage.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 0.8); });
  on("#z-fit", fit);
  const colorsEl = $("#colors");
  [["", "none"], ...COLORS.map((c) => [c, ""])].forEach(([c, cls]) => {
    const b = document.createElement("button");
    b.className = `sw ${cls}`;
    b.title = c ? `Colour ${c}` : "No colour";
    if (c) b.style.background = `var(--c-${c})`;
    b.addEventListener("click", (e) => { e.stopPropagation(); setColor(c); });
    colorsEl.appendChild(b);
  });
  window.addEventListener("resize", () => applyView());
  applyView();
})();
