// Illustration: a marketing workflow (plan -> automate -> grow) ending in a rising chart.
export function HeroVisual() {
  return (
    <svg viewBox="0 0 520 420" role="img" aria-label="Illustration of a marketing workflow flowing into a growth chart" className="h-auto w-full">
      <defs>
        <linearGradient id="hv-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7c4dff" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id="hv-bar" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#2f6bff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>

      {/* workflow nodes */}
      <g fill="none" stroke="url(#hv-line)" strokeWidth="2" strokeLinecap="round">
        <path d="M118 78 C 170 78, 170 150, 222 150" />
        <path d="M298 150 C 350 150, 350 78, 402 78" />
      </g>
      <g className="pulse-dot" fill="#22d3ee">
        <circle cx="170" cy="114" r="4" />
        <circle cx="350" cy="114" r="4" />
      </g>

      {[
        { x: 40, y: 48, label: "Plan" },
        { x: 222, y: 120, label: "Automate" },
        { x: 402, y: 48, label: "Reach" },
      ].map((n) => (
        <g key={n.label}>
          <rect x={n.x} y={n.y} width="78" height="60" rx="14" fill="#111c4a" stroke="#2a3b86" />
          <rect x={n.x + 14} y={n.y + 16} width="30" height="6" rx="3" fill="#7c4dff" />
          <rect x={n.x + 14} y={n.y + 28} width="50" height="5" rx="2.5" fill="#34468f" />
          <text x={n.x + 39} y={n.y + 52} textAnchor="middle" fontSize="11" fontWeight="700" fill="#c7d2fe">
            {n.label}
          </text>
        </g>
      ))}

      {/* chart panel */}
      <rect x="40" y="215" width="440" height="170" rx="20" fill="#0d1744" stroke="#2a3b86" />
      <g stroke="#1f2d6e" strokeWidth="1">
        <path d="M64 255h392M64 295h392M64 335h392" />
      </g>
      {[
        [84, 70], [128, 90], [172, 82], [216, 112], [260, 126], [304, 118], [348, 150], [392, 164], [436, 182],
      ].map(([x, h], i) => (
        <rect key={i} x={x - 12} y={352 - h} width="24" height={h} rx="6" fill="url(#hv-bar)" />
      ))}
      <path
        d="M84 300 L128 288 L172 292 L216 268 L260 256 L304 262 L348 236 L392 224 L436 204"
        fill="none"
        stroke="url(#hv-line)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="436" cy="204" r="6" fill="#fff" />
      <circle cx="436" cy="204" r="11" fill="none" stroke="#22d3ee" strokeOpacity="0.6" />
    </svg>
  );
}
