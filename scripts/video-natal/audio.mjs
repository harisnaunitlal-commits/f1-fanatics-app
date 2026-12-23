// Original soundtrack of the Christmas video, synthesised from scratch (no samples, no copyrighted music):
// start-light beeps, an engine roar, plucks for each province, whooshes, bells and a soft pad.
//   node scripts/video-natal/audio.mjs <out.wav>
// Timings mirror docs/video-natal/video.html.
import fs from 'node:fs'

const SR = 44100, TOTAL = 40
const N = SR * TOTAL
const L = new Float32Array(N), R = new Float32Array(N)
const TAU = Math.PI * 2
let seed = 1234567
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 * 2 - 1 }
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))

// add a mono voice: fn(t) for t in [0, dur), with pan -1..1 (number or function of progress)
function add(t0, dur, fn, vol = 1, pan = 0) {
  const i0 = Math.floor(t0 * SR), n = Math.floor(dur * SR)
  for (let i = 0; i < n; i++) {
    const j = i0 + i
    if (j < 0 || j >= N) continue
    const t = i / SR
    const p = typeof pan === 'function' ? pan(i / n) : pan
    const s = fn(t, i / n) * vol
    L[j] += s * Math.sqrt((1 - p) / 2)
    R[j] += s * Math.sqrt((1 + p) / 2)
  }
}
const ar = (t, dur, a = 0.005, r = 0.06) => Math.min(1, t / a) * Math.min(1, (dur - t) / r)

const beep = (t0, f = 880) => add(t0, 0.2, t => (Math.sin(TAU * f * t) * 0.7 + Math.sin(TAU * 2 * f * t) * 0.15) * ar(t, 0.2, 0.004, 0.07), 0.34)
const bell = (t0, f, vol = 0.22, pan = 0) => add(t0, 3.2, t => {
  const P = [[1, 1, 1.5], [2.0, 0.45, 2.4], [2.76, 0.32, 3.4], [4.07, 0.18, 4.6], [5.4, 0.1, 6]]
  let s = 0
  for (const [m, a, d] of P) s += Math.sin(TAU * f * m * t) * a * Math.exp(-t * d)
  return s * Math.min(1, t / 0.003)
}, vol, pan)
const pluck = (t0, f, vol = 0.3, pan = 0) => add(t0, 0.9, t => (Math.sin(TAU * f * t) * Math.exp(-t * 7) + 0.35 * Math.sin(TAU * 3 * f * t) * Math.exp(-t * 16) + 0.15 * Math.sin(TAU * 5 * f * t) * Math.exp(-t * 26)) * Math.min(1, t / 0.002), vol, pan)
const kick = (t0, vol = 0.5) => { let ph = 0; add(t0, 0.35, t => { ph += TAU * (46 + 90 * Math.exp(-t * 32)) / SR; return Math.sin(ph) * Math.exp(-t * 11) }, vol) }
const boom = (t0, vol = 0.6) => { let ph = 0; add(t0, 1.6, t => { ph += TAU * (38 + 70 * Math.exp(-t * 5)) / SR; return Math.sin(ph) * Math.exp(-t * 2.6) * Math.min(1, t / 0.004) }, vol) }

// band-passed noise sweep
function whoosh(t0, dur = 0.9, vol = 0.3, from = -0.7, to = 0.7, f0 = 400, f1 = 3200) {
  let low = 0, band = 0
  add(t0, dur, (t, p) => {
    const fc = f0 + (f1 - f0) * Math.sin(Math.PI * p) // up and back down
    const f = 2 * Math.sin(Math.PI * fc / SR), q = 0.45
    const x = rnd()
    low += f * band; const high = x - low - q * band; band += f * high
    return band * Math.pow(Math.sin(Math.PI * p), 2)
  }, vol, p => from + (to - from) * p)
}
function swell(t0, dur = 0.8, vol = 0.2) { // cymbal-like rise
  let prev = 0
  add(t0, dur + 1.2, (t) => { const x = rnd(); const hp = x - prev; prev = x; const e = t < dur ? Math.pow(t / dur, 2.4) : Math.exp(-(t - dur) * 3.2); return hp * e }, vol)
}
// a racing engine passing by: harmonic stack on a rising pitch with two up-shifts, soft-clipped and low-passed
function engine(t0, dur, f0, f1, vol = 0.34, from = -0.6, to = 0.8) {
  let ph = 0, lp = 0, nlp = 0
  add(t0, dur, (t, p) => {
    const gear = p < 0.42 ? p / 0.42 : p < 0.72 ? (p - 0.42) / 0.30 : (p - 0.72) / 0.28
    const base = p < 0.42 ? f0 : p < 0.72 ? f0 * 1.28 : f0 * 1.55
    const top = p < 0.42 ? f1 * 0.72 : p < 0.72 ? f1 * 0.88 : f1
    const f = base + (top - base) * Math.pow(gear, 0.8)
    ph += TAU * f / SR
    let s = 0
    for (let k = 1; k <= 12; k++) s += Math.sin(k * ph + k * 0.7) / Math.pow(k, 0.72)
    s *= 0.5 * (1 + 0.28 * Math.sin(ph * 0.5))
    nlp += 0.05 * (rnd() - nlp)
    s = Math.tanh(1.7 * s + nlp * 2.2)
    lp += 0.34 * (s - lp) // gentle low-pass
    const e = Math.min(1, t / 0.12) * (p < 0.6 ? 1 : Math.pow(1 - (p - 0.6) / 0.4, 1.6))
    return lp * e
  }, vol, p => from + (to - from) * p)
}
const pad = (t0, dur, notes, vol = 0.05) => notes.forEach((f, k) => add(t0, dur + 1.4, (t) => {
  const e = Math.min(1, t / 1.3) * Math.min(1, Math.max(0, (dur + 1.4 - t) / 1.4))
  return (Math.sin(TAU * f * t) + Math.sin(TAU * f * 1.004 * t + 1) + 0.35 * Math.sin(TAU * 2 * f * t + 0.6 * Math.sin(TAU * 0.3 * t))) * e
}, vol, (k % 2 ? 0.35 : -0.35)))
const jingle = (t0, vol = 0.05, pan = 0) => add(t0, 0.22, t => {
  let s = 0
  for (const f of [2637, 3136, 3951, 4699, 5274, 6272]) s += Math.sin(TAU * f * t + f)
  return (s / 6 + rnd() * 0.25) * Math.exp(-t * 26)
}, vol, pan)
const stab = (t0, notes, vol = 0.07) => notes.forEach((f, k) => { let lp = 0; add(t0, 1.6, t => { let s = 0; for (let h = 1; h <= 8; h++) s += Math.sin(TAU * f * h * t) / h; lp += 0.22 * (s - lp); return lp * Math.min(1, t / 0.03) * Math.exp(-t * 2.4) }, vol, k % 2 ? 0.3 : -0.3) })

const n = { C3: 130.81, G3: 196, A3: 220, F3: 174.61, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G6: 1568 }

// ── 1 · lights ──
;[0.7, 1.3, 1.9, 2.5, 3.1].forEach(t => beep(t))
boom(3.9, 0.7); whoosh(3.86, 1.1, 0.22, 0, 0, 200, 2400)
engine(3.9, 2.6, 85, 330, 0.3)

// ── 2 · the grid: one note per province, climbing ──
const scale = [n.C4, n.D4, n.E4, n.G4, n.A4, n.C5, n.D5, n.E5, n.G5, n.A5, n.C6]
scale.forEach((f, i) => { const t = 5.3 + i * 0.6; pluck(t, f, 0.3, (i % 2 ? 0.3 : -0.3)); kick(t, 0.4); if (i === 9) { bell(t + 0.08, n.E6, 0.07, 0.5); jingle(t + 0.1, 0.05, 0.5) } })
pad(5.2, 7.2, [n.C3, n.G3, n.C4], 0.03)
// zoom on Sofala / Beira
whoosh(12.25, 1.2, 0.3, -0.6, 0.6); boom(13.2, 0.55)
stab(13.2, [n.C4, n.E4, n.G4, n.C5], 0.06); pad(13.0, 2.9, [n.C3, n.E4, n.G4, n.D5], 0.045)

// ── 3 · Feliz Natal ──
whoosh(15.7, 0.8, 0.16, 0.5, -0.5)
;[[16.2, n.E5], [16.45, n.G5], [16.7, n.C6], [17.05, n.E6]].forEach(([t, f], i) => bell(t, f, 0.2 - i * 0.02, i % 2 ? 0.25 : -0.25))
for (let t = 16.25, i = 0; t < 30.8; t += 0.5, i++) jingle(t, i % 2 ? 0.022 : 0.04, i % 2 ? 0.4 : -0.4)
pad(16.0, 4, [n.C3, n.E4, n.G4, n.C5]); pad(20.0, 4, [n.G3, n.D4, n.G4, n.B4]); pad(24.0, 3.6, [n.A3, n.E4, n.A4, n.C5]); pad(27.6, 3.4, [n.F3, n.F4, n.A4, n.C5])
pad(31.0, 3, [n.C3, n.E4, n.G4, n.C5]); pad(34.0, 3, [n.G3, n.D4, n.G4, n.B4]); pad(37.0, 3, [n.C3, n.C4, n.E4, n.G4, n.C5], 0.055)
whoosh(18.5, 0.8, 0.14, -0.4, 0.4)
;[[19.3, n.G5], [20.8, n.A5], [22.3, n.C6]].forEach(([t, f]) => { bell(t, f, 0.16); pluck(t, f / 2, 0.14) })

// ── 4 · champions ──
whoosh(23.9, 0.8, 0.18, 0.5, -0.5); swell(24.1, 0.7, 0.07)
bell(24.3, n.C5, 0.14)
stab(24.8, [n.C4, n.E4, n.G4, n.C5], 0.075); bell(24.8, n.C6, 0.2); boom(24.8, 0.4)
bell(25.9, n.E5, 0.17, -0.5); pluck(25.9, n.E4, 0.16, -0.5)
bell(26.7, n.G5, 0.17, 0.5); pluck(26.7, n.G4, 0.16, 0.5)

// ── 5 · road to 2027 ──
whoosh(30.8, 0.8, 0.18, -0.5, 0.5)
;[31.9, 32.4, 32.9, 33.4, 33.9].forEach(t => beep(t))
kick(34.2, 0.45); bell(34.2, n.G5, 0.15, -0.3); kick(35.0, 0.45); bell(35.0, n.C6, 0.15, 0.3)
boom(36.3, 0.7); engine(36.3, 2.3, 95, 350, 0.3, 0.7, -0.7)

// ── 6 · closing ──
swell(36.5, 0.55, 0.06)
;[n.C5, n.E5, n.G5, n.C6].forEach((f, i) => bell(37.05 + i * 0.05, f, 0.17, i % 2 ? 0.3 : -0.3))
bell(38.3, n.E6, 0.08); bell(38.7, n.G6, 0.06)
for (let t = 37.1, i = 0; t < 39.2; t += 0.5, i++) jingle(t, 0.035, i % 2 ? 0.4 : -0.4)

// master: soft limiter, normalise, fades
let peak = 0
for (let i = 0; i < N; i++) { L[i] = Math.tanh(L[i] * 1.25); R[i] = Math.tanh(R[i] * 1.25); peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])) }
const g = 0.9 / peak
const buf = Buffer.alloc(44 + N * 4)
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22)
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N; i++) {
  const t = i / SR
  const fade = Math.min(1, t / 0.05) * cl((TOTAL - t) / 0.9)
  buf.writeInt16LE(Math.round(cl(L[i] * g * fade, -1, 1) * 32767), 44 + i * 4)
  buf.writeInt16LE(Math.round(cl(R[i] * g * fade, -1, 1) * 32767), 46 + i * 4)
}
const out = process.argv[2] ?? 'natal.wav'
fs.writeFileSync(out, buf)
console.log('wav', out, (buf.length / 1048576).toFixed(1) + ' MB', 'pico antes de normalizar', peak.toFixed(2))
