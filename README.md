# Canvas for SilverBullet

**Obsidian-style canvases for [SilverBullet](https://silverbullet.md).** Files ending in `.canvas` open in a board editor where you lay out cards, pages, images and links and connect them with arrows. The files are [JSON Canvas 1.0](https://jsoncanvas.org), the open format Obsidian uses, so canvases move freely between the two.

> **Super-early alpha.** I use it daily in my own space, but it's young. Keep backups of canvases you care about, and please [open an issue](https://github.com/dotMavriQ/silverbullet-canvas/issues) when something breaks.

![A canvas in SilverBullet](docs/screenshot.png)

## Install

Needs SilverBullet 3.0 or newer.

1. Run **Library: Install** from the command palette.
2. Paste this URI:

   ```
   github:dotMavriQ/silverbullet-canvas/Library/dotmavriq/Canvas.md
   ```
3. Run **System: Reload**.

It installs as the library page `Library/dotmavriq/Canvas` plus its files next to it. Uninstall it from the Library Manager.

## Use

- **New canvas:** `Canvas: New canvas here` (in the folder you're in), or type `/canvas` in a page to create one and link it.
- **Cards:** double-click (or double-tap) the board for a new card. Double-click a card to edit its markdown; Esc or a click outside finishes.
- **Arrows:** drag one of the dots on a card's edge onto another card. Drop it on empty board to create a new card there. Double-click an arrow to label it.
- **Move and resize:** drag a card, or its bottom-right corner. Groups take their contents along. Shift+drag selects several.
- **Toolbar:** Card, Page (shows a page or document; click its title to open it), Image, Link, Group (around the selection), colours, delete, undo/redo.
- **Navigate:** drag the board, scroll or Space+drag to pan; Ctrl+scroll, pinch or the buttons bottom right to zoom.
- **Keys:** Del deletes, Ctrl+Z / Ctrl+Shift+Z undo and redo, Ctrl+A selects all, Enter edits the selected card.
- **Paste:** images become image cards (saved next to the canvas), URLs become link cards, text becomes a card.

Canvases save themselves a moment after each change.

## Lossless image compression

Images you paste or drop into a canvas (and, unless you turn it off, into normal pages) are re-encoded as **lossless WebP at maximum effort**. A result is kept only if decoding it gives exactly the same pixels and it's smaller than the original; otherwise the original is used. Screenshots typically shrink by 60–95 %.

Left as they are: JPEGs (already lossy), animated images, 16-bit PNGs and PNGs with a colour profile. The encoder runs in a background worker and is only loaded when you paste an image.

## Settings

In your `CONFIG` page, or the Configuration tab under **Canvas**:

```lua
config.set("canvasCompressImages", false)     -- leave images pasted into pages alone (canvases still compress)
config.set("canvasTreeIcon", "paint-roller")  -- sidebar icon for new canvases (any icon name); off by default
```

### A "New canvas" button in the top bar

Add this to a `space-lua` block in your `CONFIG` page (or any page), then run **System: Reload**:

```lua
actionButton.define {
  icon = "paint-roller",
  description = "New canvas here",
  command = "Canvas: New canvas here",
}
```

It asks for a name, already filled in with the folder you're in.

## Theming

The canvas picks up your SilverBullet theme's colours and font, light or dark. Your theme's CSS is also applied inside the canvas, so you can style it directly, for example:

```css
#stage .md h1 { color: tomato; }
```

## Known limitations (alpha)

- No live co-editing: if two people change the same canvas at the same time, the newest save wins for the whole board.
- The markdown in cards is a small subset (headings, emphasis, lists, tasks, quotes, code, tables, links, `[[wiki links]]`), not SilverBullet's full renderer.
- Page cards show a read-only preview; click the title to open the page.
- Links to pages inside canvases don't show up in SilverBullet's backlinks yet.
- The sidebar's ⋯ menu can't get a "New canvas" item (SilverBullet doesn't allow adding to it), so use the command, `/canvas` or [a top-bar button](#a-new-canvas-button-in-the-top-bar).

## File format

Plain [JSON Canvas 1.0](https://jsoncanvas.org/spec/1.0/), written with tab indentation and a fixed key order so changes diff nicely. Unknown keys from other tools are kept.

## Build from source

```sh
npm ci
npm run build   # writes Library/dotmavriq/
```

Copy `Library/dotmavriq/` into your space's `Library/dotmavriq/` and run **Plugs: Reload**.

## Licence

MIT, see [LICENSE](LICENSE). Bundled image codecs are under their own licences, see [NOTICE](NOTICE).
