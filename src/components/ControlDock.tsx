import React from 'react';
import {
  Activity,
  Bell,
  BellOff,
  BellRing,
  Clock,
  Hourglass,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Timer,
  Volume2,
} from 'lucide-react';
import { formatPaceMinute, formatPaceSecond } from '../hooks/usePaceClock';
import { TIMER_PRESETS_MIN } from '../hooks/useTimeTimer';
import {
  MINUTE_HAND_SPEC,
  SECOND_HAND_SPEC,
  type ClockMode,
  type MotionMode,
} from '../types/clock';
import { TimeSpinner } from './TimeSpinner';

interface ControlDockProps {
  clockMode: ClockMode;
  motionMode: MotionMode;
  dialSeconds: number;
  dialMinutes: number;
  realtimeText: string;
  stopwatchText: string;
  stopwatchMs: number;
  isStopwatchRunning: boolean;
  timerText: string;
  timerDurationMs: number;
  timerRemainingMs: number;
  isTimerRunning: boolean;
  isTimerFinished: boolean;
  isAlarmRinging: boolean;
  timerSoundEnabled: boolean;
  isFullscreen: boolean;
  onClockModeChange: (mode: ClockMode) => void;
  onMotionModeChange: (mode: MotionMode) => void;
  onToggleStopwatch: () => void;
  onResetStopwatch: () => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onStopAlarm: () => void;
  onSetTimerMinutes: (minutes: number) => void;
  onAdjustTimerSeconds: (deltaSeconds: number) => void;
  onToggleTimerSound: () => void;
  onTestAlarmSound: () => void;
  onToggleFullscreen: () => void;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  clockMode,
  motionMode,
  dialSeconds,
  dialMinutes,
  realtimeText,
  stopwatchText,
  stopwatchMs,
  isStopwatchRunning,
  timerText,
  timerDurationMs,
  timerRemainingMs,
  isTimerRunning,
  isTimerFinished,
  isAlarmRinging,
  timerSoundEnabled,
  isFullscreen,
  onClockModeChange,
  onMotionModeChange,
  onToggleStopwatch,
  onResetStopwatch,
  onToggleTimer,
  onResetTimer,
  onStopAlarm,
  onSetTimerMinutes,
  onAdjustTimerSeconds,
  onToggleTimerSound,
  onTestAlarmSound,
  onToggleFullscreen,
}) => {
  const minuteReadout = formatPaceMinute(dialMinutes);
  const secondReadout = formatPaceSecond(dialSeconds);
  const canStartTimer = timerRemainingMs > 0 || timerDurationMs > 0;
  const canResetTimer =
    isTimerRunning || isTimerFinished || timerRemainingMs !== timerDurationMs;

  return (
    <section className="control-dock" aria-label="훈련시계 제어 패널">
      {/* Top Row: Live Digital Readout + Inline Spinner / Context Indicators */}
      <div className="readout-row">
        <div className="readout-left">
          <div
            className={`digital-badge ${
              clockMode === 'timer' && isTimerFinished ? 'is-finished' : ''
            }`}
            aria-live="off"
          >
            <span className="digital-label">
              {clockMode === 'realtime'
                ? '현재 시각'
                : clockMode === 'stopwatch'
                  ? '경과 시간'
                  : isTimerFinished
                    ? '시간 종료!'
                    : '남은 시간'}
            </span>
            <span className="digital-value">
              {clockMode === 'realtime'
                ? realtimeText
                : clockMode === 'stopwatch'
                  ? stopwatchText
                  : timerText}
            </span>
          </div>

          {clockMode === 'timer' && (
            <TimeSpinner
              remainingMs={timerRemainingMs}
              onAdjustSeconds={onAdjustTimerSeconds}
            />
          )}
        </div>

        {clockMode === 'timer' ? (
          <div className="presets-strip" aria-label="타이머 빠른 시간 설정">
            {TIMER_PRESETS_MIN.map((mins) => {
              const isSelected =
                timerDurationMs === mins * 60 * 1000 && !isTimerRunning;
              return (
                <button
                  key={mins}
                  type="button"
                  className={`preset-pill ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onSetTimerMinutes(mins)}
                >
                  {mins}분
                </button>
              );
            })}
          </div>
        ) : (
          <div className="hands-strip" aria-label="바늘 위치 안내">
            <div className="hand-pill is-static" title="노란 분침 (60분 1회전)">
              <span
                className="hand-dot"
                style={{
                  backgroundColor: MINUTE_HAND_SPEC.dotColor,
                  boxShadow: MINUTE_HAND_SPEC.dotBorder
                    ? `inset 0 0 0 1px ${MINUTE_HAND_SPEC.dotBorder}`
                    : undefined,
                }}
              />
              <span className="hand-name">분침</span>
              <span className="hand-sec">{minuteReadout}</span>
            </div>

            <div className="hand-pill is-static" title="빨간 초침 (60초 1회전)">
              <span
                className="hand-dot"
                style={{ backgroundColor: SECOND_HAND_SPEC.dotColor }}
              />
              <span className="hand-name">초침</span>
              <span className="hand-sec">{secondReadout}</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Row: Mode Toggle + Mode-specific Controls + Fullscreen */}
      <div className="controls-row">
        {/* 3-Tab Mode Switcher */}
        <div className="segmented-control" role="tablist" aria-label="시계 모드">
          <button
            type="button"
            role="tab"
            aria-selected={clockMode === 'realtime'}
            className={`seg-btn ${clockMode === 'realtime' ? 'is-active' : ''}`}
            onClick={() => onClockModeChange('realtime')}
          >
            <Clock size={14} strokeWidth={2.2} />
            <span>실시간</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={clockMode === 'stopwatch'}
            className={`seg-btn ${clockMode === 'stopwatch' ? 'is-active' : ''}`}
            onClick={() => onClockModeChange('stopwatch')}
          >
            <Timer size={14} strokeWidth={2.2} />
            <span>스톱워치</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={clockMode === 'timer'}
            className={`seg-btn ${clockMode === 'timer' ? 'is-active' : ''}`}
            onClick={() => onClockModeChange('timer')}
          >
            <Hourglass size={14} strokeWidth={2.2} />
            <span>타이머</span>
          </button>
        </div>

        {/* Motion Switcher (for Realtime & Stopwatch modes) */}
        {clockMode !== 'timer' && (
          <div className="segmented-control" role="tablist" aria-label="초침 움직임">
            <button
              type="button"
              role="tab"
              aria-selected={motionMode === 'sweep'}
              className={`seg-btn ${motionMode === 'sweep' ? 'is-active' : ''}`}
              onClick={() => onMotionModeChange('sweep')}
            >
              <Activity size={14} strokeWidth={2.2} />
              <span>부드럽게</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={motionMode === 'tick'}
              className={`seg-btn ${motionMode === 'tick' ? 'is-active' : ''}`}
              onClick={() => onMotionModeChange('tick')}
            >
              <StepForward size={14} strokeWidth={2.2} />
              <span>1초 틱</span>
            </button>
          </div>
        )}

        {/* Stopwatch Actions */}
        {clockMode === 'stopwatch' && (
          <div className="stopwatch-actions">
            <button
              type="button"
              className={`action-btn primary ${isStopwatchRunning ? 'is-running' : ''}`}
              onClick={onToggleStopwatch}
            >
              {isStopwatchRunning ? (
                <>
                  <Pause size={15} strokeWidth={2.4} />
                  <span>일시정지</span>
                </>
              ) : (
                <>
                  <Play size={15} strokeWidth={2.4} />
                  <span>{stopwatchMs > 0 ? '재개' : '시작'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              className="action-btn secondary"
              onClick={onResetStopwatch}
              disabled={stopwatchMs === 0 && !isStopwatchRunning}
              title="60(Top) 위치로 초기화 (R)"
            >
              <RotateCcw size={15} strokeWidth={2.2} />
              <span>초기화</span>
            </button>
          </div>
        )}

        {/* Time Timer Actions */}
        {clockMode === 'timer' && (
          <div className="stopwatch-actions">
            {isAlarmRinging ? (
              <button
                type="button"
                className="action-btn primary is-running is-alarm-btn"
                onClick={onStopAlarm}
              >
                <BellRing size={15} strokeWidth={2.4} />
                <span>알람 끄기</span>
              </button>
            ) : (
              <button
                type="button"
                className={`action-btn primary ${isTimerRunning ? 'is-running' : ''}`}
                onClick={onToggleTimer}
                disabled={!canStartTimer}
              >
                {isTimerRunning ? (
                  <>
                    <Pause size={15} strokeWidth={2.4} />
                    <span>일시정지</span>
                  </>
                ) : (
                  <>
                    <Play size={15} strokeWidth={2.4} />
                    <span>
                      {timerRemainingMs < timerDurationMs && timerRemainingMs > 0
                        ? '재개'
                        : '시작'}
                    </span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              className="action-btn secondary"
              onClick={onResetTimer}
              disabled={!canResetTimer && !isAlarmRinging}
              title="설정 시간으로 초기화 (R)"
            >
              <RotateCcw size={15} strokeWidth={2.2} />
              <span>초기화</span>
            </button>
            <button
              type="button"
              className={`icon-btn inline-icon ${timerSoundEnabled ? 'is-active' : ''}`}
              onClick={onToggleTimerSound}
              title={timerSoundEnabled ? '종료 알람음 끄기' : '종료 알람음 켜기'}
              aria-label={timerSoundEnabled ? '종료 알람음 끄기' : '종료 알람음 켜기'}
            >
              {timerSoundEnabled ? <Bell size={16} /> : <BellOff size={16} />}
            </button>
            <button
              type="button"
              className="icon-btn inline-icon"
              onClick={onTestAlarmSound}
              title="알람 소리 미리듣기"
              aria-label="알람 소리 미리듣기"
            >
              <Volume2 size={16} />
            </button>
          </div>
        )}

        {/* Fullscreen Button */}
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleFullscreen}
          title={isFullscreen ? '전체화면 종료 (F)' : '전체화면 (F)'}
          aria-label={isFullscreen ? '전체화면 종료' : '전체화면'}
        >
          {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
      </div>
    </section>
  );
};
