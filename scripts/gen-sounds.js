/**
 * Generates the game's original sound effects as small mono WAV files in assets/sounds.
 * Run: node scripts/gen-sounds.js
 */
const fs = require('fs');
const path = require('path');

const RATE = 22050;
const out = path.join(__dirname, '..', 'assets', 'sounds');
fs.mkdirSync(out, { recursive: true });

let seed = 12345;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

function buffer(seconds) {
  return new Float32Array(Math.ceil(seconds * RATE));
}

/** A short damped resonance: the knock of wood or bone on cloth. */
function knock(buf, at, freq, amp, decay) {
  const start = Math.floor(at * RATE);
  for (let i = 0; start + i < buf.length; i++) {
    const t = i / RATE;
    const env = Math.exp(-t / decay);
    if (env < 0.001) break;
    const noise = i < RATE * 0.004 ? (rand() * 2 - 1) * 0.6 : 0;
    buf[start + i] +=
      amp * env * (Math.sin(2 * Math.PI * freq * t) + 0.4 * Math.sin(2 * Math.PI * freq * 2.7 * t) + noise);
  }
}

/** A bell-like tone with a few inharmonic partials. */
function bell(buf, at, freq, amp, decay) {
  const start = Math.floor(at * RATE);
  const partials = [
    [1, 1],
    [2.0, 0.5],
    [3.01, 0.25],
    [4.2, 0.12],
  ];
  for (let i = 0; start + i < buf.length; i++) {
    const t = i / RATE;
    const env = Math.exp(-t / decay) * Math.min(1, t / 0.005);
    if (t > 0.01 && env < 0.001) break;
    let v = 0;
    for (const [m, a] of partials) v += a * Math.sin(2 * Math.PI * freq * m * t);
    buf[start + i] += amp * env * v;
  }
}

function sweep(buf, at, f0, f1, dur, amp) {
  const start = Math.floor(at * RATE);
  let phase = 0;
  for (let i = 0; i < dur * RATE && start + i < buf.length; i++) {
    const t = i / RATE;
    const f = f0 + (f1 - f0) * (t / dur);
    phase += (2 * Math.PI * f) / RATE;
    const env = Math.exp(-t / (dur / 3)) * Math.min(1, t / 0.003);
    buf[start + i] += amp * env * (Math.sin(phase) + 0.3 * (rand() * 2 - 1) * Math.exp(-t / 0.02));
  }
}

function write(name, buf) {
  let peak = 0;
  for (const v of buf) peak = Math.max(peak, Math.abs(v));
  const gain = peak > 0 ? 0.85 / peak : 1;
  const data = Buffer.alloc(buf.length * 2);
  buf.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * gain)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(out, `${name}.wav`), Buffer.concat([h, data]));
  console.log(`${name}.wav  ${(buf.length / RATE).toFixed(2)}s`);
}

// Long dice tumbling on cloth.
{
  const b = buffer(0.75);
  let t = 0;
  for (let i = 0; i < 9; i++) {
    t += 0.03 + rand() * 0.07;
    knock(b, t, 380 + rand() * 260, 1 - i * 0.07, 0.025);
  }
  write('dice', b);
}

// Cowrie shells: lighter, brighter clicks.
{
  const b = buffer(0.7);
  let t = 0;
  for (let i = 0; i < 16; i++) {
    t += 0.015 + rand() * 0.04;
    knock(b, t, 1800 + rand() * 1400, 0.8 - i * 0.03, 0.008);
  }
  write('shells', b);
}

// A piece stepping one square.
{
  const b = buffer(0.12);
  knock(b, 0, 520, 1, 0.02);
  write('step', b);
}

// Capture: a heavy knock and a falling tone.
{
  const b = buffer(0.6);
  knock(b, 0, 140, 1, 0.08);
  sweep(b, 0.02, 420, 90, 0.45, 0.8);
  write('capture', b);
}

// A piece reaching home.
{
  const b = buffer(0.9);
  bell(b, 0, 784, 0.7, 0.25);
  bell(b, 0.12, 1175, 0.6, 0.35);
  write('home', b);
}

// Extra throw.
{
  const b = buffer(0.35);
  bell(b, 0, 988, 0.5, 0.08);
  bell(b, 0.08, 1319, 0.5, 0.12);
  write('bonus', b);
}

// Victory: a rising raga-like phrase (Sa Re Ga Pa Sa').
{
  const b = buffer(2.0);
  const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => bell(b, i * 0.16, f, 0.6, i === notes.length - 1 ? 0.7 : 0.25));
  bell(b, 0.8, 523.25, 0.35, 0.8);
  write('win', b);
}

// Losing a challenge.
{
  const b = buffer(1.0);
  [392, 349.23, 311.13].forEach((f, i) => bell(b, i * 0.2, f, 0.5, 0.3));
  write('lose', b);
}

// No legal move: a soft double tap.
{
  const b = buffer(0.3);
  knock(b, 0, 260, 0.6, 0.03);
  knock(b, 0.12, 220, 0.5, 0.03);
  write('pass', b);
}

// UI tap.
{
  const b = buffer(0.06);
  knock(b, 0, 1200, 0.5, 0.006);
  write('tap', b);
}

/** Karplus-Strong plucked string: a warm sitar-like note. */
function pluck(buf, at, freq, amp, decay = 0.996) {
  const start = Math.floor(at * RATE);
  const period = Math.max(2, Math.round(RATE / freq));
  const ring = new Float32Array(period).map(() => rand() * 2 - 1);
  let idx = 0;
  for (let i = 0; start + i < buf.length && i < RATE * 3.5; i++) {
    const next = (idx + 1) % period;
    const v = ring[idx];
    ring[idx] = decay * 0.5 * (ring[idx] + ring[next]);
    idx = next;
    buf[start + i] += amp * v;
  }
}

// Background music: tanpura-style drone with a gentle melody in Raag Bhupali (Sa Re Ga Pa Dha). Loops seamlessly.
{
  const LEN = 24;
  const b = buffer(LEN);
  const SA = 146.83; // D3
  const beat = 0.75;
  const drone = [SA * 1.5, SA * 2, SA * 2, SA];
  for (let t = 0, i = 0; t < LEN - 2; t += beat, i++) pluck(b, t, drone[i % 4], 0.35, 0.998);
  const scale = { S: 2, R: 2 * 1.125, G: 2 * 1.25, P: 2 * 1.5, D: 2 * 1.6875, s: 4, r: 4 * 1.125 };
  const phrase = 'S R G - P G R - G P D - s D P - G P D s r s D P - G R S - - - - D P G R G - - - - S R G P G - - - - - - - -';
  phrase.split(' ').forEach((n, i) => {
    if (n !== '-') pluck(b, 0.375 + i * (beat / 2), SA * scale[n], 0.5, 0.995);
  });
  // Fade the last second into the first so the loop has no click.
  const fade = RATE;
  for (let i = 0; i < fade; i++) {
    const k = i / fade;
    b[b.length - fade + i] = b[b.length - fade + i] * (1 - k) + b[i] * k * 0.0;
  }
  for (let i = 0; i < 200; i++) b[i] *= i / 200;
  write('music', b);
}
