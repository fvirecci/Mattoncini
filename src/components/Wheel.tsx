import { useRef, useState } from "react";
import { MODELS, type Model } from "../data/models";
import { sfx } from "../audio";
import BrickIcon from "./BrickIcon";

const SEG_COLORS = ["#D01012", "#F7D117", "#0064B0", "#00963E", "#F57F20"];
const SPIN_MS = 4600;
const C = 160;

/** punto su circonferenza, angolo in gradi in senso orario partendo dall'alto */
function pt(deg: number, r: number): [number, number] {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
}

interface Props {
  onResult: (model: Model) => void;
}

export default function Wheel({ onResult }: Props) {
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const lastIdx = useRef(-1);
  const seg = 360 / MODELS.length;

  function spin() {
    if (spinning) return;
    setSpinning(true);
    sfx.whoosh();

    let i = Math.floor(Math.random() * MODELS.length);
    if (i === lastIdx.current) i = (i + 1 + Math.floor(Math.random() * (MODELS.length - 1))) % MODELS.length;
    lastIdx.current = i;

    const jitter = seg * (0.2 + Math.random() * 0.6);
    const targetLocal = (360 - (i * seg + jitter)) % 360;
    const current = ((rot % 360) + 360) % 360;
    const delta = 360 * 5 + (((targetLocal - current) % 360) + 360) % 360;
    setRot((r) => r + delta);

    // ticchettio che rallenta insieme alla ruota
    const ticks = 26;
    for (let k = 1; k <= ticks; k++) {
      const t = SPIN_MS * Math.pow(k / ticks, 2.15);
      window.setTimeout(() => sfx.tick(), t);
    }

    window.setTimeout(() => {
      setSpinning(false);
      onResult(MODELS[i]);
    }, SPIN_MS + 250);
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative w-full max-w-[330px]">
        {/* ruota */}
        <svg
          viewBox="0 0 320 320"
          className="w-full drop-shadow-[0_10px_0_rgba(34,38,43,0.18)]"
          style={{
            transform: `rotate(${rot}deg)`,
            transition: spinning
              ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.8, 0.14, 1)`
              : "none",
          }}
        >
          <circle cx={C} cy={C} r={154} fill="#22262B" />
          {MODELS.map((m, i) => {
            const a0 = i * seg;
            const a1 = (i + 1) * seg;
            const [x0, y0] = pt(a0, 148);
            const [x1, y1] = pt(a1, 148);
            const mid = a0 + seg / 2;
            return (
              <g key={m.id}>
                <path
                  d={`M ${C} ${C} L ${x0} ${y0} A 148 148 0 0 1 ${x1} ${y1} Z`}
                  fill={SEG_COLORS[i % SEG_COLORS.length]}
                  stroke="#22262B"
                  strokeWidth={1.5}
                />
                <g transform={`rotate(${mid} ${C} ${C})`}>
                  <text
                    x={C}
                    y={41}
                    textAnchor="middle"
                    fontFamily="'Baloo 2', sans-serif"
                    fontWeight={700}
                    fontSize={11.5}
                    letterSpacing={0.6}
                    fill="#FFFFFF"
                    stroke="rgba(20,22,25,0.35)"
                    strokeWidth={2.4}
                    style={{ paintOrder: "stroke" }}
                  >
                    {m.name.toUpperCase()}
                  </text>
                  <svg x={C - 19} y={50} width={38} height={38} viewBox="0 0 38 38" shapeRendering="crispEdges">
                    <BrickIcon model={m} size={38} />
                  </svg>
                </g>
              </g>
            );
          })}
          {/* pioli divisori */}
          {MODELS.map((m, i) => {
            const [px, py] = pt(i * seg, 148);
            return (
              <circle key={`peg-${m.id}`} cx={px} cy={py} r={5} fill="#FDF6DC" stroke="#22262B" strokeWidth={2} />
            );
          })}
          <circle cx={C} cy={C} r={154} fill="none" stroke="#22262B" strokeWidth={7} />
        </svg>

        {/* lancetta */}
        <svg viewBox="0 0 40 46" className="absolute -top-2 left-1/2 z-10 w-10 -translate-x-1/2 drop-shadow-[0_4px_2px_rgba(34,38,43,0.35)]">
          <path d="M20 43 L4 10 Q20 0 36 10 Z" fill="#D01012" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
        </svg>

        {/* mozzo centrale */}
        <div className="absolute left-1/2 top-1/2 flex aspect-square w-[27%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[5px] border-brick-ink bg-white shadow-[inset_0_-4px_0_rgba(34,38,43,0.15)]">
          <svg viewBox="0 0 48 42" className="w-3/5">
            <circle cx={15} cy={10} r={7} fill="#F0524A" stroke="#9C0C0E" strokeWidth={2.5} />
            <circle cx={33} cy={10} r={7} fill="#F0524A" stroke="#9C0C0E" strokeWidth={2.5} />
            <rect x={4} y={12} width={40} height={26} rx={5} fill="#D01012" stroke="#9C0C0E" strokeWidth={2.5} />
          </svg>
        </div>
      </div>

      <button
        onClick={spin}
        disabled={spinning}
        className={`btn-chunky border-brick-yellow-dark bg-brick-yellow px-12 py-3.5 text-2xl font-extrabold tracking-wide text-brick-ink shadow-[0_8px_0_rgba(34,38,43,0.15)] ${
          spinning ? "" : "anim-pulse-soft"
        }`}
      >
        {spinning ? "STA GIRANDO…" : "GIRA!"}
      </button>
    </div>
  );
}
