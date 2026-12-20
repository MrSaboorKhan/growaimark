export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <defs>
          <linearGradient id="gam-logo" x1="0" y1="34" x2="34" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7c4dff" />
            <stop offset="0.55" stopColor="#2f6bff" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <rect width="34" height="34" rx="9" fill="url(#gam-logo)" />
        <path d="M8 22.5 14 16l4 3.5 8-9.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="26" cy="10" r="2.2" fill="#fff" />
      </svg>
      <span className={`text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        Grow<span className="text-electric">Ai</span>Mark
      </span>
    </span>
  );
}
