import { useCallback, useEffect, useRef, useState } from 'react';

export const TIMER_PRESETS_MIN = [5, 10, 15, 25, 30, 45, 60] as const;
const MAX_TIMER_MS = 60 * 60 * 1000;

export interface TimeTimerState {
  /** Selected total duration in milliseconds (for reset) */
  durationMs: number;
  /** Remaining time in milliseconds (0 .. 3,600,000) */
  remainingMs: number;
  /** Remaining time in fractional minutes (0 .. 60) */
  remainingMinutes: number;
  /** Current whole display minutes (0 .. 60) */
  displayMinutes: number;
  /** Current whole display seconds (0 .. 59) */
  displaySeconds: number;
  /** Formatted MM:SS string */
  formattedText: string;
  /** Whether countdown is actively running */
  isRunning: boolean;
  /** Whether timer just finished (reached 00:00) */
  isFinished: boolean;
  start: () => void;
  pause: () => void;
  toggle: () => void;
  reset: () => void;
  setMinutes: (minutes: number) => void;
  setDuration: (minutes: number, seconds: number) => void;
  adjustSeconds: (deltaSeconds: number) => void;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function splitTimerDisplay(remainingMs: number): {
  minutes: number;
  seconds: number;
} {
  const totalSec = Math.ceil(Math.max(0, remainingMs) / 1000);
  const clampedSec = Math.min(3600, totalSec);
  return {
    minutes: Math.floor(clampedSec / 60),
    seconds: clampedSec % 60,
  };
}

export function formatTimerDisplay(remainingMs: number): string {
  const { minutes, seconds } = splitTimerDisplay(remainingMs);
  return `${pad2(minutes)}:${pad2(seconds)}`;
}

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

export function useTimeTimer(
  initialMinutes = 25,
  onComplete?: () => void
): TimeTimerState {
  const initialMs = Math.min(MAX_TIMER_MS, Math.max(0, initialMinutes * 60 * 1000));

  const [durationMs, setDurationMs] = useState(initialMs);
  const [remainingMs, setRemainingMs] = useState(initialMs);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const endTimeRef = useRef<number | null>(null);
  const remainingRef = useRef<number>(initialMs);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!isRunning) return;

    let rafId = 0;

    const frame = () => {
      if (endTimeRef.current === null) return;
      const nextRemaining = Math.max(0, endTimeRef.current - nowMs());
      remainingRef.current = nextRemaining;
      setRemainingMs(nextRemaining);

      if (nextRemaining <= 0) {
        endTimeRef.current = null;
        setIsRunning(false);
        setIsFinished(true);
        onCompleteRef.current?.();
        return;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [isRunning]);

  const start = useCallback(() => {
    if (remainingRef.current <= 0) {
      if (durationMs <= 0) return;
      remainingRef.current = durationMs;
      setRemainingMs(durationMs);
    }
    setIsFinished(false);
    endTimeRef.current = nowMs() + remainingRef.current;
    setIsRunning(true);
  }, [durationMs]);

  const pause = useCallback(() => {
    if (endTimeRef.current !== null) {
      const nextRemaining = Math.max(0, endTimeRef.current - nowMs());
      remainingRef.current = nextRemaining;
      setRemainingMs(nextRemaining);
      endTimeRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const toggle = useCallback(() => {
    if (isRunning) {
      pause();
    } else {
      start();
    }
  }, [isRunning, pause, start]);

  const reset = useCallback(() => {
    endTimeRef.current = null;
    setIsRunning(false);
    setIsFinished(false);
    remainingRef.current = durationMs;
    setRemainingMs(durationMs);
  }, [durationMs]);

  const setDuration = useCallback((minutes: number, seconds: number) => {
    const clampedMin = Math.min(60, Math.max(0, Math.round(minutes)));
    const clampedSec =
      clampedMin >= 60 ? 0 : Math.min(59, Math.max(0, Math.round(seconds)));
    const nextMs = Math.min(MAX_TIMER_MS, (clampedMin * 60 + clampedSec) * 1000);
    endTimeRef.current = null;
    setIsRunning(false);
    setIsFinished(false);
    setDurationMs(nextMs);
    remainingRef.current = nextMs;
    setRemainingMs(nextMs);
  }, []);

  const setMinutes = useCallback(
    (minutes: number) => {
      setDuration(minutes, 0);
    },
    [setDuration]
  );

  const adjustSeconds = useCallback((deltaSeconds: number) => {
    const currentMs =
      endTimeRef.current !== null
        ? Math.max(0, endTimeRef.current - nowMs())
        : remainingRef.current;
    const currentSec = Math.ceil(currentMs / 1000);
    const nextSec = Math.max(0, Math.min(3600, currentSec + deltaSeconds));
    const nextMs = nextSec * 1000;

    remainingRef.current = nextMs;
    setRemainingMs(nextMs);

    if (endTimeRef.current !== null) {
      if (nextMs <= 0) {
        endTimeRef.current = null;
        setIsRunning(false);
        setIsFinished(true);
      } else {
        endTimeRef.current = nowMs() + nextMs;
        setIsFinished(false);
      }
    } else {
      setDurationMs(nextMs);
      setIsFinished(false);
    }
  }, []);

  const { minutes: displayMinutes, seconds: displaySeconds } =
    splitTimerDisplay(remainingMs);

  return {
    durationMs,
    remainingMs,
    remainingMinutes: remainingMs / 60000,
    displayMinutes,
    displaySeconds,
    formattedText: `${pad2(displayMinutes)}:${pad2(displaySeconds)}`,
    isRunning,
    isFinished,
    start,
    pause,
    toggle,
    reset,
    setMinutes,
    setDuration,
    adjustSeconds,
  };
}
