import { useEffect, useState } from 'react';

interface MangoDrop {
  id: number;
  leftPercent: number;
  sizePx: number;
  delaySec: number;
  durationSec: number;
  driftPx: string;
  spinDeg: string;
}

const MANGO_DROPS: MangoDrop[] = [
  { id: 1, leftPercent: 6, sizePx: 32, delaySec: 0.05, durationSec: 3.4, driftPx: '26px', spinDeg: '190deg' },
  { id: 2, leftPercent: 14, sizePx: 26, delaySec: 0.35, durationSec: 4.1, driftPx: '-22px', spinDeg: '-210deg' },
  { id: 3, leftPercent: 22, sizePx: 36, delaySec: 0.15, durationSec: 3.7, driftPx: '34px', spinDeg: '240deg' },
  { id: 4, leftPercent: 31, sizePx: 26, delaySec: 0.65, durationSec: 4.3, driftPx: '-18px', spinDeg: '180deg' },
  { id: 5, leftPercent: 40, sizePx: 34, delaySec: 0.2, durationSec: 3.6, driftPx: '28px', spinDeg: '-220deg' },
  { id: 6, leftPercent: 49, sizePx: 28, delaySec: 0.85, durationSec: 4.0, driftPx: '-28px', spinDeg: '230deg' },
  { id: 7, leftPercent: 57, sizePx: 38, delaySec: 0.1, durationSec: 3.8, driftPx: '20px', spinDeg: '-200deg' },
  { id: 8, leftPercent: 66, sizePx: 28, delaySec: 0.55, durationSec: 4.4, driftPx: '-24px', spinDeg: '190deg' },
  { id: 9, leftPercent: 74, sizePx: 34, delaySec: 0.25, durationSec: 3.5, driftPx: '30px', spinDeg: '-240deg' },
  { id: 10, leftPercent: 83, sizePx: 30, delaySec: 0.7, durationSec: 4.2, driftPx: '-20px', spinDeg: '210deg' },
  { id: 11, leftPercent: 91, sizePx: 34, delaySec: 0.4, durationSec: 3.9, driftPx: '-32px', spinDeg: '-190deg' },
  { id: 12, leftPercent: 18, sizePx: 24, delaySec: 1.05, durationSec: 4.1, driftPx: '18px', spinDeg: '165deg' },
  { id: 13, leftPercent: 62, sizePx: 26, delaySec: 1.15, durationSec: 4.2, driftPx: '-16px', spinDeg: '-175deg' },
  { id: 14, leftPercent: 87, sizePx: 28, delaySec: 0.95, durationSec: 3.8, driftPx: '-26px', spinDeg: '185deg' },
];

function MangoSvg({ size, gradientId }: { size: number; gradientId: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="16" y1="12" x2="50" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE14D" />
          <stop offset="55%" stopColor="#ffc928" />
          <stop offset="100%" stopColor="#f15a24" />
        </linearGradient>
      </defs>
      <path d="M34 11C34.5 7 37 4.5 40 4" stroke="#075b35" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M34.5 11.5C27 7 20 9.5 19 15C25.5 17 31 15 34.5 11.5Z" fill="#13834c" />
      <path
        d="M34 12C45.5 12 52 21 50.5 34C49 46.5 39 57 27.5 57C18 57 13 49.5 14 40.5C15 32.5 20.5 29 21 22C21.5 15.5 26.5 12 34 12Z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="M27 19C23.5 22 22.5 27 23.5 31"
        stroke="#FFFDF5"
        strokeOpacity="0.65"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MangoRain() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) return;

    setVisible(true);
    const cleanupTimer = window.setTimeout(() => {
      setVisible(false);
    }, 6200);

    return () => window.clearTimeout(cleanupTimer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {MANGO_DROPS.map((drop) => (
        <div
          key={drop.id}
          className="animate-mango-fall absolute -top-24"
          style={
            {
              left: `${drop.leftPercent}%`,
              animationDelay: `${drop.delaySec}s`,
              animationDuration: `${drop.durationSec}s`,
              '--mango-drift': drop.driftPx,
              '--mango-spin': drop.spinDeg,
            } as React.CSSProperties
          }
        >
          <MangoSvg size={drop.sizePx} gradientId={`mango-drop-grad-${drop.id}`} />
        </div>
      ))}
    </div>
  );
}
