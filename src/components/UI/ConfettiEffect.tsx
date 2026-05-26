// ============================================================
// ConfettiEffect — Canvas Confetti Wrapper
// ============================================================

import confetti from 'canvas-confetti';

export function triggerConfetti() {
  // Burst from center
  confetti({
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#6366f1', '#818cf8', '#f59e0b', '#fbbf24', '#22c55e', '#ec4899'],
  });
}

export function triggerSmallConfetti() {
  confetti({
    particleCount: 30,
    spread: 50,
    origin: { y: 0.7, x: 0.5 },
    colors: ['#6366f1', '#818cf8', '#22c55e'],
    scalar: 0.8,
  });
}

export default function ConfettiEffect() {
  // This component doesn't render anything visible — 
  // canvas-confetti creates its own canvas overlay.
  return null;
}
