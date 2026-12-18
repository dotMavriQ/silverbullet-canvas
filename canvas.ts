import { config, editor, space } from "@silverbulletmd/silverbullet/syscalls";
import { EDITOR_HTML } from "./generated/editor_html.ts";
import {
  parseTree,
  renderTreeOrder,
  treeOrderPreamble,
} from "@silverbulletmd/silverbullet/lib/tree_order";

export function editor_(): { html: string } {
  return { html: EDITOR_HTML };
}
export { editor_ as editor };

const EMPTY = '{\n\t"nodes": [],\n\t"edges": []\n}\n';

function folderOf(p: string): string {
  const i = p.lastIndexOf("/");
  return i < 0 ? "" : p.slice(0, i + 1);
}

async function freeName(base: string): Promise<string> {
  let name = base, i = 2;
  while (await space.fileExists(`${name}.canvas`)) name = `${base} ${i++}`;
  return name;
}

async function createCanvas(folder: string): Promise<string | undefined> {
  const suggestion = await freeName(`${folder}Canvas`);
  let name = await editor.prompt("New canvas (path without .canvas):", suggestion);
  if (name == null) return;
  name = name.trim().replace(/\.canvas$/i, "").replace(/^\/+/, "");
  if (!name || name.endsWith("/")) return;
  const path = `${name}.canvas`;
  if (await space.fileExists(path)) {
    await editor.flashNotification(`${path} already exists`, "error");
    return;
  }
  await space.writeDocument(path, new TextEncoder().encode(EMPTY));
  // Optional: give new canvases a sidebar icon (setting canvasTreeIcon, e.g.
  // "paint-roller"). Not set = the Space Tree Outline page is never touched.
  const icon = await config.get<string | null>("canvasTreeIcon", null);
  if (typeof icon === "string" && icon.trim()) {
    try {
      await setTreeIcon(path, icon.trim());
    } catch (e) {
      console.warn("Canvas created, but its sidebar icon could not be set:", e);
    }
  }
  return path;
}

const TREE_ORDER_PAGE = "Library/Space Tree Outline";

/** Same as the sidebar's "Set icon": writes `[icon: ...]` for `path` into the
 * Space Tree Outline page, keeping everything else on that page. */
async function setTreeIcon(path: string, icon: string) {
  if ((await editor.getCurrentPage()) === TREE_ORDER_PAGE) await editor.save();
  let text = "";
  try {
    text = await space.readPage(TREE_ORDER_PAGE);
  } catch {
    text = "";
  }
  const [pages, docs] = await Promise.all([space.listPages(), space.listDocuments()]);
  const names = new Set<string>([path]);
  for (const f of [...pages, ...docs]) names.add(f.name);
  const known = new Set<string>(names);
  for (const n of names) {
    const parts = n.split("/");
    for (let i = 1; i < parts.length; i++) known.add(parts.slice(0, i).join("/"));
  }
  const { order, attributes } = parseTree(text);
  // Keep every entry already in the outline, even for a folder with no files
  // yet (SilverBullet itself would drop those): we only add one line.
  for (const p of attributes.keys()) known.add(p);
  for (const [folder, names] of order) {
    known.add(folder);
    for (const n of names) known.add(folder ? `${folder}/${n}` : n);
  }
  attributes.set(path, { ...(attributes.get(path) ?? {}), icon });
  await space.writePage(
    TREE_ORDER_PAGE,
    renderTreeOrder(treeOrderPreamble(text), order, (p) => known.has(p), attributes),
  );
}

export async function newCanvasHere() {
  const path = await createCanvas(folderOf(await editor.getCurrentPath()));
  if (path) await editor.navigate(path);
}

export async function newCanvasSlash() {
  const path = await createCanvas(folderOf(await editor.getCurrentPage()));
  if (path) await editor.insertAtCursor(`[[${path}]]`);
}
