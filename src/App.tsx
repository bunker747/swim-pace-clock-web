import React, { useCallback, useEffect, useState } from 'react';
import { ControlDock } from './components/ControlDock';
import { PaceClockFace } from './components/PaceClockFace';
import { TimeTimerFace } from './components/TimeTimerFace';
import { usePaceClock } from './hooks/usePaceClock';
import { useTimeTimer } from './hooks/useTimeTimer';
import type { ClockMode, MotionMode } from './types/clock';
import {
  playAlarmPreview,
  startAlarmSound,
  stopAlarmSound,
  unlockAlarmAudio,
} from './utils/alarmAudio';

const MODE_ORDER: ClockMode[] = ['realtime', 'stopwatch', 'timer'];

export const App: React.FC = () => {
  const [clockMode, setClockMode] = useState<ClockMode>('realtime');
  const [motionMode, setMotionMode] = useState<MotionMode>('sweep');
  const [timerSoundEnabled, setTimerSoundEnabled] = useState(true);
  const [isAlarmRinging, setIsAlarmRinging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stopAlarm = useCallback(() => {
    stopAlarmSound();
    setIsAlarmRinging(false);
  }, []);

  const handleTimerComplete = useCallback(() => {
    if (timerSoundEnabled) {
      setIsAlarmRinging(true);
      startAlarmSound(() => {
        setIsAlarmRinging(false);
      });
    }
  }, [timerSoundEnabled]);

  const {
    secondRotationDegrees,
    minuteRotationDegrees,
    dialSeconds,
    dialMinutes,
    realtimeText,
    stopwatchText,
    stopwatchMs,
    isRunning: isStopwatchRunning,
    resetGeneration,
    toggleStopwatch,
    resetStopwatch,
  } = usePaceClock(
    clockMode === 'timer' ? 'realtime' : clockMode,
    motionMode
  );

  const timer = useTimeTimer(25, handleTimerComplete);

  // Stop ringing alarm cleanly when unmounting or switching away from timer
  useEffect(() => {
    return () => {
      stopAlarmSound();
    };
  }, []);

  const handleClockModeChange = useCallback(
    (nextMode: ClockMode) => {
      if (nextMode !== 'timer') {
        stopAlarm();
      }
      setClockMode(nextMode);
    },
    [stopAlarm]
  );

  const handleToggleTimer = useCallback(() => {
    unlockAlarmAudio();
    stopAlarm();
    timer.toggle();
  }, [stopAlarm, timer]);

  const handleResetTimer = useCallback(() => {
    stopAlarm();
    timer.reset();
  }, [stopAlarm, timer]);

  const handleSetTimerMinutes = useCallback(
    (mins: number) => {
      unlockAlarmAudio();
      stopAlarm();
      timer.setMinutes(mins);
    },
    [stopAlarm, timer]
  );

  const handleAdjustTimerSeconds = useCallback(
    (delta: number) => {
      unlockAlarmAudio();
      stopAlarm();
      timer.adjustSeconds(delta);
    },
    [stopAlarm, timer]
  );

  const handleToggleTimerSound = useCallback(() => {
    unlockAlarmAudio();
    setTimerSoundEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopAlarm();
      } else {
        playAlarmPreview();
      }
      return next;
    });
  }, [stopAlarm]);

  const handleTestAlarmSound = useCallback(() => {
    unlockAlarmAudio();
    playAlarmPreview();
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (event.code === 'Space') {
        if (clockMode === 'stopwatch') {
          event.preventDefault();
          toggleStopwatch();
        } else if (clockMode === 'timer') {
          event.preventDefault();
          if (isAlarmRinging) {
            stopAlarm();
          } else {
            handleToggleTimer();
          }
        }
      } else if (event.key.toLowerCase() === 'r') {
        if (clockMode === 'stopwatch') {
          event.preventDefault();
          resetStopwatch();
        } else if (clockMode === 'timer') {
          event.preventDefault();
          handleResetTimer();
        }
      } else if (event.key.toLowerCase() === 'm') {
        event.preventDefault();
        const idx = MODE_ORDER.indexOf(clockMode);
        handleClockModeChange(MODE_ORDER[(idx + 1) % MODE_ORDER.length]);
      } else if (event.key.toLowerCase() === 't' && clockMode !== 'timer') {
        event.preventDefault();
        setMotionMode((prev) => (prev === 'sweep' ? 'tick' : 'sweep'));
      } else if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        void toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    clockMode,
    isAlarmRinging,
    toggleStopwatch,
    resetStopwatch,
    stopAlarm,
    handleToggleTimer,
    handleResetTimer,
    handleClockModeChange,
    toggleFullscreen,
  ]);

  return (
    <main className={`pool-wall ${isFullscreen ? 'is-fullscreen' : ''}`}>
      <div className="ambient-pool-glow" aria-hidden="true" />

      <div className="stage">
        <div className="clock-mount">
          {clockMode === 'timer' ? (
            <TimeTimerFace
              remainingMinutes={timer.remainingMinutes}
              isFinished={timer.isFinished}
              onSetMinutes={handleSetTimerMinutes}
            />
          ) : (
            <PaceClockFace
              secondRotationDegrees={secondRotationDegrees}
              minuteRotationDegrees={minuteRotationDegrees}
              motionMode={motionMode}
              resetGeneration={resetGeneration}
            />
          )}
        </div>

        <ControlDock
          clockMode={clockMode}
          motionMode={motionMode}
          dialSeconds={dialSeconds}
          dialMinutes={dialMinutes}
          realtimeText={realtimeText}
          stopwatchText={stopwatchText}
          stopwatchMs={stopwatchMs}
          isStopwatchRunning={isStopwatchRunning}
          timerText={timer.formattedText}
          timerDurationMs={timer.durationMs}
          timerRemainingMs={timer.remainingMs}
          isTimerRunning={timer.isRunning}
          isTimerFinished={timer.isFinished}
          isAlarmRinging={isAlarmRinging}
          timerSoundEnabled={timerSoundEnabled}
          isFullscreen={isFullscreen}
          onClockModeChange={handleClockModeChange}
          onMotionModeChange={setMotionMode}
          onToggleStopwatch={toggleStopwatch}
          onResetStopwatch={resetStopwatch}
          onToggleTimer={handleToggleTimer}
          onResetTimer={handleResetTimer}
          onStopAlarm={stopAlarm}
          onSetTimerMinutes={handleSetTimerMinutes}
          onAdjustTimerSeconds={handleAdjustTimerSeconds}
          onToggleTimerSound={handleToggleTimerSound}
          onTestAlarmSound={handleTestAlarmSound}
          onToggleFullscreen={() => void toggleFullscreen()}
        />

        <footer className="shortcut-hint" aria-hidden="true">
          <span>
            <kbd>M</kbd> 모드 전환
          </span>
          {clockMode !== 'timer' && (
            <span>
              <kbd>T</kbd> 부드럽게/1초 틱
            </span>
          )}
          {clockMode === 'timer' && <span>다이얼 드래그·스피너로 시간 조절</span>}
          {clockMode !== 'realtime' && (
            <>
              <span>
                <kbd>Space</kbd> 시작/정지
              </span>
              <span>
                <kbd>R</kbd> 초기화
              </span>
            </>
          )}
          <span>
            <kbd>F</kbd> 전체화면
          </span>
        </footer>
      </div>
    </main>
  );
};

export default App;
