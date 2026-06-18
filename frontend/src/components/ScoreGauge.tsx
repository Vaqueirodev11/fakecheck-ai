'use client';

import { getScoreLabel } from '@/lib/utils';

interface Props {
  score: number;
  size?: number;
}

function getStrokeColor(score: number): string {
  if (score <= 20) return '#ef4444';
  if (score <= 40) return '#f97316';
  if (score <= 60) return '#eab308';
  if (score <= 80) return '#3b82f6';
  return '#22c55e';
}

function getTextColor(score: number): string {
  if (score <= 20) return '#f87171';
  if (score <= 40) return '#fb923c';
  if (score <= 60) return '#facc15';
  if (score <= 80) return '#60a5fa';
  return '#4ade80';
}

export function ScoreGauge({ score, size = 200 }: Props) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const strokeColor = getStrokeColor(score);
  const textColor = getTextColor(score);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
            className="score-ring"
            style={{ filter: `drop-shadow(0 0 12px ${strokeColor}80)` }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-black tabular-nums leading-none"
            style={{ fontSize: Math.round(size * 0.24), color: textColor }}
          >
            {score}
          </span>
          <span className="text-slate-500 font-medium mt-1" style={{ fontSize: Math.round(size * 0.09) }}>
            / 100
          </span>
        </div>
      </div>

      <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: textColor }}>
        {getScoreLabel(score)}
      </span>
    </div>
  );
}
