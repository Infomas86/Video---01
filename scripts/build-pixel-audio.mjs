// Synthesizes the 8-bit BGM and retro SFX into public/pixel/audio.
// Run with: npm run pixel:audio
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  "../public/pixel/audio",
);
const RATE = 22050;

const buffer = (seconds) => new Float32Array(Math.ceil(seconds * RATE));
const midiToHz = (midi) => 440 * 2 ** ((midi - 69) / 12);

const wave = {
  square: (phase, duty) => (phase % 1 < duty ? 1 : -1),
  // Stepped triangle, like the NES bass channel.
  triangle: (phase) => Math.round((4 * Math.abs((phase % 1) - 0.5) - 1) * 7.5) / 7.5,
};

const tone = (out, { start, dur, hz, hzEnd = hz, vol, type = "square", duty = 0.5, decay = 4 }) => {
  const first = Math.floor(start * RATE);
  const count = Math.floor(dur * RATE);
  let phase = 0;
  for (let i = 0; i < count && first + i < out.length; i++) {
    const t = i / count;
    phase += (hz + (hzEnd - hz) * t) / RATE;
    const attack = Math.min(1, i / (0.002 * RATE));
    const release = Math.min(1, (count - i) / (0.005 * RATE));
    out[first + i] += wave[type](phase, duty) * vol * attack * release * Math.exp(-decay * t);
  }
};

const noise = (out, { start, dur, vol, hold = 2, holdEnd = hold, decay = 8, swell = 0 }) => {
  const first = Math.floor(start * RATE);
  const count = Math.floor(dur * RATE);
  let lfsr = 0x4a3b;
  let value = 0;
  let wait = 0;
  for (let i = 0; i < count && first + i < out.length; i++) {
    const t = i / count;
    if (wait-- <= 0) {
      lfsr = (lfsr >> 1) | (((lfsr ^ (lfsr >> 1)) & 1) << 14);
      value = lfsr & 1 ? 1 : -1;
      wait = Math.round(hold + (holdEnd - hold) * t);
    }
    const envelope = swell ? Math.sin(Math.PI * t) ** swell : Math.exp(-decay * t);
    out[first + i] += value * vol * envelope;
  }
};

const writeWav = (name, samples) => {
  const peak = samples.reduce((max, s) => Math.max(max, Math.abs(s)), 0) || 1;
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((sample, index) => {
    const crushed = Math.round((sample / peak) * 0.9 * 127) / 127;
    data.writeInt16LE(Math.round(crushed * 32767), index * 2);
  });

  const header = Buffer.alloc(44);
  header.write("RIFF", 0, "latin1");
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVEfmt ", 8, "latin1");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36, "latin1");
  header.writeUInt32LE(data.length, 40);
  writeFileSync(join(OUT_DIR, `${name}.wav`), Buffer.concat([header, data]));
};

// Pelog-flavoured scale on D, so the chiptune leans toward gamelan.
const SCALE = [50, 51, 53, 57, 58, 62, 63, 65, 69, 70, 74, 75, 77];
const BPM = 104;
const STEP = 60 / BPM / 4;
const BAR_STEPS = 16;

const ARP = [5, 7, 8, 7, 5, 9, 8, 7, 5, 7, 10, 8, 7, 8, 5, 7];
const LEAD = [
  10, null, 9, null, 8, null, null, 7, 8, null, 10, null, 11, null, 10, null,
  9, null, 8, null, 7, null, null, 5, 7, null, 8, null, 7, null, null, null,
];
const BASS_STEPS = [0, 6, 8, 14];
const CHORDS = [0, 0, 2, 1];
const DRUM_LIGHT = [0, 8];
const DRUM_FULL = [0, 3, 6, 8, 11, 12, 14];

const FULL = { arp: 0.8, bass: 1, lead: 1, drum: DRUM_FULL, gong: 1 };
const BODY = { arp: 0.6, bass: 0.7, drum: DRUM_LIGHT, gong: 0.7 };

// Layers enter and leave to follow each episode's storyboard arc.
const getLayersEp1 = (t) => {
  if (t < 8) return { arp: 0.5, gong: 1 };
  if (t < 15) return { arp: 0.7, bass: 0.7, drum: DRUM_LIGHT, gong: 1 };
  if (t < 20.4) return FULL;
  if (t < 105) return BODY;
  if (t < 115.6) return FULL;
  return { arp: 0.5, gong: 1 };
};

const getLayersEp2 = (t) => {
  if (t < 7.75) return { arp: 0.5, gong: 1 };
  if (t < 13.16) return { arp: 0.7, bass: 0.7, drum: DRUM_LIGHT, gong: 1 };
  if (t < 16.68) return FULL;
  if (t < 117) return BODY;
  // No drums while the narration tells of his passing.
  if (t < 125.88) return { arp: 0.5, bass: 0.5, gong: 0.7 };
  if (t < 129.65) return FULL;
  return { arp: 0.5, gong: 1 };
};

const buildBgm = (name, seconds, getLayers) => {
  const out = buffer(seconds);
  const steps = Math.floor(seconds / STEP);

  for (let step = 0; step < steps; step++) {
    const t = step * STEP;
    const layers = getLayers(t);
    const barStep = step % BAR_STEPS;
    const bar = Math.floor(step / BAR_STEPS);
    const chord = CHORDS[bar % CHORDS.length];

    if (layers.arp) {
      tone(out, {
        start: t,
        dur: STEP * 0.95,
        hz: midiToHz(SCALE[ARP[barStep] + chord]),
        vol: 0.1 * layers.arp,
        duty: 0.25,
        decay: 3,
      });
    }

    if (layers.bass && BASS_STEPS.indexOf(barStep) >= 0) {
      tone(out, {
        start: t,
        dur: STEP * 2,
        hz: midiToHz(SCALE[chord] - 12),
        vol: 0.3 * layers.bass,
        type: "triangle",
        decay: 1.5,
      });
    }

    if (layers.lead) {
      const degree = LEAD[step % LEAD.length];
      if (degree !== null) {
        tone(out, {
          start: t,
          dur: STEP * 2,
          hz: midiToHz(SCALE[degree] + 12),
          vol: 0.13 * layers.lead,
          decay: 1.5,
        });
      }
    }

    if (layers.drum && layers.drum.indexOf(barStep) >= 0) {
      const low = barStep % 8 === 0;
      noise(out, {
        start: t,
        dur: low ? 0.12 : 0.05,
        vol: low ? 0.16 : 0.09,
        hold: low ? 8 : 1,
        decay: 10,
      });
      if (low) {
        tone(out, { start: t, dur: 0.1, hz: 150, hzEnd: 60, vol: 0.28, decay: 4 });
      }
    }

    // A gong closes every eight bars, as in a gamelan cycle.
    if (barStep === 0 && bar % 8 === 0 && layers.gong) {
      tone(out, { start: t, dur: 3, hz: 73.4, vol: 0.2 * layers.gong, type: "triangle", decay: 3 });
    }
  }

  writeWav(name, out);
};

const buildSfx = () => {
  const wush = buffer(0.42);
  noise(wush, { start: 0, dur: 0.42, vol: 0.8, hold: 7, holdEnd: 0, swell: 2 });
  tone(wush, { start: 0, dur: 0.3, hz: 240, hzEnd: 900, vol: 0.12, decay: 2 });
  writeWav("wush-retro", wush);

  const impact = buffer(0.6);
  noise(impact, { start: 0, dur: 0.35, vol: 0.9, hold: 3, holdEnd: 12, decay: 7 });
  tone(impact, { start: 0, dur: 0.55, hz: 190, hzEnd: 38, vol: 0.9, decay: 4 });
  writeWav("impact-hit", impact);

  const gong = buffer(2.8);
  tone(gong, { start: 0, dur: 2.8, hz: 98, hzEnd: 96, vol: 0.5, decay: 3.5 });
  tone(gong, { start: 0, dur: 2.8, hz: 147, hzEnd: 145, vol: 0.3, duty: 0.25, decay: 5 });
  tone(gong, { start: 0, dur: 2.8, hz: 49, vol: 0.6, type: "triangle", decay: 2.5 });
  noise(gong, { start: 0, dur: 0.08, vol: 0.4, hold: 2, decay: 6 });
  writeWav("gong-8bit", gong);

  const blip = buffer(0.2);
  tone(blip, { start: 0, dur: 0.08, hz: 660, vol: 0.5, duty: 0.25, decay: 1 });
  tone(blip, { start: 0.08, dur: 0.11, hz: 990, vol: 0.5, duty: 0.25, decay: 2 });
  writeWav("blip", blip);

  // Level select "start": a rising arpeggio that lands on a held note.
  const confirm = buffer(0.6);
  [523, 659, 784].forEach((hz, index) =>
    tone(confirm, { start: index * 0.06, dur: 0.06, hz, vol: 0.5, duty: 0.25, decay: 1 }),
  );
  tone(confirm, { start: 0.18, dur: 0.4, hz: 1047, vol: 0.5, duty: 0.25, decay: 3 });
  writeWav("confirm", confirm);
};

mkdirSync(OUT_DIR, { recursive: true });
buildBgm("bgm-8bit-traditional-epic", 121, getLayersEp1);
buildBgm("bgm-ep2", 137, getLayersEp2);
buildSfx();
console.log(`Pixel audio written to ${OUT_DIR}`);
