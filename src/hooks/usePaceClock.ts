import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClockMode, MotionMode } from '../types/clock';

export interface PaceClockState {
  /** Monotonic rotation angle in degrees for the red second hand (6°/sec) */
  secondRotationDegrees: number;
  /** Monotonic rotation angle in degrees for the yellow minute hand (6°/min = 0.1°/sec) */
  minuteRotationDegrees: number;
  /** Current dial seconds (0..59.999) */
  dialSeconds: number;
  /** Current dial minutes (0..59.999) */
  dialMinutes: number;
  /** Current real-world time formatted HH:MM:SS */
  realtimeText: string;
  /** Elapsed stopwatch time formatted MM:SS.d */
  stopwatchText: string;
  /** Total elapsed stopwatch milliseconds */
  stopwatchMs: number;
  /** Whether stopwatch is currently running */
  isRunning: boolean;
  /** Incremented on hard reset/mode change to disable spring transition during snap */
  resetGeneration: number;
  startStopwatch: () => void;
  pauseStopwatch: () => void;
  toggleStopwatch: () => void;
  resetStopwatch: () => void;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function formatRealtime(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

function formatStopwatch(ms: number): string {
  const totalTenths = Math.floor(ms / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  return `${pad2(minutes)}:${pad2(seconds)}.${tenths}`;
}

/**
 * Formats the second hand position (0 -> "60" Top, 1..59 -> "01".."59").
 */
export function formatPaceSecond(dialSeconds: number): string {
  const sec = Math.floor(dialSeconds) % 60;
  return sec === 0 ? '60' : pad2(sec);
}

/**
 * Formats the minute hand position (0..59 -> "00".."59").
 */
export function formatPaceMinute(dialMinutes: number): string {
  const min = Math.floor(dialMinutes) % 60;
  return pad2(min);
}

export function usePaceClock(
  clockMode: ClockMode,
  motionMode: MotionMode
): PaceClockState {
  const [isRunning, setIsRunning] = useState(false);
  const [resetGeneration, setResetGeneration] = useState(0);

  // Anchor to start of current hour so both second & minute angles increase monotonically
  // without 360 -> 0 backward spin glitches.
  const realtimeHourOriginMsRef = useRef<number>((() => {
    const now = new Date();
    const startOfHour = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      now.getHours(),
      0,
      0,
      0
    );
    return startOfHour.getTime();
  })());

  // High-precision stopwatch refs
  const accumulatedMsRef = useRef<number>(0);
  const startedAtPerfRef = useRef<number | null>(null);

  const computeSnapshot = useCallback(() => {
    const now = new Date();
    const realtimeText = formatRealtime(now);

    const currentStopwatchMs =
      startedAtPerfRef.current !== null
        ? accumulatedMsRef.current + (performance.now() - startedAtPerfRef.current)
        : accumulatedMsRef.current;

    if (clockMode === 'realtime') {
      const elapsedSinceHourSec =
        (now.getTime() - realtimeHourOriginMsRef.current) / 1000;
      const effectiveSec =
        motionMode === 'tick'
          ? Math.floor(elapsedSinceHourSec)
          : elapsedSinceHourSec;
      const dialSeconds =
        ((now.getSeconds() + now.getMilliseconds() / 1000) % 60 + 60) % 60;
      const dialMinutes =
        ((now.getMinutes() + dialSeconds / 60) % 60 + 60) % 60;

      return {
        secondRotationDegrees: effectiveSec * 6,
        minuteRotationDegrees: (effectiveSec / 60) * 6,
        dialSeconds,
        dialMinutes,
        realtimeText,
        stopwatchText: formatStopwatch(currentStopwatchMs),
        stopwatchMs: currentStopwatchMs,
      };
    }

    const elapsedSec = currentStopwatchMs / 1000;
    const effectiveSec =
      motionMode === 'tick' ? Math.floor(elapsedSec) : elapsedSec;
    const dialSeconds = elapsedSec % 60;
    const dialMinutes = (elapsedSec / 60) % 60;

    return {
      secondRotationDegrees: effectiveSec * 6,
      minuteRotationDegrees: (effectiveSec / 60) * 6,
      dialSeconds,
      dialMinutes,
      realtimeText,
      stopwatchText: formatStopwatch(currentStopwatchMs),
      stopwatchMs: currentStopwatchMs,
    };
  }, [clockMode, motionMode]);

  const [snapshot, setSnapshot] = useState(computeSnapshot);

  useEffect(() => {
    setSnapshot(computeSnapshot());
    setResetGeneration((g) => g + 1);
  }, [clockMode, motionMode, computeSnapshot]);

  useEffect(() => {
    let rafId = 0;

    const frame = () => {
      const next = computeSnapshot();
      setSnapshot((prev) => {
        if (
          prev.secondRotationDegrees === next.secondRotationDegrees &&
          prev.minuteRotationDegrees === next.minuteRotationDegrees &&
          prev.realtimeText === next.realtimeText &&
          prev.stopwatchText === next.stopwatchText &&
          Math.floor(prev.dialSeconds) === Math.floor(next.dialSeconds) &&
          Math.floor(prev.dialMinutes) === Math.floor(next.dialMinutes)
        ) {
          return prev;
        }
        return next;
      });
      rafId = window.requestAnimationFrame(frame);
    };

    if (clockMode === 'realtime' || isRunning) {
      rafId = window.requestAnimationFrame(frame);
    } else {
      setSnapshot(computeSnapshot());
    }

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [clockMode, isRunning, computeSnapshot]);

  const startStopwatch = useCallback(() => {
    if (startedAtPerfRef.current !== null) return;
    startedAtPerfRef.current = performance.now();
    setIsRunning(true);
  }, []);

  const pauseStopwatch = useCallback(() => {
    if (startedAtPerfRef.current === null) return;
    accumulatedMsRef.current += performance.now() - startedAtPerfRef.current;
    startedAtPerfRef.current = null;
    setIsRunning(false);
    setSnapshot(computeSnapshot());
  }, [computeSnapshot]);

  const toggleStopwatch = useCallback(() => {
    if (startedAtPerfRef.current !== null) {
      pauseStopwatch();
    } else {
      startStopwatch();
    }
  }, [pauseStopwatch, startStopwatch]);

  const resetStopwatch = useCallback(() => {
    accumulatedMsRef.current = 0;
    startedAtPerfRef.current = isRunning ? performance.now() : null;
    setResetGeneration((g) => g + 1);
    setSnapshot(computeSnapshot());
  }, [isRunning, computeSnapshot]);

  return {
    ...snapshot,
    isRunning,
    resetGeneration,
    startStopwatch,
    pauseStopwatch,
    toggleStopwatch,
    resetStopwatch,
  };
}
