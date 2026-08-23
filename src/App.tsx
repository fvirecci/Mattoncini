import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Wheel from "./components/Wheel";
import Board from "./components/Board";
import BrickIcon from "./components/BrickIcon";
import Confetti from "./components/Confetti";
import WinModal from "./components/WinModal";
import { sfx, setSoundEnabled } from "./audio";
import {
  COLORS,
  MODELS,
  PALETTE_KEYS,
  cellCount,
  difficultyOf,
  dominantColor,
  type ColorKey,
  type Model,
} from "./data/models";

const EMPTY: (ColorKey | null)[] = Array(64).fill(null);
const TROPHY_KEY = "mattoncini-lab-trofei-v1";
type Tool = ColorKey | "eraser";

/* ---------- iconcine SVG ---------- */
const Icon = {
  wheel: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round">
      <circle cx={12} cy={12} r={9} />
      <path d="M12 3v9l6.2 6.2M12 12l-8.5 3.5M12 12l8.5-3.5" />
    </svg>
  ),
  brick: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinejoin="round">
      <rect x={3} y={9} width={18} height={11} rx={2} />
      <circle cx={9} cy={6.5} r={2.2} />
      <circle cx={15} cy={6.5} r={2.2} />
    </svg>
  ),
  trophy: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0z" />
      <path d="M7 6H4a3 3 0 0 0 3 5M17 6h3a3 3 0 0 1-3 5" />
    </svg>
  ),
  eraser: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 19H4l7.5-13a2 2 0 0 1 2.7-.7l5 2.9a2 2 0 0 1 .7 2.7L14 20a2 2 0 0 1-1.7 1H6z" />
      <path d="M9.5 8.5l6 3.5" />
    </svg>
  ),
  undo: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
    </svg>
  ),
  trash: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </svg>
  ),
  eye: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
      <circle cx={12} cy={12} r={3} />
    </svg>
  ),
  soundOn: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  ),
  soundOff: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none" />
      <path d="m16 9 6 6M22 9l-6 6" />
    </svg>
  ),
  free: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
      <circle cx={12} cy={12} r={3.2} />
    </svg>
  ),
};

function FloatingBrick({ className, style, hex, dark, light }: {
  className?: string;
  style?: CSSProperties;
  hex: string;
  dark: string;
  light: string;
}) {
  return (
    <svg viewBox="0 0 64 38" className={`pointer-events-none absolute ${className ?? ""}`} style={style} aria-hidden="true">
      <circle cx={18} cy={9} r={8} fill={light} stroke={dark} strokeWidth={2.5} />
      <circle cx={46} cy={9} r={8} fill={light} stroke={dark} strokeWidth={2.5} />
      <rect x={2} y={10} width={60} height={26} rx={6} fill={hex} stroke={dark} strokeWidth={2.5} />
    </svg>
  );
}

const DIFF_STYLE: Record<number, string> = {
  1: "bg-brick-green text-white border-brick-green-dark",
  2: "bg-brick-orange text-white border-brick-orange-dark",
  3: "bg-brick-red text-white border-brick-red-dark",
};

export default function App() {
  const [board, setBoard] = useState<(ColorKey | null)[]>([...EMPTY]);
  const [tool, setTool] = useState<Tool>("R");
  const [challenge, setChallenge] = useState<Model | null>(null);
  const [hint, setHint] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [celebrated, setCelebrated] = useState(false);
  const [showWin, setShowWin] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [trophies, setTrophies] = useState<string[]>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(TROPHY_KEY) ?? "[]");
      return Array.isArray(raw) ? raw.filter((x) => typeof x === "string") : [];
    } catch {
      return [];
    }
  });

  const boardRef = useRef(board);
  boardRef.current = board;
  const undoStack = useRef<(ColorKey | null)[][]>([]);
  const builderRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

  const targetMap = useMemo(
    () =>
      challenge
        ? challenge.grid.flatMap((row) => [...row].map((ch) => (ch === "." ? null : (ch as ColorKey))))
        : null,
    [challenge],
  );
  const total = targetMap ? targetMap.filter(Boolean).length : 0;
  const matched = useMemo(
    () => (targetMap ? board.reduce((n, v, i) => n + (targetMap[i] && v === targetMap[i] ? 1 : 0), 0) : 0),
    [board, targetMap],
  );
  const progress = total > 0 ? Math.round((matched / total) * 100) : 0;

  /* vittoria */
  useEffect(() => {
    if (challenge && !celebrated && total > 0 && matched === total) {
      setCelebrated(true);
      sfx.win();
      setConfettiKey((k) => k + 1);
      setTrophies((prev) => {
        if (prev.includes(challenge.id)) return prev;
        const next = [...prev, challenge.id];
        try {
          localStorage.setItem(TROPHY_KEY, JSON.stringify(next));
        } catch {
          /* pace */
        }
        return next;
      });
      window.setTimeout(() => {
        sfx.chime();
        setShowWin(true);
      }, 750);
    }
  }, [matched, total, challenge, celebrated]);

  function toggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) sfx.pop();
  }

  function loadChallenge(m: Model, scroll = true) {
    setChallenge(m);
    setBoard([...EMPTY]);
    setCelebrated(false);
    setHint(true);
    setTool(dominantColor(m));
    undoStack.current = [];
    sfx.pop();
    if (scroll) {
      window.setTimeout(
        () => builderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        450,
      );
    }
  }

  function onStrokeStart() {
    undoStack.current.push([...boardRef.current]);
    if (undoStack.current.length > 50) undoStack.current.shift();
  }

  function onPaint(idx: number) {
    const cur = boardRef.current[idx];
    const nextVal = tool === "eraser" ? null : tool;
    if (cur === nextVal) return;
    if (tool === "eraser") sfx.erase();
    else sfx.snap();
    setBoard((prev) => {
      const next = [...prev];
      next[idx] = nextVal;
      return next;
    });
  }

  function undo() {
    const prev = undoStack.current.pop();
    if (prev) {
      setBoard(prev);
      sfx.pop();
    } else {
      sfx.buzz();
    }
  }

  function clearBoard() {
    if (boardRef.current.every((v) => v === null)) {
      sfx.buzz();
      return;
    }
    onStrokeStart();
    setBoard([...EMPTY]);
    sfx.erase();
  }

  function freeMode() {
    setChallenge(null);
    setCelebrated(false);
    sfx.pop();
  }

  const uniqueTrophies = useMemo(
    () => trophies.filter((id, i) => trophies.indexOf(id) === i),
    [trophies],
  );

  return (
    <div className="relative min-h-screen font-body">
      {/* mattoncini fluttuanti sullo sfondo */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <FloatingBrick className="left-[4%] top-24 w-16 opacity-30" hex="#D01012" dark="#9C0C0E" light="#F0524A" style={{ "--rot": "-14deg", "--dur": "7s" } as CSSProperties} />
        <FloatingBrick className="right-[6%] top-40 w-20 opacity-25" hex="#F7D117" dark="#C7A300" light="#FFE566" style={{ "--rot": "10deg", "--dur": "9s", "--delay": "0.8s" } as CSSProperties} />
        <FloatingBrick className="left-[8%] bottom-32 w-14 opacity-25" hex="#0064B0" dark="#004A83" light="#3E8FD0" style={{ "--rot": "8deg", "--dur": "8s", "--delay": "1.6s" } as CSSProperties} />
        <FloatingBrick className="right-[10%] bottom-56 w-16 opacity-30" hex="#00963E" dark="#006E2D" light="#2FB765" style={{ "--rot": "-9deg", "--dur": "10s", "--delay": "0.4s" } as CSSProperties} />
        <FloatingBrick className="left-[45%] top-[12%] hidden w-14 opacity-20 md:block" hex="#F57F20" dark="#C05F0E" light="#FFA04D" style={{ "--rot": "16deg", "--dur": "11s", "--delay": "2s" } as CSSProperties} />
      </div>

      {/* barra alta */}
      <header className="sticky top-0 z-40 border-b-4 border-brick-red-dark bg-brick-red shadow-[0_4px_0_rgba(34,38,43,0.18)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="rounded-lg border-2 border-brick-yellow bg-brick-red px-2.5 py-1 font-display text-lg font-extrabold italic leading-none text-white shadow-[0_2px_0_rgba(0,0,0,0.25)]">
              MATTONCINI
            </span>
            <span className="font-display text-xl font-extrabold text-brick-yellow drop-shadow-[0_2px_0_rgba(0,0,0,0.3)]">
              LAB
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border-2 border-brick-yellow-dark bg-brick-yellow px-3 py-1 font-display text-sm font-extrabold text-brick-ink">
              <span className="text-brick-ink">{Icon.trophy}</span>
              {uniqueTrophies.length}/{MODELS.length}
            </span>
            <button
              onClick={toggleSound}
              aria-label={soundOn ? "Spegni i suoni" : "Accendi i suoni"}
              className="btn-chunky flex h-10 w-10 items-center justify-center border-white/60 bg-white text-brick-ink"
            >
              {soundOn ? Icon.soundOn : Icon.soundOff}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-4 pb-16 pt-5">
        {/* striscia come-si-gioca */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2 md:justify-start">
          {[
            { n: 1, t: "Gira la ruota", c: "bg-brick-blue border-brick-blue-dark", icon: Icon.wheel },
            { n: 2, t: "Costruisci il modello", c: "bg-brick-green border-brick-green-dark", icon: Icon.brick },
            { n: 3, t: "Vinci il trofeo", c: "bg-brick-orange border-brick-orange-dark", icon: Icon.trophy },
          ].map((s, i) => (
            <div key={s.n} className="anim-rise flex items-center gap-2" style={{ animationDelay: `${i * 0.1}s` }}>
              <span className={`flex items-center gap-2 rounded-full border-b-4 px-3.5 py-1.5 font-display text-sm font-bold text-white ${s.c}`}>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/25 font-extrabold">{s.n}</span>
                {s.icon}
                {s.t}
              </span>
              {i < 2 && (
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-brick-ink/35" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 5 7 7-7 7" />
                </svg>
              )}
            </div>
          ))}
        </div>

        <div className="grid items-start gap-6 md:grid-cols-[1fr_1.15fr]">
          {/* ------- RUOTA ------- */}
          <section ref={wheelRef} className="scroll-mt-20 rounded-3xl border-4 border-brick-ink/10 bg-white/90 p-5 shadow-[0_10px_0_rgba(34,38,43,0.12)]">
            <div className="mb-4 text-center md:text-left">
              <h1 className="font-display text-3xl font-extrabold leading-none text-brick-ink">
                La Ruota delle <span className="text-brick-red">Sfide</span>
              </h1>
              <p className="mt-1.5 font-body text-sm font-bold text-brick-ink/60">
                Dai un bel giro: la ruota decide cosa costruiamo oggi!
              </p>
            </div>
            <Wheel onResult={(m) => loadChallenge(m)} />
            <p className="mt-4 text-center font-body text-xs font-extrabold uppercase tracking-wider text-brick-ink/40">
              {MODELS.length} modelli da collezionare
            </p>
          </section>

          {/* ------- CANTIERE ------- */}
          <section ref={builderRef} className="scroll-mt-20 rounded-3xl border-4 border-brick-ink/10 bg-white/90 p-5 shadow-[0_10px_0_rgba(34,38,43,0.12)]">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl font-extrabold leading-none text-brick-ink">
                  Il <span className="text-brick-blue">Cantiere</span>
                </h2>
                {challenge ? (
                  <p className="mt-1.5 font-body text-sm font-bold text-brick-ink/60">
                    Replica il modello toccando i quadretti · tieni premuto per trascinare
                  </p>
                ) : (
                  <p className="mt-1.5 font-body text-sm font-bold text-brick-ink/60">
                    Costruzione libera: usa i mattoncini che vuoi!
                  </p>
                )}
              </div>
              {challenge && (
                <button
                  onClick={freeMode}
                  className="btn-chunky flex shrink-0 items-center gap-1.5 border-[#C3CAD1] bg-white px-3 py-1.5 text-xs font-extrabold text-brick-ink"
                >
                  {Icon.free}
                  LIBERA
                </button>
              )}
            </div>

            {/* scheda sfida */}
            {challenge ? (
              <div key={challenge.id} className="anim-pop mb-4 flex items-center gap-4 rounded-2xl border-b-4 border-brick-yellow-dark bg-brick-yellow p-3">
                <div className="rounded-xl border-2 border-brick-ink/20 bg-white/70 p-1.5">
                  <BrickIcon model={challenge} size={64} studs />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-2xl font-extrabold leading-none text-brick-ink">
                    {challenge.name}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {(() => {
                      const d = difficultyOf(challenge);
                      return (
                        <span className={`rounded-full border-b-2 px-2 py-0.5 font-display text-[11px] font-extrabold ${DIFF_STYLE[d.level]}`}>
                          {d.label.toUpperCase()}
                        </span>
                      );
                    })()}
                    <span className="rounded-full bg-white/70 px-2 py-0.5 font-display text-[11px] font-extrabold text-brick-ink/70">
                      {cellCount(challenge)} MATTONCINI
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="anim-rise mb-4 flex flex-col items-center gap-2 rounded-2xl border-[3px] border-dashed border-brick-ink/20 bg-[#f2f7fa] px-4 py-5 text-center">
                <span className="anim-wiggle inline-block text-brick-blue">{Icon.wheel}</span>
                <p className="font-display text-lg font-extrabold text-brick-ink/70">
                  Gira la ruota per ricevere una sfida!
                </p>
                <p className="font-body text-xs font-bold text-brick-ink/50">
                  Oppure dai sfogo alla fantasia qui sotto.
                </p>
              </div>
            )}

            {/* avanzamento */}
            {challenge && (
              <div className="mb-3">
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-display text-sm font-extrabold text-brick-ink/70">AVANZAMENTO</span>
                  <span key={matched} className="anim-pop rounded-full bg-brick-green px-2.5 py-0.5 font-display text-sm font-extrabold text-white">
                    {matched}/{total} · {progress}%
                  </span>
                </div>
                <div className="h-5 overflow-hidden rounded-full border-2 border-brick-ink/15 bg-[#dce7ee]">
                  <div
                    className="h-full rounded-full bg-brick-green transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <Board board={board} challenge={hint ? challenge : null} hint={hint} onStrokeStart={onStrokeStart} onPaint={onPaint} />

            {/* tavolozza */}
            <div className="mt-4">
              <p className="mb-2 font-display text-sm font-extrabold text-brick-ink/70">
                MATTONCINI ·{" "}
                <span className="text-brick-ink/45">
                  {tool === "eraser" ? "Gomma" : COLORS[tool].name}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {PALETTE_KEYS.map((k) => (
                  <button
                    key={k}
                    onClick={() => {
                      setTool(k);
                      sfx.pop();
                    }}
                    aria-label={`Colore ${COLORS[k].name}`}
                    className={`h-11 w-11 rounded-full border-4 transition-transform duration-100 ${
                      tool === k ? "scale-110 ring-4 ring-brick-ink/15" : "hover:scale-105"
                    }`}
                    style={{ backgroundColor: COLORS[k].hex, borderColor: COLORS[k].dark }}
                  >
                    {k === "W" && <span className="block h-full w-full rounded-full border border-[#C3CAD1]" />}
                  </button>
                ))}
                <button
                  onClick={() => {
                    setTool("eraser");
                    sfx.pop();
                  }}
                  aria-label="Gomma"
                  className={`btn-chunky flex h-11 items-center gap-1.5 border-[#C3CAD1] bg-white px-3 font-extrabold text-brick-ink ${
                    tool === "eraser" ? "ring-4 ring-brick-ink/15" : ""
                  }`}
                >
                  {Icon.eraser}
                  <span className="text-xs">GOMMA</span>
                </button>
              </div>
            </div>

            {/* strumenti */}
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={undo} className="btn-chunky flex items-center gap-1.5 border-[#C3CAD1] bg-white px-3.5 py-2 text-xs font-extrabold text-brick-ink">
                {Icon.undo} ANNULLA
              </button>
              <button onClick={clearBoard} className="btn-chunky flex items-center gap-1.5 border-brick-red-dark bg-brick-red px-3.5 py-2 text-xs font-extrabold text-white">
                {Icon.trash} PULISCI
              </button>
              <button
                onClick={() => {
                  setHint((h) => !h);
                  sfx.pop();
                }}
                aria-pressed={hint}
                className={`btn-chunky flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold ${
                  hint
                    ? "border-brick-blue-dark bg-brick-blue text-white"
                    : "border-[#C3CAD1] bg-white text-brick-ink"
                }`}
              >
                {Icon.eye} TRACCIA {hint ? "ON" : "OFF"}
              </button>
            </div>
          </section>
        </div>

        {/* ------- SCAFFALE ------- */}
        <section className="mt-6 rounded-3xl border-4 border-brick-ink/10 bg-white/90 p-5 shadow-[0_10px_0_rgba(34,38,43,0.12)]">
          <div className="mb-3 flex items-center gap-2">
            <span className="text-brick-yellow-dark">{Icon.trophy}</span>
            <h2 className="font-display text-2xl font-extrabold leading-none text-brick-ink">
              Lo Scaffale dei <span className="text-brick-green">Trofei</span>
            </h2>
          </div>
          {uniqueTrophies.length === 0 ? (
            <p className="rounded-2xl border-[3px] border-dashed border-brick-ink/15 bg-[#f2f7fa] px-4 py-4 font-body text-sm font-bold text-brick-ink/50">
              Ancora vuoto! Completa una sfida della ruota e il tuo modello apparirà qui, per sempre.
            </p>
          ) : (
            <div className="shelf-scroll flex gap-3 overflow-x-auto pb-2">
              {uniqueTrophies.map((id, i) => {
                const m = MODELS.find((x) => x.id === id);
                if (!m) return null;
                return (
                  <div
                    key={id}
                    className="anim-pop flex shrink-0 items-center gap-2.5 rounded-2xl border-b-4 border-brick-yellow-dark bg-brick-yellow px-3 py-2"
                    style={{ animationDelay: `${i * 0.05}s` }}
                  >
                    <div className="rounded-lg border-2 border-brick-ink/15 bg-white/70 p-1">
                      <BrickIcon model={m} size={40} studs />
                    </div>
                    <div>
                      <p className="font-display text-sm font-extrabold leading-none text-brick-ink">{m.name}</p>
                      <p className="mt-0.5 font-body text-[10px] font-extrabold uppercase tracking-wide text-brick-ink/55">
                        {difficultyOf(m).label}
                      </p>
                    </div>
                  </div>
                );
              })}
              {uniqueTrophies.length < MODELS.length && (
                <div className="flex shrink-0 items-center rounded-2xl border-[3px] border-dashed border-brick-ink/15 px-4 py-2 font-display text-sm font-extrabold text-brick-ink/35">
                  +{MODELS.length - uniqueTrophies.length} da scoprire
                </div>
              )}
            </div>
          )}
        </section>

        <footer className="mt-8 text-center font-body text-xs font-bold text-brick-ink/40">
          Mattoncini Lab · pensato per piccole dita — gira, tocca, costruisci. Ottimo su smartphone e tablet Android.
        </footer>
      </main>

      {confettiKey > 0 && <Confetti key={confettiKey} onDone={() => setConfettiKey(0)} />}
      {showWin && challenge && (
        <WinModal
          model={challenge}
          onSpinAgain={() => {
            setShowWin(false);
            window.setTimeout(
              () => wheelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
              100,
            );
          }}
          onClose={() => setShowWin(false)}
        />
      )}
    </div>
  );
}
