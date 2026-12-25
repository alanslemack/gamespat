import type { SfxName } from '@/types/game';

export type BgmTrack = 'standby' | 'question' | 'none';

let audioContext: AudioContext | null = null;
let isSfxMuted = false;
let isBgmMutedState = false;
let bgmVolume = 0.25; // Default 25% agar suara Host dominan
let isDucked = false;

const missingMp3Cache = new Set<SfxName>();
const missingBgmCache = new Set<Exclude<BgmTrack, 'none'>>();

// BGM singleton state (hanya 1 track aktif pada satu waktu)
let activeBgmTrack: BgmTrack = 'none';
let bgmAudioEl: HTMLAudioElement | null = null;
let bgmIntervalId: number | null = null;
let bgmMasterGain: GainNode | null = null;
let duckTimeoutId: number | null = null;
let noiseBuffer: AudioBuffer | null = null;

export function setAudioMuted(muted: boolean): void {
  isSfxMuted = muted;
}

export function getAudioMuted(): boolean {
  return isSfxMuted;
}

export function isBgmMuted(): boolean {
  return isBgmMutedState;
}

export function getBgmVolume(): number {
  return bgmVolume;
}

function getEffectiveBgmGain(): number {
  if (isBgmMutedState) return 0;
  return isDucked ? bgmVolume * 0.15 : bgmVolume;
}

function applyBgmGain(rampSeconds = 0.18): void {
  const target = getEffectiveBgmGain();

  if (bgmAudioEl) {
    bgmAudioEl.volume = Math.max(0, Math.min(1, target));
  }

  if (bgmMasterGain && audioContext) {
    const now = audioContext.currentTime;
    bgmMasterGain.gain.cancelScheduledValues(now);
    bgmMasterGain.gain.setValueAtTime(bgmMasterGain.gain.value, now);
    bgmMasterGain.gain.linearRampToValueAtTime(target, now + rampSeconds);
  }
}

export function setBgmVolume(vol: number): void {
  bgmVolume = Math.max(0, Math.min(1, vol));
  applyBgmGain(0.08);
}

export function setBgmMuted(muted: boolean): void {
  isBgmMutedState = muted;
  applyBgmGain(0.08);
}

export function toggleBgmMute(): boolean {
  isBgmMutedState = !isBgmMutedState;
  applyBgmGain(0.08);
  return isBgmMutedState;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!audioContext) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    audioContext = new AudioCtx();
  }

  if (audioContext.state === 'suspended') {
    void audioContext.resume();
  }

  return audioContext;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = ctx.sampleRate * 1.5;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  duration: number,
  type: OscillatorType,
  startOffset = 0,
  volume = 0.25,
  destination?: AudioNode
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const startTime = ctx.currentTime + startOffset;

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startTime);

  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain);
  gain.connect(destination ?? ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration);
}

/**
 * Membuka izin autoplay audio secara sinkron di dalam event onClick
 * dan langsung membunyikan nada "ding!" konfirmasi.
 */
export function unlockAudio(): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;

  if (ctx.state === 'suspended') {
    void ctx.resume();
  }

  if (!isSfxMuted) {
    playTone(ctx, 880, 0.12, 'triangle', 0, 0.28);
    playTone(ctx, 1174.66, 0.22, 'triangle', 0.1, 0.3);
  }

  return true;
}

/**
 * Auto-Ducking: menurunkan volume BGM ke 15% selama durasi SFX besar,
 * lalu mengembalikan halus ke volume normal.
 */
function duckBgm(durationMs: number): void {
  if (typeof window === 'undefined' || activeBgmTrack === 'none') return;

  isDucked = true;
  applyBgmGain(0.08);

  if (duckTimeoutId !== null) {
    window.clearTimeout(duckTimeoutId);
  }

  duckTimeoutId = window.setTimeout(() => {
    isDucked = false;
    applyBgmGain(0.35);
    duckTimeoutId = null;
  }, durationMs);
}

/**
 * Fallback Applause meriah (~2.8 detik):
 * Cheer sparkle (arpeggio akor mayor) + 40 burst bandpass white noise
 * membentuk crowd swell yang ramai & alami.
 */
function playApplauseSynth(ctx: AudioContext) {
  const now = ctx.currentTime;
  const buffer = getNoiseBuffer(ctx);

  // Cheer sparkle pembuka (C5 - E5 - G5 - C6)
  const sparkleNotes = [523.25, 659.25, 783.99, 1046.5];
  sparkleNotes.forEach((freq, idx) => {
    playTone(ctx, freq, 0.16, 'triangle', idx * 0.055, 0.22);
  });

  // 40 burst bandpass-filtered white noise (900Hz - 2400Hz) selama ~2.8 detik
  const totalBursts = 40;
  for (let i = 0; i < totalBursts; i++) {
    const progress = i / (totalBursts - 1);
    const delay = progress * 2.55 + (Math.random() * 0.05 - 0.025);
    const safeDelay = Math.max(0.02, delay);

    // Kurva crowd swell: naik cepat di awal, penuh di tengah, melandai halus di akhir
    const envelope =
      progress < 0.2
        ? 0.4 + (progress / 0.2) * 0.6
        : Math.max(0.15, 1 - ((progress - 0.2) / 0.8) * 0.78);

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900 + Math.random() * 1500; // 900Hz - 2400Hz
    filter.Q.value = 1.3;

    const gain = ctx.createGain();
    const peakGain = (0.14 + Math.random() * 0.1) * envelope;
    const burstStart = now + safeDelay;
    const burstDur = 0.07 + Math.random() * 0.06;

    gain.gain.setValueAtTime(0.001, burstStart);
    gain.gain.linearRampToValueAtTime(peakGain, burstStart + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, burstStart + burstDur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(burstStart, Math.random() * 0.5, burstDur + 0.02);
  }
}

/**
 * Fallback Web Audio API synthesizer dengan nada jelas & berbeda tiap SFX.
 */
function playSynthFallback(sfx: SfxName) {
  const ctx = getAudioContext();
  if (!ctx || isSfxMuted) return;

  switch (sfx) {
    case 'buzz':
      playTone(ctx, 520, 0.08, 'square', 0, 0.3);
      playTone(ctx, 780, 0.18, 'square', 0.07, 0.3);
      break;
    case 'correct':
      playTone(ctx, 523.25, 0.1, 'triangle', 0, 0.3);
      playTone(ctx, 659.25, 0.1, 'triangle', 0.09, 0.3);
      playTone(ctx, 783.99, 0.24, 'triangle', 0.18, 0.34);
      break;
    case 'wrong':
      playTone(ctx, 220, 0.18, 'sawtooth', 0, 0.26);
      playTone(ctx, 155, 0.32, 'sawtooth', 0.16, 0.26);
      break;
    case 'tick':
      playTone(ctx, 980, 0.06, 'square', 0, 0.18);
      break;
    case 'drumroll':
      for (let i = 0; i < 12; i++) {
        playTone(ctx, 150 + i * 20, 0.06, 'triangle', i * 0.075, 0.22);
      }
      break;
    case 'fanfare':
      playTone(ctx, 523.25, 0.12, 'square', 0, 0.24);
      playTone(ctx, 659.25, 0.12, 'square', 0.12, 0.24);
      playTone(ctx, 783.99, 0.12, 'square', 0.24, 0.24);
      playTone(ctx, 1046.5, 0.38, 'square', 0.36, 0.3);
      break;
    case 'applause':
      playApplauseSynth(ctx);
      break;
  }
}

const MAJOR_SFX_DUCK_MS: Partial<Record<SfxName, number>> = {
  buzz: 1500,
  correct: 1700,
  wrong: 1700,
  drumroll: 2400,
  fanfare: 2200,
  applause: 2600,
};

/**
 * Memutar SFX (volume 90%) dari /sfx/<name>.mp3; jika file belum ada atau gagal dimuat,
 * langsung memutar Web Audio API synthesizer dan memicu auto-ducking BGM.
 */
export async function playSfx(sfx: SfxName): Promise<void> {
  if (typeof window === 'undefined' || isSfxMuted) return;

  const duckDuration = MAJOR_SFX_DUCK_MS[sfx];
  if (duckDuration) {
    duckBgm(duckDuration);
  }

  if (missingMp3Cache.has(sfx)) {
    playSynthFallback(sfx);
    return;
  }

  try {
    const audio = new Audio(`/sfx/${sfx}.mp3`);
    audio.volume = 0.9;
    await audio.play();
  } catch {
    missingMp3Cache.add(sfx);
    playSynthFallback(sfx);
  }
}

/**
 * Menghentikan seluruh BGM aktif & membersihkan interval (aman dari memory leak).
 */
export function stopBgm(): void {
  activeBgmTrack = 'none';

  if (bgmIntervalId !== null && typeof window !== 'undefined') {
    window.clearInterval(bgmIntervalId);
    bgmIntervalId = null;
  }

  if (bgmAudioEl) {
    bgmAudioEl.pause();
    bgmAudioEl.currentTime = 0;
    bgmAudioEl = null;
  }
}

function startSynthBgmLoop(track: Exclude<BgmTrack, 'none'>): void {
  const ctx = getAudioContext();
  if (!ctx || typeof window === 'undefined') return;

  if (!bgmMasterGain) {
    bgmMasterGain = ctx.createGain();
    const lpFilter = ctx.createBiquadFilter();
    lpFilter.type = 'lowpass';
    lpFilter.frequency.value = 1850; // Hangat & tidak cempreng di speaker besar
    bgmMasterGain.connect(lpFilter);
    lpFilter.connect(ctx.destination);
  }

  applyBgmGain(0.05);

  if (track === 'standby') {
    // ~118 BPM upbeat game-show chiptune (16th/8th groove ~ 254ms per step)
    const bassPattern = [130.81, 0, 164.81, 196.0, 130.81, 0, 220.0, 196.0];
    const arpPattern = [
      523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46,
    ];
    let step = 0;

    const tickStep = () => {
      if (activeBgmTrack !== 'standby' || !bgmMasterGain) return;
      const bass = bassPattern[step % bassPattern.length];
      const arp = arpPattern[step % arpPattern.length];
      if (bass > 0) {
        playTone(ctx, bass, 0.18, 'triangle', 0, 0.35, bgmMasterGain);
      }
      playTone(ctx, arp, 0.14, 'square', 0, 0.14, bgmMasterGain);
      step++;
    };

    tickStep();
    bgmIntervalId = window.setInterval(tickStep, 254);
  } else {
    // 'question': ~110 BPM rhythmic thinking music (~272ms per step)
    const bassGroove = [110.0, 0, 110.0, 130.81, 146.83, 0, 130.81, 123.47];
    const pulseNotes = [440.0, 523.25, 440.0, 659.25];
    let step = 0;

    const tickStep = () => {
      if (activeBgmTrack !== 'question' || !bgmMasterGain) return;
      const bass = bassGroove[step % bassGroove.length];
      if (bass > 0) {
        playTone(ctx, bass, 0.2, 'triangle', 0, 0.32, bgmMasterGain);
      }
      if (step % 2 === 0) {
        const pulse = pulseNotes[(step / 2) % pulseNotes.length];
        playTone(ctx, pulse, 0.1, 'sine', 0, 0.16, bgmMasterGain);
      }
      step++;
    };

    tickStep();
    bgmIntervalId = window.setInterval(tickStep, 272);
  }
}

/**
 * Memutar BGM loop ('standby' | 'question' | 'none').
 * Menjamin hanya ada 1 track aktif pada satu waktu.
 */
export async function playBgm(track: BgmTrack): Promise<void> {
  if (typeof window === 'undefined') return;
  if (track === activeBgmTrack) return;

  stopBgm();
  if (track === 'none') return;

  activeBgmTrack = track;

  if (missingBgmCache.has(track)) {
    startSynthBgmLoop(track);
    return;
  }

  try {
    const audio = new Audio(`/sfx/bgm-${track}.mp3`);
    audio.loop = true;
    audio.volume = getEffectiveBgmGain();
    bgmAudioEl = audio;
    await audio.play();
  } catch {
    if (bgmAudioEl) {
      bgmAudioEl.pause();
      bgmAudioEl = null;
    }
    missingBgmCache.add(track);
    if (activeBgmTrack === track) {
      startSynthBgmLoop(track);
    }
  }
}
