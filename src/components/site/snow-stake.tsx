/**
 * The snow stake: a measuring post like the one in the base area, planted in
 * a drift that is drawn to the reported base depth, with the last 24 hours of
 * new snow as a bright layer on top. Drawn in SVG from the real numbers, so
 * it changes the moment a report is posted.
 */
type Props = {
  base: number;
  newSnow: number;
  className?: string;
  /** Distinguishes gradients when two stakes share a page. */
  id?: string;
};

export function SnowStake({ base, newSnow, className, id = "stake" }: Props) {
  const total = Math.max(0, base);
  const fresh = Math.min(Math.max(0, newSnow), total);
  // Scale to the next foot above the snow, at least 4 feet tall.
  const top = Math.max(48, Math.ceil((total + 8) / 12) * 12);

  const W = 160;
  const H = 400;
  const padTop = 14;
  const ground = H - 16;
  const y = (inches: number) => ground - (inches / top) * (ground - padTop);

  const stakeX = 62;
  const stakeW = 30;
  const surface = y(total);
  const freshBottom = y(total - fresh);

  // A drift that peaks at the stake and slopes away to both sides.
  // A drift that peaks at the stake and slopes down toward the ground on both
  // sides, like the pile that builds up around a real stake.
  const drift = (t: number) => {
    const edge = ground + 4;
    const mid = t + (edge - t) * 0.5;
    return [
      `M-4 ${ground + 20}`,
      `L-4 ${edge}`,
      `C 10 ${edge - 6}, 22 ${mid}, 34 ${mid - (mid - t) * 0.55}`,
      `S ${stakeX - 10} ${t + 1}, ${stakeX - 4} ${t + 0.5}`,
      `Q ${stakeX + stakeW / 2} ${t - 3}, ${stakeX + stakeW + 4} ${t + 0.5}`,
      `C ${stakeX + stakeW + 18} ${t + 2}, 118 ${mid - (mid - t) * 0.35}, 128 ${mid}`,
      `S 150 ${edge - 4}, ${W + 4} ${edge + 2}`,
      `L ${W + 4} ${ground + 20} Z`,
    ].join(" ");
  };

  const ticks: { inch: number; size: "foot" | "half" | "inch" }[] = [];
  const step = top > 96 ? 2 : 1;
  for (let i = 0; i <= top; i += step)
    ticks.push({
      inch: i,
      size: i % 12 === 0 ? "foot" : i % 6 === 0 ? "half" : "inch",
    });

  const label = `Snow stake: ${total} inch${total === 1 ? "" : "es"} of base${
    fresh > 0
      ? `, the top ${fresh} inch${fresh === 1 ? "" : "es"} new in the last 24 hours`
      : ""
  }.`;
  const dataFont = {
    fontVariationSettings: '"wdth" 72',
    fontVariantNumeric: "tabular-nums",
  } as const;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={label}
      className={className}
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <linearGradient id={`${id}-pack`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef5f7" />
          <stop offset="0.55" stopColor="#d3e3e8" />
          <stop offset="1" stopColor="#a7c5cd" />
        </linearGradient>
        <linearGradient id={`${id}-fresh`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f4f9fa" />
        </linearGradient>
        {/* Fade the bottom so the stake and drift settle into the card. */}
        <linearGradient id={`${id}-fadey`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.72" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask
          id={`${id}-masky`}
          maskUnits="userSpaceOnUse"
          x="-10"
          y="0"
          width={W + 20}
          height={H}
        >
          <rect
            x="-10"
            y="0"
            width={W + 20}
            height={H}
            fill={`url(#${id}-fadey)`}
          />
        </mask>
      </defs>

      <g mask={`url(#${id}-masky)`}>
        {/* The stake: a sun-yellow board with inch, half-foot, and foot marks. */}
        <rect
          x={stakeX}
          y={padTop - 8}
          width={stakeW}
          height={ground - padTop + 8}
          rx="3"
          fill="#e7c442"
        />
        {ticks.map((t) => (
          <line
            key={t.inch}
            x1={stakeX}
            x2={
              stakeX +
              (t.size === "foot"
                ? stakeW
                : t.size === "half"
                  ? stakeW * 0.62
                  : stakeW * 0.32)
            }
            y1={y(t.inch)}
            y2={y(t.inch)}
            stroke="#1b2d3a"
            strokeWidth={t.size === "foot" ? 2.25 : t.size === "half" ? 1.5 : 1}
          />
        ))}
        {ticks
          .filter(
            (t) => t.size === "foot" && t.inch > 0 && y(t.inch) < surface - 14,
          )
          .map((t) => (
            <text
              key={`f${t.inch}`}
              x={stakeX - 7}
              y={y(t.inch) + 5}
              textAnchor="end"
              fill="rgba(255,255,255,0.75)"
              fontSize="15"
              fontWeight="650"
              style={dataFont}
            >
              {t.inch / 12}&thinsp;ft
            </text>
          ))}

        {/* The snowpack rises once, on load (still for reduced-motion visitors). */}
        <g
          className="stake-snow"
          style={{ transformOrigin: `0 ${ground + 20}px` }}
        >
          {/* New snow is the bright band between today's surface and yesterday's. */}
          {fresh > 0 ? (
            <path d={drift(surface)} fill={`url(#${id}-fresh)`} />
          ) : null}
          <path
            d={drift(fresh > 0 ? freshBottom : surface)}
            fill={`url(#${id}-pack)`}
          />
          {fresh > 0 ? (
            <path
              d={drift(freshBottom)}
              fill="none"
              stroke="#a7c5cd"
              strokeWidth="1.25"
              opacity="0.8"
            />
          ) : null}
        </g>
      </g>

      {/* Reading at the surface. */}
      <line
        x1={stakeX + stakeW + 6}
        x2={W - 2}
        y1={surface}
        y2={surface}
        stroke="#ffffff"
        strokeWidth="2"
      />
      <text
        x={W - 2}
        y={surface - 10}
        textAnchor="end"
        fill="#ffffff"
        fontSize="30"
        fontWeight="800"
        style={dataFont}
      >
        {total}&#8243;
      </text>
    </svg>
  );
}
