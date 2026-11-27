import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/**
 * Fast pre-render keyframe verification script for remotion-starter.
 * Bundles once, renders requested frame numbers, and optionally assembles a 3x2/3x3 contact sheet if PIL is available.
 *
 * Usage:
 *   node scripts/verify-stills.mjs DemoExplainer 40,120,210,300
 */

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const REMOTION_ROOT = path.join(REPO_ROOT, "remotion-starter");
const compId = process.argv[2] || "DemoExplainer";
const frames = (process.argv[3] || "35,125,215,305,390").split(",").map((n) => parseInt(n.trim(), 10)).filter(Boolean);

const outDir = "/tmp/bsv-stills";
const bundleDir = "/tmp/bsv-bundle";

fs.mkdirSync(outDir, { recursive: true });

console.log("1. Typechecking remotion-starter...");
execFileSync("npx", ["tsc", "--noEmit"], { cwd: REMOTION_ROOT, stdio: "inherit" });

console.log(`2. Rendering ${frames.length} verification stills for ${compId}...`);
const runner = `
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';

const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), outDir: ${JSON.stringify(bundleDir)}, onProgress: () => {} });
const browser = await openBrowser('chrome');
const comp = await selectComposition({ serveUrl, id: ${JSON.stringify(compId)}, puppeteerInstance: browser });
for (const frame of ${JSON.stringify(frames)}) {
  const out = ${JSON.stringify(outDir)} + '/f-' + String(frame).padStart(4, '0') + '.jpeg';
  await renderStill({ composition: comp, serveUrl, output: out, frame, imageFormat: 'jpeg', jpegQuality: 85, puppeteerInstance: browser });
  console.log('Rendered', out);
}
await browser.close({ silent: false });
`;

execFileSync("node", ["--input-type=module", "-e", runner], { cwd: REMOTION_ROOT, stdio: "inherit" });
console.log(`Done! Inspect stills in ${outDir}`);
