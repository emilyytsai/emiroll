// the digicam's sound effects, made with the Web Audio API (no
// audio files). every sound is played from a click or tap, which is what
// browsers need before they'll let a page make noise.
import { useSyncExternalStore } from "react";

// ---- mute setting: remembered in this browser, shared by every component ----

const STORAGE_KEY = "emiroll-muted";
let muted = false;
let loadedSetting = false;
const listeners = new Set<() => void>();

function readSetting() {
  if (loadedSetting) return muted;
  loadedSetting = true;
  try {
    muted = localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    // storage blocked (private window etc.): just start unmuted
  }
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  loadedSetting = true;
  try {
    localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    // not saved, but still applies for this visit
  }
  listeners.forEach((l) => l());
}

export function useMuted() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    readSetting,
    () => false,
  );
}

// ---- the synth ----

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;

// the audio context, made on first use (it must start from a user gesture)
function audio() {
  if (readSetting() || typeof window === "undefined") return null;
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.5; // overall volume
    out.connect(ctx.destination);
    // half a second of white noise, reused for every click
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

// a short filtered noise burst: the "tk" of plastic hitting plastic
function burst(c: AudioContext, at: number, freq: number, dur: number, gain: number) {
  const src = c.createBufferSource();
  src.buffer = noise;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = 1.2;
  const env = c.createGain();
  env.gain.setValueAtTime(gain, at);
  env.gain.exponentialRampToValueAtTime(0.001, at + dur);
  src.connect(filter).connect(env).connect(out!);
  src.start(at);
  src.stop(at + dur);
}

// a plain tone with a quick fade out
function tone(
  c: AudioContext,
  at: number,
  freq: number,
  dur: number,
  gain: number,
  type: OscillatorType = "sine",
) {
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.005);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(env).connect(out!);
  osc.start(at);
  osc.stop(at + dur);
}

// pressing any button on the camera
export function playClick() {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  burst(c, t, 2600, 0.025, 0.35);
  tone(c, t, 160, 0.035, 0.2);
}

// the flash: shutter blades closing, then opening again
export function playShutter() {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  burst(c, t, 4200, 0.04, 0.6);
  tone(c, t, 110, 0.07, 0.25);
  burst(c, t + 0.09, 3000, 0.07, 0.5);
  tone(c, t + 0.09, 90, 0.08, 0.2);
}

// the power switch: a little two-note beep, up for on, down for off
export function playPower(on: boolean) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const [a, b] = on ? [880, 1320] : [1320, 660];
  tone(c, t, a, 0.08, 0.08, "square");
  tone(c, t + 0.09, b, 0.12, 0.08, "square");
}
