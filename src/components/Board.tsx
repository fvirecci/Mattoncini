import { useRef } from "react";
import { COLORS, GRID, type ColorKey, type Model } from "../data/models";

interface Props {
  board: (ColorKey | null)[];
  challenge: Model | null;
  hint: boolean;
  onStrokeStart: () => void;
  onPaint: (idx: number) => void;
}

export default function Board({ board, challenge, hint, onStrokeStart, onPaint }: Props) {
  const gridRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const lastIdx = useRef(-1);

  function paintAt(e: React.PointerEvent) {
    const el = gridRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.min(Math.max(e.clientX - rect.left, 0), rect.width - 1);
    const y = Math.min(Math.max(e.clientY - rect.top, 0), rect.height - 1);
    const col = Math.floor((x / rect.width) * GRID);
    const row = Math.floor((y / rect.height) * GRID);
    const idx = row * GRID + col;
    if (idx === lastIdx.current) return;
    lastIdx.current = idx;
    onPaint(idx);
  }

  return (
    <div
      ref={gridRef}
      className="grid aspect-square w-full touch-none select-none grid-cols-8 gap-[3px] rounded-2xl border-4 border-[#b7c9d5] bg-[#cfe0ea] p-[7px] shadow-[inset_0_4px_0_rgba(34,38,43,0.14),0_10px_0_rgba(34,38,43,0.1)]"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        dragging.current = true;
        lastIdx.current = -1;
        onStrokeStart();
        paintAt(e);
      }}
      onPointerMove={(e) => {
        if (dragging.current) paintAt(e);
      }}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      {board.map((value, idx) => {
        const r = Math.floor(idx / GRID);
        const c = idx % GRID;
        const tCh = challenge ? challenge.grid[r][c] : ".";
        const target = tCh === "." ? null : (tCh as ColorKey);
        const correct = challenge !== null && target !== null && value === target;

        return (
          <div
            key={idx}
            className={`relative rounded-[5px] ${
              value ? "" : "bg-[#e6eef4] shadow-[inset_0_2px_3px_rgba(34,38,43,0.12)]"
            }`}
          >
            {/* traccia fantasma */}
            {!value && hint && target && (
              <div
                className="absolute inset-0 rounded-[5px]"
                style={{
                  backgroundColor: `${COLORS[target].hex}2B`,
                  boxShadow: `inset 0 0 0 2px ${COLORS[target].hex}55`,
                }}
              />
            )}

            {/* mattoncino piazzato */}
            {value && (
              <div
                key={`${idx}-${value}`}
                className="anim-brick absolute inset-0 flex items-center justify-center rounded-[5px]"
                style={{
                  backgroundColor: COLORS[value].hex,
                  boxShadow: `inset 0 -3px 0 ${COLORS[value].dark}, inset 0 2px 0 rgba(255,255,255,0.28)${
                    value === "W" ? ", inset 0 0 0 1.5px #C3CAD1" : ""
                  }`,
                }}
              >
                <span
                  className="aspect-square w-[56%] rounded-full"
                  style={{
                    background: `radial-gradient(circle at 34% 30%, ${COLORS[value].light}, ${COLORS[value].hex} 72%)`,
                    boxShadow: `inset 0 0 0 1.5px ${COLORS[value].dark}88`,
                  }}
                />
              </div>
            )}

            {/* puntino: mattoncino giusto al posto giusto */}
            {correct && (
              <span className="pointer-events-none absolute right-[3px] top-[3px] h-1.5 w-1.5 rounded-full bg-white/85 shadow-[0_0_0_1px_rgba(34,38,43,0.15)]" />
            )}
          </div>
        );
      })}
    </div>
  );
}
