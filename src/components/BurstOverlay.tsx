export interface BurstItem {
  id: number;
  emoji: string;
  x: number;
  y: number;
  bx: string;
  by: string;
  brot: string;
}

export function BurstOverlay({ items }: { items: BurstItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden" aria-hidden="true">
      {items.map((item) => (
        <span
          key={item.id}
          className="burst-particle text-2xl select-none"
          style={
            {
              left: `${item.x}px`,
              top: `${item.y}px`,
              '--bx': item.bx,
              '--by': item.by,
              '--brot': item.brot,
            } as React.CSSProperties
          }
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
}
