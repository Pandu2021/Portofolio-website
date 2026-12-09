/**
 * @file music-techlab.mjs
 * `pnpm music:techlab` — the music for the music-only Tech Lab video, generated
 * entirely from code (oscillators and seeded noise: no samples, no loops, no
 * third-party recordings, so nobody else holds a copyright on it).
 *
 * A light, upbeat track at the tempo in src/techlab.json (120 BPM: one bar =
 * 2 s, so every scene change lands on a downbeat):
 *   intro  — warm pad + plucked arpeggio
 *   labs   — + soft four-on-the-floor kick, off-beat bass, hi-hats; claps from
 *            the second lab on; a short noise swell leads into every new scene
 *   outro  — drums out, resolves on C major, fades out
 * Chords (one per bar): Am → F → C → G … so the first lab starts on C.
 *
 * Output: public/generated/music-techlab.wav (48 kHz stereo, 16-bit).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAMPLE_RATE = 48_000;

const timing = JSON.parse(readFileSync(join(ROOT, 'src', 'techlab.json'), 'utf8'));
const showcase = JSON.parse(
  readFileSync(
    join(ROOT, '..', '..', 'packages', 'content', 'src', 'data', 'showcase.json'),
    'utf8',
  ),
);
const labCount = showcase.length;

const BEAT = 60 / timing.bpm;
const BAR = BEAT * 4;
const introEnd = timing.introSeconds;
const labsEnd = introEnd + labCount * timing.labSeconds;
const seconds = labsEnd + timing.outroSeconds;
/** Scene boundaries (where each lab and the outro start). */
const boundaries = Array.from({ length: labCount + 1 }, (_, i) => introEnd + i * timing.labSeconds);

/* ------------------------------------------------------------------ helpers */

const midi = (note) => 440 * 2 ** ((note - 69) / 12);
const frames = Math.ceil(seconds * SAMPLE_RATE);
const left = new Float32Array(frames);
const right = new Float32Array(frames);

/** Seeded PRNG (mulberry32): the same file on every run. */
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}
const noise = random(2026);

/**
 * Adds a sound to the mix. `voice(t)` returns the mono sample at t seconds
 * after `start`; `pan` is −1 (left) … 1 (right), equal-power.
 */
function add(start, length, voice, gain, pan = 0) {
  const angle = ((pan + 1) * Math.PI) / 4;
  const gl = Math.cos(angle) * gain;
  const gr = Math.sin(angle) * gain;
  const from = Math.max(0, Math.round(start * SAMPLE_RATE));
  const to = Math.min(frames, Math.round((start + length) * SAMPLE_RATE));
  for (let i = from; i < to; i++) {
    const value = voice(i / SAMPLE_RATE - start);
    left[i] += value * gl;
    right[i] += value * gr;
  }
}

/* ------------------------------------------------------------------- music */

// [pad voicing, arpeggio notes, bass note] — MIDI numbers.
const CHORDS = {
  Am: [[57, 60, 64, 71], [69, 72, 76, 81], 33],
  F: [[57, 60, 65, 67], [69, 72, 77, 81], 29],
  C: [[60, 64, 67, 74], [72, 76, 79, 84], 36],
  G: [[59, 62, 67, 71], [71, 74, 79, 83], 31],
};
const PROGRESSION = ['Am', 'F', 'C', 'G'];
const bars = Math.round(seconds / BAR);
const chordAt = (bar) =>
  CHORDS[bar === bars - 1 ? 'C' : (PROGRESSION[bar % PROGRESSION.length] ?? 'C')];

const inLabs = (t) => t >= introEnd - 1e-6 && t < labsEnd - 1e-6;

for (let bar = 0; bar < bars; bar++) {
  const start = bar * BAR;
  const last = bar === bars - 1;
  const [pad, arp, bass] = chordAt(bar);

  // Pad: two slightly detuned sines per note, slow attack, overlapping release.
  const padLength = last ? BAR + 1 : BAR + 0.6;
  pad.forEach((note, n) => {
    const f = midi(note);
    add(
      start,
      padLength,
      (t) => {
        const attack = Math.min(1, t / 0.35);
        const release = Math.min(1, (padLength - t) / 0.6);
        const tone =
          Math.sin(2 * Math.PI * f * t) * 0.6 +
          Math.sin(2 * Math.PI * f * 1.004 * t + n) * 0.4 +
          Math.sin(4 * Math.PI * f * t) * 0.08;
        return tone * attack * release;
      },
      0.05,
      n % 2 === 0 ? -0.35 : 0.35,
    );
  });

  // Arpeggio: eighth notes, plucked, with one dotted-eighth echo on the other side.
  if (!last) {
    const pattern = [0, 2, 1, 3, 2, 1, 3, 2];
    pattern.forEach((step, k) => {
      const f = midi(arp[step] ?? arp[0]);
      const onset = start + (k * BEAT) / 2;
      const pluck = (t) => {
        const env = Math.exp(-t / 0.22) * Math.min(1, t / 0.004);
        return (
          (Math.sin(2 * Math.PI * f * t) +
            0.35 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t / 0.08) +
            0.12 * Math.sin(6 * Math.PI * f * t) * Math.exp(-t / 0.05)) *
          env
        );
      };
      const pan = k % 2 === 0 ? -0.25 : 0.25;
      add(onset, 1.2, pluck, 0.09, pan);
      add(onset + BEAT * 0.75, 1.2, pluck, 0.03, -pan);
    });
  } else {
    // Final bar: one soft chord strum, then silence.
    arp.forEach((note, k) => {
      const f = midi(note);
      add(
        start + k * 0.06,
        2.6,
        (t) => Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 0.7) * Math.min(1, t / 0.004),
        0.07,
        (k / (arp.length - 1)) * 0.6 - 0.3,
      );
    });
  }

  // Rhythm section, only while the Tech Lab scenes play.
  for (let beat = 0; beat < 4; beat++) {
    const t0 = start + beat * BEAT;
    if (!inLabs(t0)) continue;

    // Kick: soft sine thump with a quick pitch drop.
    add(
      t0,
      0.4,
      (t) => {
        const phase = 2 * Math.PI * (45 * t + 75 * 0.03 * (1 - Math.exp(-t / 0.03)));
        return Math.sin(phase) * Math.exp(-t / 0.16);
      },
      0.3,
    );

    // Bass on the off-beat ("and"), with a few harmonics so phones can hear it.
    const fb = midi(bass);
    add(
      t0 + BEAT / 2,
      0.45,
      (t) => {
        const env = Math.min(1, t / 0.01) * Math.min(1, (0.45 - t) / 0.08);
        const tone =
          Math.sin(2 * Math.PI * fb * t) +
          0.45 * Math.sin(4 * Math.PI * fb * t) +
          0.2 * Math.sin(6 * Math.PI * fb * t);
        return Math.tanh(tone * 1.2) * env;
      },
      0.2,
    );

    // Closed hi-hat on the off-beat: differentiated noise, very short.
    let previous = 0;
    add(
      t0 + BEAT / 2,
      0.08,
      (t) => {
        const n = noise() * 2 - 1;
        const high = n - previous;
        previous = n;
        return high * Math.exp(-t / 0.022);
      },
      0.06,
      0.3,
    );

    // Clap on beats 2 and 4, from the second lab on.
    if ((beat === 1 || beat === 3) && t0 >= introEnd + timing.labSeconds - 1e-6) {
      let low = 0;
      add(
        t0,
        0.3,
        (t) => {
          const n = noise() * 2 - 1;
          low += 0.35 * (n - low);
          const bursts = t < 0.03 ? 0.6 + 0.4 * Math.cos((t / 0.01) * 2 * Math.PI) : 1;
          return (n - low) * bursts * Math.exp(-t / 0.09);
        },
        0.11,
        -0.1,
      );
    }
  }
}

// Swell into every new scene: noise through a one-pole low-pass that opens up.
for (const boundary of boundaries) {
  const length = BAR / 2;
  let low = 0;
  add(
    boundary - length,
    length,
    (t) => {
      const p = t / length;
      const cutoff = 300 + 5_700 * p * p;
      const k = 1 - Math.exp((-2 * Math.PI * cutoff) / SAMPLE_RATE);
      low += k * (noise() * 2 - 1 - low);
      return low * p * p;
    },
    0.16,
  );
}

/* ------------------------------------------------------------------- master */

// Soft clip (no harsh peaks), fade in 0.8 s and fade out 2.5 s.
let peak = 0;
for (let i = 0; i < frames; i++) {
  const t = i / SAMPLE_RATE;
  const fade = Math.min(1, t / 0.8, (seconds - t) / 2.5);
  left[i] = Math.tanh(left[i] * 1.1) * fade;
  right[i] = Math.tanh(right[i] * 1.1) * fade;
  peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
}

// Normalise to −3 dBFS peak; the render sets the final loudness (−14 LUFS).
const gain = 10 ** (-3 / 20) / peak;
const data = Buffer.alloc(frames * 4);
for (let i = 0; i < frames; i++) {
  data.writeInt16LE(Math.round(left[i] * gain * 32_767), i * 4);
  data.writeInt16LE(Math.round(right[i] * gain * 32_767), i * 4 + 2);
}

const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVE', 8);
header.write('fmt ', 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(2, 22); // stereo
header.writeUInt32LE(SAMPLE_RATE, 24);
header.writeUInt32LE(SAMPLE_RATE * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(data.length, 40);

const out = join(ROOT, 'public', 'generated', 'music-techlab.wav');
writeFileSync(out, Buffer.concat([header, data]));
console.log(
  `[music:techlab] ${seconds.toFixed(1)} s, ${timing.bpm} BPM, ${labCount} labs → ${out}`,
);
