/*
 * HeroPath — animated SVG "how it works" path for the homepage hero.
 * Six nodes (Learn → Simulations → Quiz → Badge → Hired → Level up) joined by
 * a flowing dashed route with a traveller dot, and nodes lighting up in
 * sequence. Pure SVG + CSS — no JS, renders on the server.
 */

const NODES = [
  { x: 80, y: 62, label: "Learn", sub: "read free", icon: "book" },
  { x: 260, y: 138, label: "Simulate", sub: "live alerts", icon: "game" },
  { x: 440, y: 62, label: "Quiz crack", sub: "chapter checks", icon: "check" },
  { x: 620, y: 138, label: "Badges", sub: "earn proof", icon: "badge" },
  { x: 800, y: 62, label: "Get hired", sub: "live openings", icon: "case" },
  { x: 980, y: 138, label: "Level up", sub: "rank higher", icon: "rise" },
] as const;

// smooth S-curve through the alternating nodes
const ROUTE =
  "M 80 62 C 160 62, 170 138, 260 138 C 350 138, 360 62, 440 62 C 520 62, 530 138, 620 138 C 710 138, 720 62, 800 62 C 880 62, 890 138, 980 138";

function NodeIcon({ kind }: { kind: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "book":
      return <path {...p} d="M-6 -4c-2.5 0-4 1-4 2.5v8c0-1.5 1.5-2.5 4-2.5 2.5 0 4 1 4 2.5v-8C8-3 5.5-4 2-4Zm0 0v8" />;
    case "game":
      return (
        <g {...p}>
          <rect x="-8" y="-4.5" width="16" height="9" rx="3" />
          <path d="M-4.5-1.5v2.5M-5.7-0.2h2.4" />
          <circle cx="3.5" cy="-1.7" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="5" cy="0.8" r="0.9" fill="currentColor" stroke="none" />
        </g>
      );
    case "check":
      return <path {...p} d="M-6 0.5  -2.5 4 6 -3.5" />;
    case "badge":
      return (
        <g {...p}>
          <circle cx="0" cy="-1.5" r="3.4" />
          <path d="M-2 2.5  -4 7l4-1.8L4 7l-2-4.5" />
        </g>
      );
    case "case":
      return (
        <g {...p}>
          <rect x="-8" y="-3" width="16" height="10.5" rx="1.6" />
          <path d="M-4-3V-5A1.5 1.5 0 0 1-2.5-6.5h5A1.5 1.5 0 0 1 4-5v2" />
        </g>
      );
    default:
      return <path {...p} d="M0 6V-6M-4-2 0-6l4 4" />;
  }
}

export default function HeroPath() {
  return (
    <div className="hero-anim-path mt-8 overflow-x-auto">
      <svg
        viewBox="0 0 1060 210"
        className="mx-auto h-auto w-full min-w-[720px] max-w-3xl"
        role="img"
        aria-label="How the site works: learn, simulate, quiz, earn badges, get hired, level up"
      >
        <defs>
          <linearGradient id="hp-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#34d399" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* route — flowing dashes */}
        <path
          d={ROUTE}
          fill="none"
          stroke="url(#hp-grad)"
          strokeWidth="2"
          strokeDasharray="7 9"
          strokeLinecap="round"
          className="hp-flow"
        />
        {/* traveller dot riding the route */}
        <circle r="4.5" fill="#34d399">
          <animateMotion dur="7s" repeatCount="indefinite" path={ROUTE} />
        </circle>
        <circle r="9" fill="#34d399" opacity="0.18">
          <animateMotion dur="7s" repeatCount="indefinite" path={ROUTE} />
        </circle>

        {/* nodes */}
        {NODES.map((n, i) => {
          const above = n.y === 62;
          return (
            <g key={n.label} className="hp-node" style={{ animationDelay: `${i * 1.15}s` }}>
              <circle
                cx={n.x}
                cy={n.y}
                r="24"
                fill="var(--surface, #14181d)"
                stroke="#34d399"
                strokeOpacity="0.55"
                strokeWidth="1.5"
              />
              <g transform={`translate(${n.x} ${n.y}) scale(1.15)`} className="hp-icon" style={{ color: "#34d399" }}>
                <NodeIcon kind={n.icon} />
              </g>
              <text
                x={n.x}
                y={above ? n.y - 34 : n.y + 42}
                textAnchor="middle"
                className="hp-label"
              >
                {n.label}
              </text>
              <text
                x={n.x}
                y={above ? n.y - 22 : n.y + 56}
                textAnchor="middle"
                className="hp-sub"
              >
                {n.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
