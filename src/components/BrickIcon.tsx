import { COLORS, GRID, type Model } from "../data/models";

interface Props {
  model: Model;
  size?: number;
  className?: string;
  studs?: boolean;
}

/** Miniatura del modello: ogni cella diventa un mattoncino visto dall'alto. */
export default function BrickIcon({ model, size = 48, className, studs = false }: Props) {
  const cells: { x: number; y: number; k: keyof typeof COLORS }[] = [];
  model.grid.forEach((row, y) => {
    for (let x = 0; x < GRID; x++) {
      const ch = row[x];
      if (ch && ch !== ".") cells.push({ x, y, k: ch as keyof typeof COLORS });
    }
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${GRID} ${GRID}`}
      className={className}
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {cells.map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={c.y} width={1.02} height={1.02} fill={COLORS[c.k].hex} />
          {studs && (
            <circle
              cx={c.x + 0.5}
              cy={c.y + 0.5}
              r={0.26}
              fill="#FFFFFF"
              opacity={0.3}
              shapeRendering="auto"
            />
          )}
        </g>
      ))}
    </svg>
  );
}
