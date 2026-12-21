// Ilya project, lane 177 (2026-12-21): reads each page twice with model 465
// on WebAssembly, once as homr does and once with the loop stop of
// 0.2.0-ilya.11 (src/transformer/decoder.ts), and reports whether the
// MusicXML differs, the staffs the stop cut, and the time each read took.
//
//   npm run build
//   node tools/compare-loop-stop.mjs OUT_DIR page1.heic page2.jpg score.pdf ...
//
// Images are turned into a PNG no longer than 2,400 px on their long side,
// as Ilya caps a photograph: `sips` on a Mac, else ImageMagick's `convert`.
// PDF pages are rendered with `pdftoppm` at 400 dpi when it is installed,
// as Ilya renders a PDF page. EXIF orientation is not applied (Ilya turns a
// photograph upright first), so a sideways photo reads as it lies; both reads
// see the same pixels, which is all the comparison needs. Models are fetched
// once from MODELS_BASE (default: Ilya's Hugging Face host) and kept in
// OUT_DIR/models.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";
import { loadOpenCv } from "../dist/cv/opencv.js";
import { startRuntime } from "../dist/models/backend.js";
import { MODEL_465_CATALOG } from "../dist/models/manifest.js";
import { ModelStore } from "../dist/models/store.js";
import { planeFromBytes } from "../dist/image/plane.js";
import { recognizePage } from "../dist/pipeline/recognize.js";
import { loopCutCount, setLoopWindow } from "../dist/transformer/decoder.js";

const [out, ...inputs] = process.argv.slice(2);
if (!out || inputs.length === 0) {
  console.error("usage: node tools/compare-loop-stop.mjs OUT_DIR FILE...");
  process.exit(2);
}
const base =
  process.env.MODELS_BASE ??
  "https://huggingface.co/DannMitton/ilya-omr-models/resolve/main/";
fs.mkdirSync(path.join(out, "models"), { recursive: true });
fs.mkdirSync(path.join(out, "pages"), { recursive: true });
const has = (tool) => {
  try {
    execFileSync("which", [tool], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};

/** Every page of every input as a capped PNG path. */
function pagesOf(file) {
  const stem = path.basename(file).replace(/\.[^.]+$/, "");
  if (/\.pdf$/i.test(file)) {
    if (!has("pdftoppm")) {
      console.log(`${file}: skipped, no pdftoppm`);
      return [];
    }
    const prefix = path.join(out, "pages", stem);
    execFileSync("pdftoppm", ["-r", "400", "-png", file, prefix]);
    return fs
      .readdirSync(path.join(out, "pages"))
      .filter((f) => f.startsWith(`${stem}-`) && f.endsWith(".png"))
      .sort()
      .map((f) => path.join(out, "pages", f));
  }
  const png = path.join(out, "pages", `${stem}.png`);
  if (has("sips")) {
    execFileSync("sips", ["-s", "format", "png", "-Z", "2400", file, "--out", png], { stdio: "ignore" });
  } else {
    execFileSync("convert", [file, "-resize", "2400x2400>", png]);
  }
  return [png];
}

function bgrOf(pngPath) {
  const png = PNG.sync.read(fs.readFileSync(pngPath));
  const { width, height, data } = png;
  const bgr = new Uint8Array(width * height * 3);
  for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
    bgr[j] = data[i + 2];
    bgr[j + 1] = data[i + 1];
    bgr[j + 2] = data[i];
  }
  return planeFromBytes("bgr", width, height, bgr);
}

const runtime = await startRuntime({ maxBackend: "wasm", numThreads: 1 });
const cv = await loadOpenCv();
const dir = path.join(out, "models");
const cache = {
  kind: "memory",
  drop: async (sha) => fs.rmSync(path.join(dir, sha), { force: true }),
  read: async (sha) => {
    const p = path.join(dir, sha);
    return fs.existsSync(p) ? new Uint8Array(fs.readFileSync(p)) : undefined;
  },
  write: async (sha, bytes) => fs.writeFileSync(path.join(dir, sha), bytes),
};
const store = new ModelStore({ baseUrl: base, cache, catalog: MODEL_465_CATALOG, runtime });
const engine = {
  backend: runtime.backend,
  cv,
  open: async (role, batch) => {
    await store.prefetch([role]);
    return await store.open(role, batch === undefined ? {} : { batch });
  },
};

let changed = 0;
let cutPages = 0;
const rows = [];
for (const file of inputs) {
  for (const page of pagesOf(file)) {
    const image = bgrOf(page);
    const read = async (window) => {
      setLoopWindow(window);
      const before = loopCutCount();
      const started = performance.now();
      const result = await recognizePage(image, engine, {
        model: "465",
        ocr: false,
      });
      return { result, ms: Math.round(performance.now() - started), cuts: loopCutCount() - before };
    };
    const homr = await read(0);
    const stopped = await read(64);
    const same = homr.result.musicXml === stopped.result.musicXml && homr.result.ok === stopped.result.ok;
    if (!same) changed += 1;
    const name = path.basename(page);
    fs.writeFileSync(path.join(out, `${name}.homr.musicxml`), homr.result.musicXml ?? "");
    fs.writeFileSync(path.join(out, `${name}.stop.musicxml`), stopped.result.musicXml ?? "");
    if (stopped.cuts > 0) cutPages += 1;
    const row = `${name}\tok ${homr.result.ok}/${stopped.result.ok}\t${same ? "same" : "DIFFERENT"}\tstaffs cut ${stopped.cuts}\thomr ${homr.ms} ms\tstop ${stopped.ms} ms`;
    rows.push(row);
    console.log(row);
  }
}
fs.writeFileSync(path.join(out, "summary.tsv"), `${rows.join("\n")}\n`);
console.log(`${rows.length} pages, ${changed} with different MusicXML, ${cutPages} where the stop cut a staff`);
await store.close();
