/**
 * @file render-techlab.mjs
 * `pnpm render:techlab` — renders the music-only Tech Lab video (composition
 * "TechLabDemo") with the INSTALLED Chrome/Edge, then finishes it with
 * Remotion's bundled ffmpeg: loudness −14 LUFS, AAC 48 kHz, metadata removed.
 * No narration and no captions, so there is no .srt.
 *
 * Output (git-ignored) in out/: techlab-demo-4x5.mp4 · techlab-cover.png
 *
 * Run `pnpm capture` and `pnpm music:techlab` first (or `pnpm video:techlab`).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { findBrowser } from '../../../scripts/e2e/browser.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
const OUT = join(ROOT, 'out');
const COMPOSITION = 'TechLabDemo';

/** Remotion ships ffmpeg/ffprobe inside its platform "compositor" package (as in render.mjs). */
function remotionBinary(name) {
  const fromRenderer = createRequire(createRequire(import.meta.url).resolve('@remotion/renderer'));
  const platform = {
    'win32-x64': 'win32-x64-msvc',
    'linux-x64': 'linux-x64-gnu',
    'linux-arm64': 'linux-arm64-gnu',
    'darwin-x64': 'darwin-x64',
    'darwin-arm64': 'darwin-arm64',
  }[`${process.platform}-${process.arch}`];
  if (!platform) throw new Error(`No Remotion compositor for ${process.platform}-${process.arch}`);
  const dir = dirname(fromRenderer.resolve(`@remotion/compositor-${platform}/package.json`));
  return join(dir, process.platform === 'win32' ? `${name}.exe` : name);
}

// 1. Inputs.
const timing = JSON.parse(readFileSync(join(ROOT, 'src', 'techlab.json'), 'utf8'));
for (const shot of ['hero', 'react', 'angular', 'vue']) {
  if (!existsSync(join(PUBLIC, 'generated', 'captures', `${shot}.png`))) {
    throw new Error(`Missing capture ${shot}.png — run \`pnpm capture\` first.`);
  }
}
if (!existsSync(join(PUBLIC, 'generated', 'music-techlab.wav'))) {
  throw new Error('No music yet — run `pnpm music:techlab` first.');
}
const inputProps = { timing, music: 'generated/music-techlab.wav' };

// 2. Bundle and render with the installed browser.
mkdirSync(OUT, { recursive: true });
const browserExecutable = findBrowser();
const chromeMode = 'chrome-for-testing'; // = new headless mode of a normal Chrome/Edge
const serveUrl = await bundle({ entryPoint: join(ROOT, 'src', 'index.ts'), publicDir: PUBLIC });
const composition = await selectComposition({
  serveUrl,
  id: COMPOSITION,
  inputProps,
  browserExecutable,
  chromeMode,
});
console.log(
  `[render:techlab] ${(composition.durationInFrames / composition.fps).toFixed(1)} s at ${composition.fps} fps`,
);

const raw = join(OUT, 'techlab-raw.mp4');
let lastPercent = -10;
await renderMedia({
  composition,
  serveUrl,
  inputProps,
  codec: 'h264',
  crf: 18,
  pixelFormat: 'yuv420p',
  colorSpace: 'bt709',
  audioCodec: 'aac',
  audioBitrate: '192k',
  outputLocation: raw,
  browserExecutable,
  chromeMode,
  overwrite: true,
  onProgress: ({ progress }) => {
    const percent = Math.floor(progress * 100);
    if (percent >= lastPercent + 10) {
      lastPercent = percent;
      console.log(`[render:techlab] ${percent}%`);
    }
  },
});

// 3. Cover image: the intro, fully visible.
await renderStill({
  composition,
  serveUrl,
  inputProps,
  output: join(OUT, 'techlab-cover.png'),
  frame: Math.round(timing.introSeconds * timing.fps) - 15,
  browserExecutable,
  chromeMode,
  overwrite: true,
});

// 4. Loudness −14 LUFS, AAC 48 kHz, no metadata, fast start for streaming.
const final = join(OUT, 'techlab-demo-4x5.mp4');
execFileSync(
  remotionBinary('ffmpeg'),
  [
    '-y',
    '-hide_banner',
    '-loglevel',
    'error',
    '-i',
    raw,
    '-map',
    '0:v:0',
    '-map',
    '0:a:0',
    '-c:v',
    'copy',
    '-af',
    'loudnorm=I=-14:TP=-1.5:LRA=11',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    '48000',
    '-map_metadata',
    '-1',
    '-map_chapters',
    '-1',
    '-metadata:s:v',
    'handler_name=',
    '-metadata:s:a',
    'handler_name=',
    '-movflags',
    '+faststart',
    final,
  ],
  { stdio: 'inherit' },
);
rmSync(raw);

// 5. Summary from ffprobe.
const probe = JSON.parse(
  execFileSync(
    remotionBinary('ffprobe'),
    ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', final],
    { encoding: 'utf8' },
  ),
);
const video = probe.streams.find((stream) => stream.codec_type === 'video');
const audio = probe.streams.find((stream) => stream.codec_type === 'audio');
console.log(
  `[render:techlab] done: ${final}\n` +
    `  ${video?.width}×${video?.height} ${video?.codec_name} · audio ${audio?.codec_name} ${audio?.sample_rate} Hz · ` +
    `${Number(probe.format.duration).toFixed(1)} s · ${(statSync(final).size / 1024 / 1024).toFixed(1)} MB`,
);
