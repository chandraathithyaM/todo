// ============================================================
// Sound Service — Web Audio API synthesized sounds & custom MP3 player
// ============================================================

import { getCustomSound } from '../db/operations';

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioContext) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioContext = new AudioCtx();
    }
  }
  return audioContext;
}

function playTone(
  frequency: number,
  duration: number,
  startDelay: number = 0,
  type: OscillatorType = 'sine',
  volume: number = 0.3
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  // Resume context if suspended (browsers require user gesture)
  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.frequency.value = frequency;
  oscillator.type = type;

  const startTime = ctx.currentTime + startDelay;
  gainNode.gain.setValueAtTime(volume, startTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
}

// Global reference to active audio element to allow stopping chimes
let activeAudioElement: HTMLAudioElement | null = null;

async function tryPlayCustomSound(name: string): Promise<boolean> {
  try {
    const sound = await getCustomSound(name);
    if (sound && sound.dataUrl) {
      // Stop any existing custom audio playing
      if (activeAudioElement) {
        activeAudioElement.pause();
        activeAudioElement = null;
      }

      const audio = new Audio(sound.dataUrl);
      activeAudioElement = audio;
      await audio.play();
      return true;
    }
  } catch (err) {
    console.error('Failed to play custom local sound:', err);
  }
  return false;
}

/**
 * Two-tone chime: C5 (523 Hz), E5 (659 Hz) or local custom MP3
 */
export async function playNotificationSound(): Promise<void> {
  const playedCustom = await tryPlayCustomSound('notification');
  if (!playedCustom) {
    playTone(523.25, 0.2, 0, 'sine', 0.25);
    playTone(659.25, 0.25, 0.2, 'sine', 0.25);
  }
}

/**
 * Stop any ongoing notification sound.
 */
export function stopNotificationSound(): void {
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement = null;
    } catch {
      // Already stopped
    }
  }
}

/**
 * Cheerful ascending arpeggio: C5 → E5 → G5 or local custom MP3
 */
export async function playCompletionSound(): Promise<void> {
  const playedCustom = await tryPlayCustomSound('completion');
  if (!playedCustom) {
    playTone(523.25, 0.15, 0, 'sine', 0.2);    // C5
    playTone(659.25, 0.15, 0.15, 'sine', 0.2);  // E5
    playTone(783.99, 0.2, 0.3, 'sine', 0.2);    // G5
  }
}

/**
 * Longer bell-like tone for timer end or local custom MP3
 */
export async function playTimerEndSound(): Promise<void> {
  const playedCustom = await tryPlayCustomSound('timerEnd');
  if (!playedCustom) {
    playTone(880, 0.4, 0, 'triangle', 0.3);
    playTone(880, 0.4, 0.5, 'triangle', 0.3);
    playTone(1046.5, 0.6, 1.0, 'triangle', 0.3);
  }
}
