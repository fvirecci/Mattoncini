import type { Model } from "../data/models";
import { cellCount } from "../data/models";
import BrickIcon from "./BrickIcon";

function Star({ delay }: { delay: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="anim-star h-11 w-11 drop-shadow-[0_3px_0_rgba(199,163,0,0.6)]"
      style={{ animationDelay: `${delay}s` }}
    >
      <path
        d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"
        fill="#F7D117"
        stroke="#C7A300"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface Props {
  model: Model;
  onSpinAgain: () => void;
  onClose: () => void;
}

export default function WinModal({ model, onSpinAgain, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-brick-ink/60 p-5 backdrop-blur-[2px]">
      <div className="anim-pop w-full max-w-sm rounded-3xl border-4 border-brick-ink bg-white p-6 text-center shadow-[0_12px_0_rgba(34,38,43,0.35)]">
        <div className="flex justify-center gap-1.5">
          <Star delay={0.15} />
          <Star delay={0.35} />
          <Star delay={0.55} />
        </div>

        <h2 className="mt-2 font-display text-3xl font-extrabold leading-tight text-brick-red">
          CAPOLAVORO!
        </h2>
        <p className="mt-1 font-body text-sm font-bold text-brick-ink/70">
          Hai costruito {cellCount(model)} mattoncini senza mollare!
        </p>

        <div className="mx-auto mt-4 flex w-fit items-center gap-4 rounded-2xl border-b-4 border-brick-yellow-dark bg-brick-yellow px-5 py-3">
          <BrickIcon model={model} size={72} studs />
          <div className="text-left">
            <p className="font-display text-xl font-extrabold leading-none text-brick-ink">
              {model.name}
            </p>
            <p className="mt-1 font-body text-xs font-extrabold text-brick-ink/60">
              +1 trofeo sullo scaffale
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            onClick={onSpinAgain}
            className="btn-chunky border-brick-red-dark bg-brick-red px-6 py-3 text-lg font-extrabold text-white"
          >
            GIRA ANCORA LA RUOTA
          </button>
          <button
            onClick={onClose}
            className="btn-chunky border-[#C3CAD1] bg-white px-6 py-2.5 text-base font-extrabold text-brick-ink"
          >
            Continua a costruire
          </button>
        </div>
      </div>
    </div>
  );
}
