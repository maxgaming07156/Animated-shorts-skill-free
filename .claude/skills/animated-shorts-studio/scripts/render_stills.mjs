#!/usr/bin/env node
// Portable multi-frame still renderer for Remotion compositions (bundles once, renders JPEGs).
// Usage: COMP_ID=<CompId> node render_stills.mjs <outPrefix> <frame,frame,...> [scale]
// Optional env vars:
//   COMP_ID       Composition ID to render (default: LibraryAlexandriaShort)
//   BRIDGE_ENTRY  Custom entry file for isolated sandboxes (default: src/index.ts)
//   REMOTION_TMP  Temp dir for webpack bundles (default: ./.remotion-tmp)
//   CHROME_PATH   Explicit Chrome/Chromium executable path
//   GL_BACKEND    WebGL backend for Chromium (default: angle on macOS/Windows, swiftshader/angle on Linux)
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const remotionTmp = process.env.REMOTION_TMP || path.resolve(".remotion-tmp");
fs.mkdirSync(remotionTmp, { recursive: true });
process.env.REMOTION_TMP = remotionTmp;
process.env.TMPDIR = process.env.TEMP = process.env.TMP = remotionTmp;

const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");

const [prefix, frames, scale = "0.5"] = process.argv.slice(2);
if (!prefix || !frames) {
  console.error("Usage: COMP_ID=<CompId> node render_stills.mjs <outPrefix> <frame,frame,...> [scale]");
  process.exit(1);
}
fs.mkdirSync(path.dirname(path.resolve(`${prefix}0.jpg`)), { recursive: true });

function detectChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const plat = os.platform();
  const candidates =
    plat === "darwin"
      ? ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium"]
      : plat === "win32"
        ? ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe"]
        : ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
  return candidates.find((p) => fs.existsSync(p));
}

const browserExecutable = detectChrome();
const chromiumOptions = { gl: process.env.GL_BACKEND || "angle" };
const publicDir = path.resolve("public");

const serveUrl = await bundle({
  entryPoint: path.resolve(process.env.BRIDGE_ENTRY || "src/index.ts"),
  publicDir: fs.existsSync(publicDir) ? publicDir : undefined,
});
const composition = await selectComposition({
  serveUrl,
  id: process.env.COMP_ID || "LibraryAlexandriaShort",
  browserExecutable,
  chromiumOptions,
});
const onBrowserLog = (l) => {
  if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300));
};
for (const f of frames.split(",").map((v) => Number(v.trim())).filter((n) => !Number.isNaN(n))) {
  const t0 = Date.now();
  await renderStill({
    composition,
    serveUrl,
    frame: f,
    output: `${prefix}${f}.jpg`,
    imageFormat: "jpeg",
    jpegQuality: 88,
    scale: Number(scale),
    browserExecutable,
    chromiumOptions,
    timeoutInMilliseconds: 180000,
    onBrowserLog,
  });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
