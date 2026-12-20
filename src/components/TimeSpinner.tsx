import React, { useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface TimeSpinnerProps {
  remainingMs: number;
  onAdjustSeconds: (deltaSeconds: number) => void;
}

const MAX_TIMER_MS = 60 * 60 * 1000;

interface SpinnerUnitProps {
  label: string;
  stepSeconds: number;
  canIncrease: boolean;
  canDecrease: boolean;
  onAdjust: (deltaSeconds: number) => void;
}

const SpinnerUnit: React.FC<SpinnerUnitProps> = ({
  label,
  stepSeconds,
  canIncrease,
  canDecrease,
  onAdjust,
}) => {
  const holdTimeoutRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);
  const onAdjustRef = useRef(onAdjust);
  onAdjustRef.current = onAdjust;

  const stopHold = () => {
    if (holdTimeoutRef.current !== null) {
      window.clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  };

  useEffect(() => stopHold, []);

  const startHold = (delta: number) => {
    stopHold();
    onAdjustRef.current(delta);
    holdTimeoutRef.current = window.setTimeout(() => {
      holdIntervalRef.current = window.setInterval(() => {
        onAdjustRef.current(delta);
      }, 85);
    }, 340);
  };

  return (
    <div className="spinner-unit" aria-label={`${label} 조절 스피너`}>
      <span className="spinner-unit-label">{label}</span>
      <div className="spinner-rocker">
        <button
          type="button"
          className="spinner-btn spinner-btn-up"
          disabled={!canIncrease}
          onPointerDown={(e) => {
            if (!canIncrease) return;
            e.preventDefault();
            startHold(stepSeconds);
          }}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (canIncrease) onAdjust(stepSeconds);
            }
          }}
          aria-label={`${label} 1 증가`}
          title={`${label} +1`}
        >
          <ChevronUp size={12} strokeWidth={2.6} />
        </button>
        <button
          type="button"
          className="spinner-btn spinner-btn-down"
          disabled={!canDecrease}
          onPointerDown={(e) => {
            if (!canDecrease) return;
            e.preventDefault();
            startHold(-stepSeconds);
          }}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (canDecrease) onAdjust(-stepSeconds);
            }
          }}
          aria-label={`${label} 1 감소`}
          title={`${label} -1`}
        >
          <ChevronDown size={12} strokeWidth={2.6} />
        </button>
      </div>
    </div>
  );
};

export const TimeSpinner: React.FC<TimeSpinnerProps> = ({
  remainingMs,
  onAdjustSeconds,
}) => {
  const canIncrease = remainingMs < MAX_TIMER_MS;
  const canDecrease = remainingMs > 0;

  return (
    <div className="inline-spinner-group" aria-label="분, 초 시간 조절">
      <SpinnerUnit
        label="분"
        stepSeconds={60}
        canIncrease={canIncrease}
        canDecrease={canDecrease}
        onAdjust={onAdjustSeconds}
      />
      <SpinnerUnit
        label="초"
        stepSeconds={1}
        canIncrease={canIncrease}
        canDecrease={canDecrease}
        onAdjust={onAdjustSeconds}
      />
    </div>
  );
};
