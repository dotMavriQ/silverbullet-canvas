---
name: Library/dotmavriq/Canvas
tags: meta/library
description: "Obsidian-style canvases for SilverBullet: .canvas files (JSON Canvas 1.0) open in a board editor. Pasted images are compressed losslessly."
author: dotMavriQ
website: https://github.com/dotMavriQ/silverbullet-canvas
files:
- canvas-editor.plug.js
- canvas-imgpress.js
- canvas-imgpress-worker.js
- canvas-webp_enc.wasm
- canvas-webp_enc_simd.wasm
- canvas-webp_dec.wasm
- canvas-squoosh_png_bg.wasm
- canvas-squoosh_oxipng_bg.wasm
---
# Canvas

> **warning** Early alpha
> Works, but expect rough edges. Keep backups of canvases you care about and report problems at https://github.com/dotMavriQ/silverbullet-canvas/issues

Files ending in `.canvas` open in a board editor. The format is **JSON Canvas 1.0** (jsoncanvas.org), the same one Obsidian uses, so canvases move freely between the two.

## Use
* **New canvas**: run `Canvas: New canvas here` (creates it in the folder you're in), or type `/canvas` in a page to create one and link it.
* **Double-click / double-tap** the board for a new card; double-click a card to edit its markdown (Esc or click outside to finish).
* Drag a card to move it, its corner to resize, a **dot on its edge** to draw an arrow (drop on another card, or on empty board to make a new card).
* Double-click an arrow to label it. **Del** deletes, **Ctrl+Z / Ctrl+Shift+Z** undo and redo, **Shift+drag** selects several.
* Pan: drag the board, scroll, or Space+drag. Zoom: Ctrl+scroll, pinch, or the buttons bottom right.
* Toolbar: Card, Page (shows a page or document; click its title to open it), Image, Link, Group (around the selection), colours.
* Paste or drop images onto the board: they're stored next to the canvas and shown as cards.
* Saves itself a moment after each change. If two people edit the same canvas at once, the newest save wins for the whole board.

## Lossless image compression
Images pasted or dropped into a canvas (and, unless you turn it off, into pages) are re-encoded as lossless WebP at maximum effort. The result is kept only if decoding it gives exactly the same pixels and it is smaller; otherwise the original is used. JPEGs, animated images, 16-bit PNGs and PNGs with a colour profile are left as they are. It runs in a background worker, only when an image is pasted.

## Settings
Set these in your `CONFIG` page, or in the Configuration tab:
```lua
config.set("canvasCompressImages", false)      -- don't touch images pasted into pages (canvases still compress)
config.set("canvasTreeIcon", "paint-roller")   -- give new canvases this sidebar icon (any icon name); off by default
```

For a "New canvas" button in the top bar, put this in a space-lua block of your own (it asks for a name, already filled in with the folder you're in):
```lua
actionButton.define {
  icon = "paint-roller",
  description = "New canvas here",
  command = "Canvas: New canvas here",
}
```

```space-lua
-- boot: true
config.define("canvasCompressImages", {
  description = "Losslessly compress PNG/WebP images pasted or dropped into pages (canvases always do)",
  type = "boolean",
  default = true,
  ui = {category = "Canvas", label = "Compress pasted images in pages"},
})
config.define("canvasTreeIcon", {
  description = "Sidebar icon for new canvases, e.g. paint-roller. Empty: don't set one.",
  type = "string",
  ui = {category = "Canvas", label = "Icon for new canvases"},
})
```

```space-lua
-- Image compressor: always available to the canvas editor; hooks into pasting in
-- pages only when canvasCompressImages is on. install() removes its previous
-- listeners first, so reloading scripts never stacks them.
local ok, err = pcall(function()
  local mod = js.importFromSpace("Library/dotmavriq/canvas-imgpress.js")
  mod.expose()
  if config.get("canvasCompressImages", true) then
    mod.install(function(msg) editor.flashNotification(msg) end)
  elseif js.window.__sbCanvasImgpressUninstall then
    js.window.__sbCanvasImgpressUninstall()
  end
end)
if not ok then print("Canvas: image compression not active: " .. tostring(err)) end
```
