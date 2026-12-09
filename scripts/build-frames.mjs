#!/usr/bin/env node
// Builds the scroll-scrubbed library frame sequences from the raw source video.
//
//   npm run frames                  # uses ./Final.mp4, ./raw-video/Final.mp4 or ./raw-video/Final-1600.mp4
//   npm run frames -- path/to.mp4   # explicit source
//
// The source video is split into 7 equal scenes (duration / 7). Each scene is
// exported as WebP stills for desktop (public/frames/scene-N) and mobile
// (public/frames-m/scene-N), and frame counts are written to
// lib/frames.generated.ts. The source video itself is never served.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SCENES = 7;
const EXPECTED_MIN = 66;
const EXPECTED_MAX = 74;
const QUALITY = 70;

const PROFILES = [
  { key: "desktop", dir: "public/frames", publicPath: "/frames", fps: 12, width: 1600 },
  { key: "mobile", dir: "public/frames-m", publicPath: "/frames-m", fps: 8, width: 960 },
];

function run(cmd, args) {
  const res = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 26 });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")}\n${res.stderr}`);
  }
  return res.stdout.trim();
}

function hasTool(name) {
  const res = spawnSync(name, ["-version"], { encoding: "utf8" });
  return !res.error && res.status === 0;
}

if (!hasTool("ffmpeg") || !hasTool("ffprobe")) {
  console.error(
    [
      "ffmpeg/ffprobe not found.",
      "Install it, then re-run `npm run frames`:",
      "  macOS:          brew install ffmpeg",
      "  Ubuntu/Debian:  sudo apt-get install ffmpeg",
      "  Windows:        winget install Gyan.FFmpeg",
    ].join("\n")
  );
  process.exit(1);
}

if (!run("ffmpeg", ["-hide_banner", "-encoders"]).includes("libwebp")) {
  console.error(
    [
      "This ffmpeg build has no WebP encoder (libwebp).",
      "Install a build with libwebp (e.g. `brew reinstall ffmpeg` on a Homebrew build that",
      "lists libwebp under `ffmpeg -encoders`), or run this script on a machine that has it.",
    ].join("\n")
  );
  process.exit(1);
}

const candidates = [process.argv[2], "Final.mp4", "raw-video/Final.mp4", "raw-video/Final-1600.mp4"].filter(Boolean);
const source = candidates.map((p) => path.resolve(ROOT, p)).find((p) => fs.existsSync(p)) ?? null;

let duration;
let placeholder = false;
if (source) {
  duration = parseFloat(
    run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", source])
  );
  if (!Number.isFinite(duration) || duration <= 0) {
    console.error(`Could not read a duration from ${source}`);
    process.exit(1);
  }
} else {
  placeholder = true;
  duration = 70;
  console.warn("\n!! Final.mp4 not found — generating neutral placeholder frames.\n");
}

const sceneDuration = duration / SCENES;
const timingOff = !placeholder && (duration < EXPECTED_MIN || duration > EXPECTED_MAX);
if (timingOff) {
  console.warn(
    `\n!! TIMING OFF: source is ${duration.toFixed(2)}s (expected ~70s). ` +
      `Using equal sevenths of ${sceneDuration.toFixed(2)}s per scene.\n`
  );
}

function probeSize(file) {
  const out = run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", file]);
  const [w, h] = out.split(",").map(Number);
  return { width: w, height: h };
}

const result = {};
for (const profile of PROFILES) {
  const counts = [];
  let size = { width: profile.width, height: Math.round((profile.width * 9) / 16 / 2) * 2 };
  for (let n = 1; n <= SCENES; n++) {
    const outDir = path.join(ROOT, profile.dir, `scene-${n}`);
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });
    const start = (n - 1) * sceneDuration;
    const pattern = path.join(outDir, "%04d.webp");
    const encode = ["-an", "-c:v", "libwebp", "-quality", String(QUALITY), "-compression_level", "5", "-preset", "picture", pattern];
    const args = placeholder
      ? [
          "-v", "error", "-y",
          "-f", "lavfi",
          "-i", `color=c=0x2A241C:s=${size.width}x${size.height}:d=${sceneDuration}:r=${profile.fps}`,
          "-vf", `vignette=PI/4,drawbox=x=0:y=ih*${(n - 1) / SCENES}:w=iw:h=2:color=0xC9A84C@0.5:t=fill`,
          ...encode,
        ]
      : [
          "-v", "error", "-y",
          "-ss", start.toFixed(3),
          "-t", sceneDuration.toFixed(3),
          "-i", source,
          "-vf", `fps=${profile.fps},scale=${profile.width}:-2:flags=lanczos`,
          ...encode,
        ];
    process.stdout.write(`${profile.key} scene ${n}/${SCENES} … `);
    run("ffmpeg", args);
    const files = fs.readdirSync(outDir).filter((f) => f.endsWith(".webp")).sort();
    counts.push(files.length);
    if (files.length) size = probeSize(path.join(outDir, files[0]));
    const bytes = files.reduce((s, f) => s + fs.statSync(path.join(outDir, f)).size, 0);
    console.log(`${files.length} frames, ${(bytes / 1024 / 1024).toFixed(2)} MB`);
  }
  result[profile.key] = { basePath: profile.publicPath, fps: profile.fps, ...size, counts };
}

const banner = "// AUTO-GENERATED by scripts/build-frames.mjs — do not edit by hand.\n";
const ts =
  banner +
  `export const FRAMES_META = ${JSON.stringify(
    {
      source: placeholder ? null : path.relative(ROOT, source),
      placeholder,
      durationSeconds: Number(duration.toFixed(3)),
      sceneSeconds: Number(sceneDuration.toFixed(3)),
      timingOff,
    },
    null,
    2
  )} as const;\n\n` +
  `export const DESKTOP_FRAMES = ${JSON.stringify(result.desktop, null, 2)} as const;\n\n` +
  `export const MOBILE_FRAMES = ${JSON.stringify(result.mobile, null, 2)} as const;\n`;

fs.writeFileSync(path.join(ROOT, "lib/frames.generated.ts"), ts);
console.log("\nWrote lib/frames.generated.ts");
console.log(`desktop counts: ${result.desktop.counts.join(", ")}`);
console.log(`mobile counts:  ${result.mobile.counts.join(", ")}`);
if (timingOff) console.warn(`!! TIMING OFF: ${duration.toFixed(2)}s source, expected ~70s.`);
