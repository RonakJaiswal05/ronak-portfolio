import { BELT, BODIES, COMET_ORBIT, PLANET_BODIES } from "@/lib/world";

/**
 * A still, top-down map of the same solar system the 3D view flies through:
 * each planet sits on its orbit in its own colour. Drawn from the same data,
 * so adding a project adds a dot here too.
 */
export function OrbitDiagram({
  id = "orbit-map",
  className = "h-auto w-full",
}: {
  id?: string;
  className?: string;
}) {
  const size = 520;
  const c = size / 2;
  const scale = (size / 2 - 10) / 215;
  const station = BODIES.find((b) => b.kind === "station")!;
  const b = COMET_ORBIT.a * Math.sqrt(1 - COMET_ORBIT.e ** 2);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} aria-hidden>
      <defs>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0%" stopColor="#fff3d6" />
          <stop offset="18%" stopColor="#ffb347" />
          <stop offset="45%" stopColor="#ff6a2a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ff6a2a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform={`translate(${c} ${c}) rotate(-18) scale(1 0.62)`}>
        {PLANET_BODIES.map((p) => (
          <circle key={p.id} r={p.orbit.radius * scale} fill="none" stroke="rgb(239 230 214 / 0.12)" />
        ))}
        <circle
          r={BELT.radius * scale}
          fill="none"
          stroke="rgb(201 183 154 / 0.28)"
          strokeWidth={BELT.width * 1.6 * scale}
          strokeDasharray="1 3"
        />
        <ellipse
          cx={-COMET_ORBIT.a * COMET_ORBIT.e * scale}
          rx={COMET_ORBIT.a * scale}
          ry={b * scale}
          fill="none"
          stroke="rgb(159 216 255 / 0.3)"
          strokeDasharray="2 5"
          transform="rotate(52)"
        />
        <circle r={station.orbit.radius * scale * 0.98} fill="none" stroke="rgb(239 230 214 / 0.06)" />
        <circle r={60} fill={`url(#${id}-sun)`} />
        {PLANET_BODIES.map((p, i) => {
          const a = p.orbit.phase + i * 0.4;
          const r = p.orbit.radius * scale;
          return (
            <circle
              key={p.id}
              cx={Math.cos(a) * r}
              cy={Math.sin(a) * r}
              r={2.2 + p.radius * 1.6}
              fill={p.look?.palette[1] ?? p.color}
              stroke={p.color}
              strokeOpacity={0.6}
            />
          );
        })}
      </g>
    </svg>
  );
}
