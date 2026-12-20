import React, { useMemo } from 'react';
import {
  MINUTE_HAND_SPEC,
  SECOND_HAND_SPEC,
  type MotionMode,
} from '../types/clock';

interface PaceClockFaceProps {
  secondRotationDegrees: number;
  minuteRotationDegrees: number;
  motionMode: MotionMode;
  resetGeneration: number;
}

const CX = 300;
const CY = 300;
const DIAL_NUMBERS = [60, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] as const;

export const PaceClockFace: React.FC<PaceClockFaceProps> = ({
  secondRotationDegrees,
  minuteRotationDegrees,
  motionMode,
  resetGeneration,
}) => {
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

  const secondHandStyle: React.CSSProperties = {
    transform: `rotate(${secondRotationDegrees}deg)`,
    transformOrigin: `${CX}px ${CY}px`,
    transition:
      motionMode === 'tick'
        ? 'transform 115ms cubic-bezier(0.22, 1.32, 0.36, 1)'
        : 'none',
    willChange: 'transform',
  };

  const minuteHandStyle: React.CSSProperties = {
    transform: `rotate(${minuteRotationDegrees}deg)`,
    transformOrigin: `${CX}px ${CY}px`,
    transition: motionMode === 'tick' ? 'transform 160ms ease-out' : 'none',
    willChange: 'transform',
  };

  return (
    <div
      className="clock-housing"
      role="img"
      aria-label="빨간 초침과 노란 분침이 있는 수영장 훈련시계"
    >
      <svg
        viewBox="0 0 600 600"
        className="clock-svg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Outer molded white plastic wall-clock casing */}
          <linearGradient id="casing-outer" x1="16%" y1="12%" x2="86%" y2="88%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#F5F7FA" />
            <stop offset="82%" stopColor="#E1E6EC" />
            <stop offset="100%" stopColor="#CFD6DF" />
          </linearGradient>

          {/* Outer bevel highlight ring */}
          <linearGradient id="casing-rim" x1="14%" y1="10%" x2="86%" y2="90%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#EEF1F5" />
            <stop offset="100%" stopColor="#D3DAE3" />
          </linearGradient>

          {/* Inner recessed bezel slope */}
          <linearGradient id="inner-bevel" x1="16%" y1="14%" x2="84%" y2="86%">
            <stop offset="0%" stopColor="#CFD6DF" />
            <stop offset="38%" stopColor="#E7ECF2" />
            <stop offset="72%" stopColor="#F9FAFC" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>

          {/* Matte white dial face */}
          <radialGradient id="dial-face" cx="42%" cy="36%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#FBFBFD" />
            <stop offset="93%" stopColor="#F2F4F8" />
            <stop offset="100%" stopColor="#E6EBF1" />
          </radialGradient>

          {/* Recessed bezel shadow on dial rim */}
          <radialGradient id="dial-inner-shadow" cx="52%" cy="52%" r="50%">
            <stop offset="88%" stopColor="#000000" stopOpacity="0" />
            <stop offset="96%" stopColor="#1E293B" stopOpacity="0.045" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.14" />
          </radialGradient>

          {/* 3D center hub white cap */}
          <radialGradient id="center-cap-fill" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#F4F6F9" />
            <stop offset="100%" stopColor="#DCE2EA" />
          </radialGradient>

          {/* Metallic center pin */}
          <radialGradient id="center-pin-fill" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#E5E9F0" />
            <stop offset="60%" stopColor="#A6B0BD" />
            <stop offset="100%" stopColor="#6B7584" />
          </radialGradient>

          {/* Yellow minute hand gradient */}
          <linearGradient id="hand-grad-minute" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={MINUTE_HAND_SPEC.highlight} />
            <stop offset="48%" stopColor={MINUTE_HAND_SPEC.fill} />
            <stop offset="100%" stopColor={MINUTE_HAND_SPEC.shade} />
          </linearGradient>

          {/* Red second hand gradient */}
          <linearGradient id="hand-grad-second" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={SECOND_HAND_SPEC.highlight} />
            <stop offset="48%" stopColor={SECOND_HAND_SPEC.fill} />
            <stop offset="100%" stopColor={SECOND_HAND_SPEC.shade} />
          </linearGradient>

          {/* Directional cast shadow for minute hand (closer to dial) */}
          <filter
            id="minute-hand-shadow"
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
          >
            <feDropShadow
              dx="1.8"
              dy="3.2"
              stdDeviation="2.4"
              floodColor="#0F172A"
              floodOpacity="0.18"
            />
          </filter>

          {/* Directional cast shadow for second hand (elevated above minute hand) */}
          <filter
            id="second-hand-shadow"
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
          >
            <feDropShadow
              dx="2.8"
              dy="4.8"
              stdDeviation="3.2"
              floodColor="#0F172A"
              floodOpacity="0.23"
            />
          </filter>

          <filter
            id="cap-shadow"
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
          >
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
        <circle cx={CX} cy={CY} r="297" fill="url(#casing-outer)" />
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
        <circle cx={CX} cy={CY} r="287" fill="url(#casing-rim)" />
        <circle cx={CX} cy={CY} r="277" fill="url(#inner-bevel)" />

        {/* Crisp white dial face */}
        <circle cx={CX} cy={CY} r="270" fill="url(#dial-face)" />

        {/* 60 Tick Marks */}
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

        {/* Classic Condensed Upright Numerals: 60, 5, 10 ... 55 */}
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
          fill="url(#dial-inner-shadow)"
          pointerEvents="none"
        />

        {/* Yellow Minute Hand (shorter, broader blade — rendered underneath second hand) */}
        <g filter="url(#minute-hand-shadow)">
          <g key={`min-${resetGeneration}`} style={minuteHandStyle}>
            <polygon
              points={`
                ${CX - 9.8},${CY}
                ${CX - 6.8},${CY - 174}
                ${CX},${CY - 184}
                ${CX + 6.8},${CY - 174}
                ${CX + 9.8},${CY}
              `}
              fill="url(#hand-grad-minute)"
              stroke="rgba(154, 114, 4, 0.5)"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Red Second Hand (long sleek blade reaching into tick marks) */}
        <g filter="url(#second-hand-shadow)">
          <g key={`sec-${resetGeneration}`} style={secondHandStyle}>
            <polygon
              points={`
                ${CX - 7.4},${CY}
                ${CX - 5.1},${CY - 250}
                ${CX + 5.1},${CY - 250}
                ${CX + 7.4},${CY}
              `}
              fill="url(#hand-grad-second)"
              stroke="rgba(15, 23, 42, 0.12)"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* White 3D Center Hub Cap + Metallic Center Pin */}
        <g filter="url(#cap-shadow)">
          <circle
            cx={CX}
            cy={CY}
            r="27.5"
            fill="url(#center-cap-fill)"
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
          <circle cx={CX} cy={CY} r="4.2" fill="url(#center-pin-fill)" />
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
