export function LyrihostLogo({ festive = false }: { festive?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <div className="relative shrink-0">
        {festive && (
          <svg
            width="20"
            height="16"
            viewBox="0 0 24 20"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 -left-1.5 -rotate-12 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]"
          >
            <path d="M4 15C5 7 11 2 18 3C16 7 17 11 21 15H4Z" fill="#dc2626" />
            <path d="M4 15C9 13 16 13 21 15" stroke="#991b1b" strokeWidth="1" />
            <rect x="2" y="13.5" width="20" height="4" rx="2" fill="#f8fafc" />
            <circle cx="19.5" cy="4.2" r="2.7" fill="#f8fafc" />
          </svg>
        )}
        <svg
          width="26"
          height="26"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M16 2L28.5 9.2V22.8L16 30L3.5 22.8V9.2L16 2Z"
            stroke={festive ? '#f5d07a' : '#dc2626'}
            strokeWidth="1.5"
            fill={festive ? '#0b1911' : '#120508'}
          />
          <path
            d="M16 5.5L25.5 11V21L16 26.5L6.5 21V11L16 5.5Z"
            stroke={festive ? '#15803d' : '#7f1d1d'}
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M12.5 11.5V20H19.5"
            stroke={festive ? '#fef3c7' : '#f87171'}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20.5" cy="12" r="2" fill={festive ? '#ef4444' : '#ef4444'} />
        </svg>
      </div>
      <span className="font-display text-xl font-semibold tracking-tight text-slate-100">
        Lyri<span className={festive ? 'italic text-amber-300' : 'italic text-red-400'}>host</span>
      </span>
    </div>
  );
}
