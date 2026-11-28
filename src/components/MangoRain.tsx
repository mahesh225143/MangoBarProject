import { useEffect, useState } from 'react';

type DropKind = 'mango' | 'cube' | 'leaf';

interface DropItem {
  id: number;
  kind: DropKind;
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  driftPx: string;
  spinDeg: string;
}

const KINDS: DropKind[] = ['mango', 'cube', 'mango', 'leaf', 'mango', 'cube'];

function DropGraphic({ item }: { item: DropItem }) {
  if (item.kind === 'leaf') {
    return (
      <svg width={item.sizePx} height={item.sizePx} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path
          d="M32 8C18 8 9 17 8 31C22 30 31 21 32 8Z"
          fill="#16a45c"
        />
        <path d="M10 29L27 12" stroke="#fff8df" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (item.kind === 'cube') {
    return (
      <svg width={item.sizePx} height={item.sizePx} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="28" height="28" rx="8" fill="#ffb800" />
        <rect x="8" y="8" width="10" height="6" rx="3" fill="#ffe981" fillOpacity="0.7" />
      </svg>
    );
  }

  return (
    <svg width={item.sizePx} height={item.sizePx} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`rain-g-${item.id}`} x1="16" y1="12" x2="50" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE14D" />
          <stop offset="55%" stopColor="#ffc928" />
          <stop offset="100%" stopColor="#f15a24" />
        </linearGradient>
      </defs>
      <path d="M34.5 11.5C27 7 20 9.5 19 15C25.5 17 31 15 34.5 11.5Z" fill="#13834c" />
      <path
        d="M34 12C45.5 12 52 21 50.5 34C49 46.5 39 57 27.5 57C18 57 13 49.5 14 40.5C15 32.5 20.5 29 21 22C21.5 15.5 26.5 12 34 12Z"
        fill={`url(#rain-g-${item.id})`}
      />
    </svg>
  );
}

export function MangoRain() {
  const [drops, setDrops] = useState<DropItem[]>([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) return;

    let counter = 1;
    const spawnDrop = () => {
      const id = counter++;
      const kind = KINDS[id % KINDS.length];
      const item: DropItem = {
        id,
        kind,
        leftPercent: Math.round(4 + ((id * 37) % 90)),
        sizePx: 22 + ((id * 7) % 16),
        durationSec: 4.5 + ((id * 3) % 3) * 0.7,
        driftPx: `${id % 2 === 0 ? 28 : -28}px`,
        spinDeg: `${id % 2 === 0 ? 340 : -320}deg`,
      };

      setDrops((prev) => [...prev.slice(-11), item]);
    };

    // Initial gentle burst
    for (let i = 0; i < 6; i++) {
      window.setTimeout(spawnDrop, i * 260);
    }

    const interval = window.setInterval(spawnDrop, 1100);
    return () => window.clearInterval(interval);
  }, []);

  if (drops.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {drops.map((drop) => (
        <div
          key={drop.id}
          className="animate-mango-fall absolute -top-24"
          style={
            {
              left: `${drop.leftPercent}%`,
              animationDuration: `${drop.durationSec}s`,
              '--mango-drift': drop.driftPx,
              '--mango-spin': drop.spinDeg,
            } as React.CSSProperties
          }
        >
          <DropGraphic item={drop} />
        </div>
      ))}
    </div>
  );
}
