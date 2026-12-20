import React, { useCallback, useMemo, useRef, useState } from 'react';

interface TimeTimerFaceProps {
  /** Remaining minutes (0..60, fractional during countdown) */
  remainingMinutes: number;
  /** Whether countdown has finished */
  isFinished: boolean;
  /** Called when user drags or taps the dial to set minutes (0..60) */
  onSetMinutes: (minutes: number) => void;
}

const CX = 300;
const CY = 300;
const DISK_RADIUS = 259;
const DIAL_NUMBERS = [60, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] as const;

function buildWedgePath(remainingMinutes: number): string {
  const clamped = Math.max(0, Math.min(60, remainingMinutes));
  if (clamped <= 0) return '';
  if (clamped >= 59.999) return 'FULL';

  const angleDeg = (clamped / 60) * 360;
  const endRad = ((angleDeg - 90) * Math.PI) / 180;
  const startX = CX;
  const startY = CY - DISK_RADIUS;
  const endX = CX + DISK_RADIUS * Math.cos(endRad);
  const endY = CY + DISK_RADIUS * Math.sin(endRad);
  const largeArcFlag = angleDeg > 180 ? 1 : 0;

  return `M ${CX} ${CY} L ${startX} ${startY} A ${DISK_RADIUS} ${DISK_RADIUS} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`;
}

export const TimeTimerFace: React.FC<TimeTimerFaceProps> = ({
  remainingMinutes,
  isFinished,
  onSetMinutes,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const lastMinutesRef = useRef<number>(Math.round(remainingMinutes));

  const ticks = useMemo(() => {
    return Array.from({ length: 60 }, (_, index) => ({
      index,
      isMajor: index % 5 === 0,
      angle: index * 6,
    }));
  }, []);

  const numbers = useMemo(() => {
    const radius = 197;
    return DIAL_NUMBERS.map((num, idx) => {
      const angleRad = ((idx * 30 - 90) * Math.PI) / 180;
      const x = CX + radius * Math.cos(angleRad);
      const y = CY + radius * Math.sin(angleRad);
      return { num, x, y };
    });
  }, []);

  const updateFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return;

      const rect = svg.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = clientX - centerX;
      const dy = clientY - centerY;

      if (Math.hypot(dx, dy) < rect.width * 0.04) return;

      let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      if (deg < 0) deg += 360;

      let mins = Math.round(deg / 6);
      if (mins === 0 && lastMinutesRef.current >= 45) {
        mins = 60;
      } else if (mins === 60 && lastMinutesRef.current <= 15) {
        mins = 0;
      }

      lastMinutesRef.current = mins;
      onSetMinutes(mins);
    },
    [onSetMinutes]
  );

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    lastMinutesRef.current = Math.round(remainingMinutes);
    setIsDragging(true);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const wedgePath = buildWedgePath(remainingMinutes);

  return (
    <div
      className={`clock-housing ${isFinished ? 'is-finished' : ''}`}
      role="slider"
      aria-label="타임타이머 수영장 훈련시계 다이얼 (드래그하여 시간 설정)"
      aria-valuemin={0}
      aria-valuemax={60}
      aria-valuenow={Math.round(remainingMinutes)}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 600 600"
        className={`clock-svg timer-interactive ${isDragging ? 'is-dragging' : ''}`}
        xmlns="http://www.w3.org/2000/svg"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <defs>
          {/* Outer molded white plastic wall-clock casing (identical to PaceClockFace) */}
          <linearGradient id="tt-casing-outer" x1="16%" y1="12%" x2="86%" y2="88%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#F5F7FA" />
            <stop offset="82%" stopColor="#E1E6EC" />
            <stop offset="100%" stopColor="#CFD6DF" />
          </linearGradient>

          {/* Outer bevel highlight ring */}
          <linearGradient id="tt-casing-rim" x1="14%" y1="10%" x2="86%" y2="90%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#EEF1F5" />
            <stop offset="100%" stopColor="#D3DAE3" />
          </linearGradient>

          {/* Inner recessed bezel slope */}
          <linearGradient id="tt-inner-bevel" x1="16%" y1="14%" x2="84%" y2="86%">
            <stop offset="0%" stopColor="#CFD6DF" />
            <stop offset="38%" stopColor="#E7ECF2" />
            <stop offset="72%" stopColor="#F9FAFC" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>

          {/* Matte white dial face */}
          <radialGradient id="tt-dial-face" cx="42%" cy="36%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#FBFBFD" />
            <stop offset="93%" stopColor="#F2F4F8" />
            <stop offset="100%" stopColor="#E6EBF1" />
          </radialGradient>

          {/* Recessed bezel shadow on dial rim */}
          <radialGradient id="tt-dial-inner-shadow" cx="52%" cy="52%" r="50%">
            <stop offset="88%" stopColor="#000000" stopOpacity="0" />
            <stop offset="96%" stopColor="#1E293B" stopOpacity="0.045" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.14" />
          </radialGradient>

          {/* Iconic Time Timer vivid red countdown disk */}
          <radialGradient id="tt-red-disk" cx="44%" cy="38%" r="66%">
            <stop offset="0%" stopColor="#F53D36" />
            <stop offset="70%" stopColor="#EC2B24" />
            <stop offset="100%" stopColor="#DA201A" />
          </radialGradient>

          {/* 3D center hub white cap */}
          <radialGradient id="tt-center-cap-fill" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#F4F6F9" />
            <stop offset="100%" stopColor="#DCE2EA" />
          </radialGradient>

          {/* Metallic center pin */}
          <radialGradient id="tt-center-pin-fill" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#E5E9F0" />
            <stop offset="60%" stopColor="#A6B0BD" />
            <stop offset="100%" stopColor="#6B7584" />
          </radialGradient>

          <filter id="tt-cap-shadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow
              dx="1.2"
              dy="2.4"
              stdDeviation="2.4"
              floodColor="#0F172A"
              floodOpacity="0.2"
            />
          </filter>
        </defs>

        {/* Outer white molded frame */}
        <circle cx={CX} cy={CY} r="297" fill="url(#tt-casing-outer)" />
        <circle
          cx={CX}
          cy={CY}
          r="296.2"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />

        {/* Stepped bezel rim */}
        <circle cx={CX} cy={CY} r="287" fill="url(#tt-casing-rim)" />
        <circle cx={CX} cy={CY} r="277" fill="url(#tt-inner-bevel)" />

        {/* Crisp white dial face */}
        <circle cx={CX} cy={CY} r="270" fill="url(#tt-dial-face)" />

        {/* Time Timer Red Countdown Pie Wedge (clockwise from 60) */}
        {wedgePath === 'FULL' ? (
          <circle
            cx={CX}
            cy={CY}
            r={DISK_RADIUS}
            fill="url(#tt-red-disk)"
            fillOpacity="0.9"
          />
        ) : wedgePath ? (
          <path d={wedgePath} fill="url(#tt-red-disk)" fillOpacity="0.9" />
        ) : null}

        {/* 60 Tick Marks (identical to PaceClockFace, layered cleanly over red wedge) */}
        <g aria-hidden="true">
          {ticks.map(({ index, isMajor, angle }) =>
            isMajor ? (
              <rect
                key={index}
                x={CX - 6}
                y={CY - 259}
                width="12"
                height="24"
                rx="0.9"
                fill="#11151A"
                transform={`rotate(${angle} ${CX} ${CY})`}
              />
            ) : (
              <rect
                key={index}
                x={CX - 1.9}
                y={CY - 259}
                width="3.8"
                height="16.5"
                rx="0.6"
                fill="#181D24"
                transform={`rotate(${angle} ${CX} ${CY})`}
              />
            )
          )}
        </g>

        {/* Classic Condensed Upright Numerals: 60, 5, 10 ... 55 (identical to PaceClockFace) */}
        <g aria-hidden="true">
          {numbers.map(({ num, x, y }) => (
            <text
              key={num}
              x={x}
              y={y + 1.5}
              textAnchor="middle"
              dominantBaseline="central"
              className="clock-numeral"
            >
              {num}
            </text>
          ))}
        </g>

        {/* Soft recessed bezel shadow over outer dial edge */}
        <circle
          cx={CX}
          cy={CY}
          r="270"
          fill="url(#tt-dial-inner-shadow)"
          pointerEvents="none"
        />

        {/* White 3D Center Hub Cap + Metallic Center Pin (identical to PaceClockFace) */}
        <g filter="url(#tt-cap-shadow)">
          <circle
            cx={CX}
            cy={CY}
            r="27.5"
            fill="url(#tt-center-cap-fill)"
            stroke="#E2E8F0"
            strokeWidth="1.2"
          />
          <circle
            cx={CX}
            cy={CY}
            r="25"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.85"
            strokeWidth="1"
          />
          <circle cx={CX} cy={CY} r="4.2" fill="url(#tt-center-pin-fill)" />
        </g>

        {/* Subtle diagonal daylight reflection sheen */}
        <ellipse
          cx="225"
          cy="175"
          rx="165"
          ry="92"
          transform="rotate(-28 225 175)"
          fill="#FFFFFF"
          fillOpacity="0.07"
          pointerEvents="none"
        />
      </svg>
    </div>
  );
};
