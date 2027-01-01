import { useState } from "react";

const PALETTE = ["#fff", "#a78bfa", "#60a5fa", "#fbbf24", "#f472b6"];

export default function ColorSample() {
  const [fills, setFills] = useState<number[]>([0, 0, 0, 0, 0]);
  const paint = (i: number) => ({
    fill: PALETTE[fills[i]],
    onClick: () => setFills(fills.map((f, j) => (j === i ? (f + 1) % PALETTE.length : f))),
    className: "cursor-pointer",
  });
  return (
    <figure className="text-center">
      <svg viewBox="0 0 200 200" stroke="#1e293b" strokeWidth="4" className="mx-auto w-full max-w-xs">
        {[[100, 50], [150, 100], [100, 150], [50, 100]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="35" {...paint(i)} />
        ))}
        <circle cx="100" cy="100" r="32" {...paint(4)} />
      </svg>
      <figcaption className="text-sm text-slate-500">Tap the flower to colour it. Hand-coded demo, not AI output.</figcaption>
    </figure>
  );
}
