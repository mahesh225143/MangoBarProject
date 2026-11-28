import { useEffect, useState } from 'react';

interface FallPiece {
  id: number;
  glyph: string;
  left: string;
  fontSize: string;
  animationDelay: string;
  animationDuration: string;
}

const GLYPHS = ['🥭', '🥭', '🍃', '🟨'];

export function MangoRain() {
  const [pieces, setPieces] = useState<FallPiece[]>([]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const generated: FallPiece[] = Array.from({ length: 34 }, (_, idx) => ({
      id: idx,
      glyph: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
      left: `${Math.random() * 100}%`,
      fontSize: `${22 + Math.random() * 28}px`,
      animationDelay: `${Math.random() * 1.8}s`,
      animationDuration: `${3.5 + Math.random() * 2.5}s`,
    }));

    setPieces(generated);
    const timer = window.setTimeout(() => setPieces([]), 7500);
    return () => window.clearTimeout(timer);
  }, []);

  if (pieces.length === 0) return null;

  return (
    <div className="mango-rain" id="mangoRain" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="fall"
          style={{
            left: p.left,
            fontSize: p.fontSize,
            animationDelay: p.animationDelay,
            animationDuration: p.animationDuration,
          }}
        >
          {p.glyph}
        </span>
      ))}
    </div>
  );
}
