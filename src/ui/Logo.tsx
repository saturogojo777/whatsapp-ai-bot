export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <defs>
        <linearGradient id="lm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3dfa6" />
          <stop offset="0.55" stopColor="#c8a15a" />
          <stop offset="1" stopColor="#8a6a30" />
        </linearGradient>
      </defs>
      <path d="M16 2 28 9v14L16 30 4 23V9z" fill="#0c0e12" stroke="url(#lm)" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="16" cy="13" r="3.6" fill="url(#lm)" />
      <path d="M14.3 15.6h3.4l1.3 8.2h-6z" fill="url(#lm)" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-semibold uppercase tracking-[0.28em] ${className}`}>
      <span className="text-bone">Hush</span> <span className="brass-text">Haul</span>
    </span>
  );
}
