export type ColorKey = "R" | "Y" | "B" | "G" | "O" | "W" | "K" | "N";

export interface BrickColor {
  name: string;
  hex: string;
  dark: string;
  light: string;
}

export const COLORS: Record<ColorKey, BrickColor> = {
  R: { name: "Rosso", hex: "#D01012", dark: "#9C0C0E", light: "#F0524A" },
  Y: { name: "Giallo", hex: "#F7D117", dark: "#C7A300", light: "#FFE566" },
  B: { name: "Blu", hex: "#0064B0", dark: "#004A83", light: "#3E8FD0" },
  G: { name: "Verde", hex: "#00963E", dark: "#006E2D", light: "#2FB765" },
  O: { name: "Arancio", hex: "#F57F20", dark: "#C05F0E", light: "#FFA04D" },
  W: { name: "Bianco", hex: "#FFFFFF", dark: "#C3CAD1", light: "#FFFFFF" },
  K: { name: "Nero", hex: "#23282C", dark: "#0E1114", light: "#4E565D" },
  N: { name: "Marrone", hex: "#8A5A33", dark: "#63401F", light: "#AC7C4E" },
};

export const PALETTE_KEYS: ColorKey[] = ["R", "Y", "B", "G", "O", "W", "K", "N"];

export interface Model {
  id: string;
  name: string;
  grid: string[]; // 8 stringhe da 8 caratteri, "." = vuoto
}

export const GRID = 8;

export const MODELS: Model[] = [
  {
    id: "fiore",
    name: "Fiore",
    grid: [
      "...RR...",
      "..RRRR..",
      "..RYYR..",
      "..RRRR..",
      "...RR...",
      "...G....",
      "..G.G...",
      "...G....",
    ],
  },
  {
    id: "gelato",
    name: "Gelato",
    grid: [
      "...WW...",
      "..WWWW..",
      ".WWWWWW.",
      "..YYYY..",
      "...YY...",
      "...YY...",
      "....Y...",
      "........",
    ],
  },
  {
    id: "anatra",
    name: "Anatra",
    grid: [
      "..YYY...",
      "..YKY...",
      "..YYOO..",
      ".YYYYY..",
      ".YYYYYY.",
      "..YYYY..",
      "..O..O..",
      "........",
    ],
  },
  {
    id: "stella",
    name: "Stella",
    grid: [
      "...YY...",
      "...YY...",
      "YYYYYYYY",
      ".YYYYYY.",
      "..YYYY..",
      ".YY..YY.",
      "YY....YY",
      "........",
    ],
  },
  {
    id: "barca",
    name: "Barca",
    grid: [
      "....N...",
      "...WWW..",
      "..WWWW..",
      ".WWWWW..",
      "....N...",
      "RRRRRRRR",
      ".RRRRRR.",
      "..BBBB..",
    ],
  },
  {
    id: "razzo",
    name: "Razzo",
    grid: [
      "...RR...",
      "..RWWR..",
      "..WWWW..",
      "..WBBW..",
      "..WWWW..",
      "..WWWW..",
      ".R.WW.R.",
      "RR.WW.RR",
    ],
  },
  {
    id: "albero",
    name: "Albero",
    grid: [
      "...GG...",
      "..GGGG..",
      ".GGGGGG.",
      "GGGGGGGG",
      ".GGGGGG.",
      "...NN...",
      "...NN...",
      "..NNNN..",
    ],
  },
  {
    id: "granchio",
    name: "Granchio",
    grid: [
      "R......R",
      ".R....R.",
      ".RRRRRR.",
      "RRKRRKRR",
      "RRRRRRRR",
      ".RRRRRR.",
      ".R.RR.R.",
      "R......R",
    ],
  },
  {
    id: "casetta",
    name: "Casetta",
    grid: [
      "...RR...",
      "..RRRR..",
      ".RRRRRR.",
      "RRRRRRRR",
      ".YYYYYY.",
      ".YYBBYY.",
      ".YYBBYY.",
      ".YYYYYY.",
    ],
  },
  {
    id: "cuore",
    name: "Cuore",
    grid: [
      "........",
      ".RR..RR.",
      "RRRRRRRR",
      "RRRRRRRR",
      "RRRRRRRR",
      ".RRRRRR.",
      "..RRRR..",
      "...RR...",
    ],
  },
];

/** Numero di celle occupate dal modello */
export function cellCount(model: Model): number {
  return model.grid.join("").replace(/\./g, "").length;
}

export function difficultyOf(model: Model): {
  label: string;
  level: 1 | 2 | 3;
} {
  const n = cellCount(model);
  if (n < 26) return { label: "Facile", level: 1 };
  if (n <= 33) return { label: "Media", level: 2 };
  return { label: "Difficile", level: 3 };
}

/** Colore predominante del modello (usato come colore iniziale) */
export function dominantColor(model: Model): ColorKey {
  const counts = new Map<ColorKey, number>();
  for (const ch of model.grid.join("")) {
    if (ch !== ".") {
      const k = ch as ColorKey;
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
  }
  let best: ColorKey = "R";
  let bestN = -1;
  counts.forEach((n, k) => {
    if (n > bestN) {
      bestN = n;
      best = k;
    }
  });
  return best;
}
