import { useMemo } from 'react';
import type { HeartsDensity } from '../types';

interface FloatingHeartsProps {
  enabled: boolean;
  density: HeartsDensity;
}

const COUNTS: Record<HeartsDensity, number> = {
  gentle: 10,
  medium: 20,
  shower: 36,
};

export function FloatingHearts({ enabled, density }: FloatingHeartsProps) {
  const hearts = useMemo(() => {
    const count = COUNTS[density] ?? 20;
    return Array.from({ length: count }, (_, i) => {
      const left = ((i * 37 + 11) % 98) + 1;
      const size = 14 + ((i * 13) % 20);
      const duration = 9 + ((i * 7) % 10);
      const delay = -((i * 2.3) % 12);
      const sway = ((i % 2 === 0 ? 1 : -1) * (20 + (i % 5) * 10)) + 'px';
      const rot = ((i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 8)) + 'deg';
      return { id: i, left, size, duration, delay, sway, rot };
    });
  }, [density]);

  if (!enabled) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-10" aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.id}
          className="floating-heart select-none"
          style={
            {
              left: `${h.left}%`,
              fontSize: `${h.size}px`,
              animationDuration: `${h.duration}s`,
              animationDelay: `${h.delay}s`,
              '--sway': h.sway,
              '--rot': h.rot,
            } as React.CSSProperties
          }
        >
          {h.id % 4 === 0 ? '💖' : h.id % 3 === 0 ? '💕' : '💗'}
        </span>
      ))}
    </div>
  );
}
