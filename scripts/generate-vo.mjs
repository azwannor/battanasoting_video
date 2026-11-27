import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

/**
 * Generic VoiceStudio VO generator + ffprobe duration manifest builder.
 *
 * Usage:
 *   VOICESTUDIO_PROFILE_ID=<your-profile-id> node scripts/generate-vo.mjs
 */

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const REMOTION_ROOT = path.join(REPO_ROOT, "remotion-starter");
const VO_DIR = path.join(REMOTION_ROOT, "public", "vo");
const OUT_MANIFEST = path.join(REMOTION_ROOT, "src", "vo-manifest.json");

const VOICESTUDIO_URL = process.env.VOICESTUDIO_URL ?? "http://localhost:3900";
const PROFILE_ID = process.env.VOICESTUDIO_PROFILE_ID ?? "";
const LANGUAGE = process.env.VOICESTUDIO_LANG ?? "Indonesian";
const SPEED = process.env.VOICESTUDIO_SPEED ?? "1.05";
const NUM_STEP = process.env.VOICESTUDIO_STEPS ?? "48";
const SEED = process.env.VOICESTUDIO_SEED ?? "42";

const SEGMENTS = [
  {
    id: "01_hook",
    spokenText: "Video apa pun sekarang bisa kamu bedah per frame... gratis!",
    caption: "Bedah video apa pun per frame secara gratis!",
  },
  {
    id: "02_problem",
    spokenText: "Sering bingung bikin motion grafik yang ritmenya pas dari awal sampai akhir?",
    caption: "Bingung menjaga pacing motion video biar enak ditonton?",
  },
  {
    id: "03_timeline",
    spokenText: "Semua cut, beat musik, sampai posisi sound effect tinggal diekstrak langsung ke timeline kode.",
    caption: "Cut @frame, beat musik, & micro-SFX langsung terstruktur.",
  },
  {
    id: "04_cta",
    spokenText: "Coba langsung starter kit ini pakai aset aplikasi kamu sendiri!",
    caption: "Bikin ulang pakai aset aplikasimu di Remotion!",
  },
];

function resolveFfprobe() {
  const bundled = path.join(REMOTION_ROOT, "node_modules", "@remotion", "compositor-darwin-arm64");
  const bundledBin = path.join(bundled, "ffprobe");
  if (fs.existsSync(bundledBin)) {
    return { bin: bundledBin, env: { ...process.env, DYLD_LIBRARY_PATH: bundled } };
  }
  return { bin: "ffprobe", env: process.env };
}

function generateSegment(seg, outWav) {
  execFileSync(
    "curl",
    [
      "-sS",
      "-f",
      "--max-time",
      "600",
      "-X",
      "POST",
      `${VOICESTUDIO_URL}/generate`,
      "-F",
      `text=${seg.spokenText}`,
      "-F",
      `language=${LANGUAGE}`,
      "-F",
      `profile_id=${PROFILE_ID}`,
      "-F",
      `speed=${SPEED}`,
      "-F",
      `num_step=${NUM_STEP}`,
      "-F",
      `seed=${SEED}`,
      "-o",
      outWav,
    ],
    { stdio: "pipe" }
  );
}

function getDuration(wavPath, probe) {
  const raw = execFileSync(
    probe.bin,
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", wavPath],
    { encoding: "utf8", env: probe.env }
  ).trim();
  return Number(parseFloat(raw).toFixed(2));
}

async function main() {
  if (!PROFILE_ID) {
    console.error("Missing VOICESTUDIO_PROFILE_ID env var. Check available profiles via: curl -s http://localhost:3900/profiles");
    process.exit(1);
  }

  fs.mkdirSync(VO_DIR, { recursive: true });
  const probe = resolveFfprobe();
  const force = process.argv.includes("--force");
  const manifest = [];
  let totalSec = 0;

  for (const seg of SEGMENTS) {
    const outWav = path.join(VO_DIR, `${seg.id}.wav`);
    if (fs.existsSync(outWav) && !force) {
      console.log(`Reusing: ${seg.id}.wav`);
    } else {
      console.log(`Generating via VoiceStudio: ${seg.id}...`);
      generateSegment(seg, outWav);
    }
    const durationSec = getDuration(outWav, probe);
    totalSec += durationSec;
    manifest.push({
      id: seg.id,
      file: `vo/${seg.id}.wav`,
      durationSec,
      caption: seg.caption,
      spokenText: seg.spokenText,
    });
    console.log(`  -> ${seg.id}: ${durationSec}s`);
  }

  fs.writeFileSync(
    OUT_MANIFEST,
    JSON.stringify(
      {
        engine: "voicestudio/omnivoice",
        profileId: PROFILE_ID,
        language: LANGUAGE,
        speed: SPEED,
        numStep: NUM_STEP,
        seed: SEED,
        totalVoSec: Number(totalSec.toFixed(2)),
        segments: manifest,
      },
      null,
      2
    )
  );
  console.log(`Done! Total VO duration: ${totalSec.toFixed(2)}s -> ${OUT_MANIFEST}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
