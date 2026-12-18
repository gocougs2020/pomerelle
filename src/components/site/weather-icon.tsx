import type { WeatherIcon as Icon } from "@/lib/weather";

/** Simple line icons for the NWS forecast. Decorative: the text says the same. */
export function WeatherIcon({ icon, className = "size-8" }: { icon: Icon; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const sun = (
    <g {...common}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </g>
  );
  const cloud = <path {...common} d="M7 18h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.3A3.4 3.4 0 0 0 7 18z" />;
  const flakes = (n: number) => (
    <g {...common} strokeWidth={1.6}>
      {[7, 12, 17].slice(0, n).map((x, i) => (
        <path key={x} d={`M${x} ${19 + (i % 2)}v3M${x - 1.3} ${20.5 + (i % 2)}h2.6`} />
      ))}
    </g>
  );
  const shapes: Record<Icon, React.ReactNode> = {
    sun,
    moon: <path {...common} d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />,
    partly: (
      <g>
        <g transform="translate(-3 -4) scale(0.8)">{sun}</g>
        <path {...common} d="M9 19h8a3.5 3.5 0 0 0 .3-7 4.8 4.8 0 0 0-9.2 1.1A3 3 0 0 0 9 19z" fill="var(--color-snow, #fff)" />
      </g>
    ),
    "partly-night": (
      <g>
        <path {...common} d="M13 7.5A5 5 0 0 1 6.5 3a5 5 0 1 0 6.5 4.5z" />
        <path {...common} d="M9 20h8a3.5 3.5 0 0 0 .3-7 4.8 4.8 0 0 0-9.2 1.1A3 3 0 0 0 9 20z" />
      </g>
    ),
    cloud,
    snow: (
      <g>
        <g transform="translate(0 -3)">{cloud}</g>
        {flakes(2)}
      </g>
    ),
    "heavy-snow": (
      <g>
        <g transform="translate(0 -3)">{cloud}</g>
        {flakes(3)}
      </g>
    ),
    rain: (
      <g>
        <g transform="translate(0 -3)">{cloud}</g>
        <path {...common} d="M8 18l-1 3M12 18l-1 3M16 18l-1 3" />
      </g>
    ),
    wind: <path {...common} d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h7" />,
    fog: <path {...common} d="M4 9h16M3 13h18M5 17h14" />,
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      {shapes[icon]}
    </svg>
  );
}
