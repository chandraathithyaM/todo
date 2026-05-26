// ============================================================
// Sound Service — Web Audio API synthesized sounds
// ============================================================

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

// Current notification oscillator for stopNotificationSound
let activeNotificationNodes: { oscillator: OscillatorNode; gain: GainNode } | null = null;

/**
 * Two-tone chime: C5 (523 Hz), E5 (659 Hz)
 */
export function playNotificationSound(): void {
  playTone(523.25, 0.2, 0, 'sine', 0.25);
  playTone(659.25, 0.25, 0.2, 'sine', 0.25);
}

/**
 * Stop any ongoing notification sound.
 */
export function stopNotificationSound(): void {
  if (activeNotificationNodes) {
    try {
      activeNotificationNodes.oscillator.stop();
      activeNotificationNodes.gain.disconnect();
    } catch {
      // Already stopped
    }
    activeNotificationNodes = null;
  }
}

/**
 * Cheerful ascending arpeggio: C5 → E5 → G5
 */
export function playCompletionSound(): void {
  playTone(523.25, 0.15, 0, 'sine', 0.2);    // C5
  playTone(659.25, 0.15, 0.15, 'sine', 0.2);  // E5
  playTone(783.99, 0.2, 0.3, 'sine', 0.2);    // G5
}

/**
 * Longer bell-like tone for timer end.
 */
export function playTimerEndSound(): void {
  playTone(880, 0.4, 0, 'triangle', 0.3);
  playTone(880, 0.4, 0.5, 'triangle', 0.3);
  playTone(1046.5, 0.6, 1.0, 'triangle', 0.3);
}
