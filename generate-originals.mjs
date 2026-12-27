import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

// Original procedural instrumentals created for this site.
const out = process.argv[2] || 'music-files';
mkdirSync(out, { recursive: true });
const pieces = [
  { file: 'night-lights', bpm: 82, root: 57, scale: [0,2,3,5,7,8,10], seed: 17, mood: 0 },
  { file: 'morning-air', bpm: 100, root: 60, scale: [0,2,4,5,7,9,11], seed: 41, mood: 1 },
  { file: 'soft-rain', bpm: 72, root: 62, scale: [0,2,3,5,7,9,10], seed: 83, mood: 2 },
  { file: 'city-steps', bpm: 112, root: 55, scale: [0,2,3,5,7,9,10], seed: 119, mood: 3 }
];
for (const p of pieces) {
  let state = p.seed;
  const random = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
  const rate = 24000, beat = 60 / p.bpm, bars = 12;
  const length = Math.ceil((bars * 4 * beat + 2) * rate);
  const samples = new Float64Array(length);
  const note = degree => p.root + p.scale[((degree % 7) + 7) % 7] + 12 * Math.floor(degree / 7);
  function tone(start, duration, midi, gain, kind) {
    const begin = Math.floor(start * rate);
    const count = Math.floor(duration * rate);
    const hz = 440 * 2 ** ((midi - 69) / 12);
    for (let i = 0; i < count && begin + i < length; i++) {
      const t = i / rate;
      const attack = Math.min(1, t / (kind === 'pad' ? .12 : .012));
      const release = Math.min(1, (duration - t) / .16);
      const phase = 2 * Math.PI * hz * t;
      const wave = kind === 'pad'
        ? (Math.sin(phase) + .22 * Math.sin(phase * 2.002)) * Math.exp(-t * .5)
        : (Math.sin(phase) + .35 * Math.sin(phase * 2) * Math.exp(-t * 4) + .12 * Math.sin(phase * 3)) * Math.exp(-t * 2.4);
      samples[begin + i] += gain * attack * release * wave;
    }
  }
  const progression = [0, 5, 3, 4, 0, 3, 5, 4, 0, 5, 3, 0];
  let last = 4;
  for (let bar = 0; bar < bars; bar++) {
    const base = progression[bar], start = bar * 4 * beat;
    for (const d of [base, base + 2, base + 4])
      tone(start, 3.9 * beat, note(d), .075, 'pad');
    for (let b = 0; b < 4; b += 2)
      tone(start + b * beat, 1.6 * beat, note(base) - 12, .19, 'pluck');
    for (let b = 0; b < 8; b++) {
      if (random() < (p.mood === 2 ? .48 : .22)) continue;
      const chord = [base + 7, base + 9, base + 11];
      const choices = chord.filter(d => Math.abs(d - last) <= 5);
      last = (choices.length ? choices : chord)[Math.floor(random() * (choices.length || chord.length))];
      tone(start + b * beat / 2, beat * (.55 + random() * .55), note(last), .12, 'pluck');
    }
  }
  const wav = Buffer.alloc(44 + length * 2);
  wav.write('RIFF'); wav.writeUInt32LE(36 + length * 2, 4); wav.write('WAVE', 8);
  wav.write('fmt ', 12); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22); wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(length * 2, 40);
  for (let i = 0; i < length; i++) {
    const fade = Math.min(1, i / (rate * .2), (length - i) / (rate * 1.5));
    wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i] * fade)) * 30000), 44 + i * 2);
  }
  writeFileSync(join(out, p.file + '.wav'), wav);
}
