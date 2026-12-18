// Builds the library into Library/dotmavriq/ (the path SilverBullet installs it to):
//   canvas-editor.plug.js           the plug: .canvas editor + "new canvas" commands
//   canvas-imgpress.js              lossless image compressor, main-thread side
//   canvas-imgpress-worker.js       its worker, with the jSquash codecs bundled
//   canvas-*.wasm                   codec binaries, fetched by the worker only when an image is pasted
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync, readdirSync } from "node:fs";

const OUT = "Library/dotmavriq";
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.startsWith("canvas-")) rmSync(`${OUT}/${f}`);
mkdirSync("generated", { recursive: true });

const html = readFileSync("src/editor.html", "utf8")
  .replace("/*CSS*/", () => readFileSync("src/editor.css", "utf8"))
  .replace("/*JS*/", () => readFileSync("src/editor.js", "utf8").replaceAll("</script", "<\\/script"));
writeFileSync("generated/editor_html.ts", `export const EDITOR_HTML = ${JSON.stringify(html)};\n`);

execFileSync("npx", ["plug-compile", "canvas.plug.yaml", "--dist", OUT], { stdio: "inherit" });
rmSync(`${OUT}/canvas-editor.plug.js.map`, { force: true });

await build({
  entryPoints: ["src/imgpress-worker.js"],
  bundle: true, format: "esm", platform: "browser", target: "es2022",
  outfile: `${OUT}/canvas-imgpress-worker.js`, minify: true, legalComments: "eof",
});
copyFileSync("src/imgpress.js", `${OUT}/canvas-imgpress.js`);

const J = "node_modules/@jsquash";
for (const f of [
  `${J}/webp/codec/enc/webp_enc.wasm`, `${J}/webp/codec/enc/webp_enc_simd.wasm`, `${J}/webp/codec/dec/webp_dec.wasm`,
  `${J}/png/codec/pkg/squoosh_png_bg.wasm`, `${J}/oxipng/codec/pkg/squoosh_oxipng_bg.wasm`,
]) copyFileSync(f, `${OUT}/canvas-${f.split("/").pop()}`);
console.log(`built ${OUT}/`);
