import { useEffect, useMemo, useState, type CSSProperties } from "react";

const CONFETTI_COLORS = ["#D01012", "#F7D117", "#0064B0", "#00963E", "#F57F20", "#FFFFFF"];

interface Piece {
  left: number;
  size: number;
  color: string;
  sway: number;
  spin: number;
  dur: number;
  delay: number;
  round: boolean;
}

export default function Confetti({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(true);

  const pieces = useMemo<Piece[]>(
    () =>
      Array.from({ length: 90 }, () => ({
        left: Math.random() * 100,
        size: 7 + Math.random() * 8,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        sway: (Math.random() - 0.5) * 240,
        spin: 360 + Math.random() * 720,
        dur: 2.2 + Math.random() * 1.5,
        delay: Math.random() * 0.45,
        round: Math.random() > 0.6,
      })),
    [],
  );

  useEffect(() => {
    const t1 = window.setTimeout(() => setVisible(false), 4200);
    const t2 = window.setTimeout(onDone, 4400);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.round ? p.size : p.size * 1.4,
              backgroundColor: p.color,
              borderRadius: p.round ? "50%" : 3,
              "--sway": `${p.sway}px`,
              "--spin": `${p.spin}deg`,
              "--dur": `${p.dur}s`,
              "--delay": `${p.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
