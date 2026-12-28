// Light synthesized sound design (WebAudio, no asset files). Off by default;
// every call is a safe no-op while sounds are disabled or AudioContext is unavailable.

let soundsEnabled = false;

export const setSoundsEnabled = (enabled: boolean) => {
  soundsEnabled = enabled;
};

let context: AudioContext | null = null;

const getContext = (): AudioContext | null => {
  if (!soundsEnabled) return null;
  try {
    if (!context) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    }
    if (context.state === "suspended") void context.resume();
    return context;
  } catch {
    return null;
  }
};

// Short attack/decay envelope on a gain node — the backbone of every sound here.
const tone = (
  ctx: AudioContext,
  type: OscillatorType,
  frequency: number,
  start: number,
  duration: number,
  peak: number,
  endFrequency?: number,
) => {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(endFrequency, 1),
      start + duration,
    );
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
};

// Low, rising minor third — "something is wrong" sting when an imposter card flips.
export const playTensionSting = () => {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  tone(ctx, "sawtooth", 110, now, 0.5, 0.16, 165);
  tone(ctx, "sawtooth", 111.5, now, 0.5, 0.14, 166.5);
  tone(ctx, "triangle", 220, now + 0.05, 0.45, 0.08, 330);
};

// Fast repeated ticks that speed up — the vote drumroll.
export const playDrumroll = () => {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  let time = now;
  const intervalStart = 0.14;
  const intervalEnd = 0.055;
  const hits = 16;
  for (let index = 0; index < hits; index += 1) {
    const progress = index / (hits - 1);
    const interval =
      intervalStart + (intervalEnd - intervalStart) * progress;
    tone(ctx, "triangle", 180 + 40 * progress, time, 0.05, 0.12, 120);
    time += interval;
  }
  // Final accent hit.
  tone(ctx, "sine", 90, time, 0.3, 0.2, 55);
  tone(ctx, "square", 240, time, 0.12, 0.08, 180);
};

// Bright rising arpeggio — a win sting on the results screen.
export const playWinSting = () => {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((frequency, index) => {
    tone(ctx, "triangle", frequency, now + index * 0.11, 0.35, 0.14);
  });
  tone(ctx, "sine", 261.63, now, 0.8, 0.1);
};

export const sound = {
  tension: playTensionSting,
  drumroll: playDrumroll,
  win: playWinSting,
};
