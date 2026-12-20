/**
 * Reliable offline Web Audio API alarm controller for the Time Timer.
 * Unlocks AudioContext during user gestures so countdown completion always plays audibly.
 */

let sharedCtx: AudioContext | null = null;
let alarmIntervalId: number | null = null;
let autoStopTimeoutId: number | null = null;
let activeOscillators: OscillatorNode[] = [];

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new AudioCtx();
  }
  return sharedCtx;
}

/**
 * Must be called inside a user interaction (e.g. clicking Start or Bell)
 * to satisfy browser autoplay policies.
 */
export function unlockAlarmAudio(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
  } catch {
    // Ignore audio context errors in restricted environments
  }
}

function playTonePulse(
  ctx: AudioContext,
  startTime: number,
  durationSec: number,
  volume = 0.28
): void {
  // Dual-harmonic crisp digital timer tone (C7 + C6 harmonic)
  const freqs = [2093, 1046.5];
  const weights = [0.7, 0.3];

  freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = idx === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const peak = volume * weights[idx];
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.012);
    gain.gain.setValueAtTime(peak, startTime + Math.max(0.015, durationSec - 0.02));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.01);

    activeOscillators.push(osc);
    osc.onended = () => {
      activeOscillators = activeOscillators.filter((item) => item !== osc);
    };
  });
}

/**
 * Plays one classic 4-beep digital timer burst ("beep-beep-beep-beep").
 */
function playAlarmBurst(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const base = ctx.currentTime + 0.02;
    const pulseDur = 0.095;
    const step = 0.145;

    for (let i = 0; i < 4; i++) {
      playTonePulse(ctx, base + i * step, pulseDur, 0.32);
    }
  } catch {
    // Ignore playback errors
  }
}

/**
 * Short confirmation beep when enabling/testing alarm sound.
 */
export function playAlarmPreview(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime + 0.01;
    playTonePulse(ctx, now, 0.085, 0.22);
    playTonePulse(ctx, now + 0.125, 0.085, 0.22);
  } catch {
    // Ignore preview errors
  }
}

/**
 * Starts repeating timer completion alarm until stopped or max duration reached.
 */
export function startAlarmSound(onAutoStop?: () => void): void {
  stopAlarmSound();
  playAlarmBurst();

  alarmIntervalId = window.setInterval(() => {
    playAlarmBurst();
  }, 1050);

  // Auto-stop after 15 seconds to avoid ringing indefinitely
  autoStopTimeoutId = window.setTimeout(() => {
    stopAlarmSound();
    onAutoStop?.();
  }, 15000);
}

/**
 * Immediately silences any currently ringing timer alarm.
 */
export function stopAlarmSound(): void {
  if (alarmIntervalId !== null) {
    window.clearInterval(alarmIntervalId);
    alarmIntervalId = null;
  }
  if (autoStopTimeoutId !== null) {
    window.clearTimeout(autoStopTimeoutId);
    autoStopTimeoutId = null;
  }
  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // Already stopped
    }
  });
  activeOscillators = [];
}
