export function ChristmasLightsStrand({
  className = '',
  count = 24,
  compact = false,
}: {
  className?: string;
  count?: number;
  compact?: boolean;
}) {
  const palette = ['#f5d07a', '#ef4444', '#34d399', '#fef3c7', '#fb7185', '#fde68a'];
  const bulbs = Array.from({ length: count }, (_, i) => ({
    id: i,
    color: palette[i % palette.length],
    delay: `${(i % 5) * 0.45}s`,
    drop: i % 2 === 0 ? 4 : 7,
  }));

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none flex w-full items-start justify-between overflow-hidden px-2 ${className}`}
    >
      {bulbs.map((b) => (
        <div
          key={b.id}
          className="relative flex flex-col items-center shrink-0"
          style={{ marginTop: compact ? `${b.drop - 2}px` : `${b.drop}px` }}
        >
          <span className="h-1.5 w-1 rounded-t-[1px] bg-emerald-950/95 border border-emerald-900/70" />
          <span
            className="christmas-bulb rounded-full"
            style={{
              width: compact ? '6px' : '7px',
              height: compact ? '8px' : '9px',
              backgroundColor: b.color,
              boxShadow: `0 0 8px 2px ${b.color}aa, 0 0 18px 3px ${b.color}44`,
              animationDelay: b.delay,
            }}
          />
        </div>
      ))}
    </div>
  );
}

export function HollyCornerSprig({
  position,
}: {
  position: 'top-left' | 'top-right';
}) {
  const flip = position === 'top-right' ? 'scale-x-[-1]' : '';
  const posClass =
    position === 'top-left' ? '-top-2.5 -left-2.5' : '-top-2.5 -right-2.5';

  return (
    <svg
      width="42"
      height="34"
      viewBox="0 0 42 34"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute z-20 ${posClass} ${flip} drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]`}
    >
      {/* Evergreen holly leaves */}
      <path
        d="M17 14C10 6 4 6 2 10C5 13 4 17 1 19C6 21 12 20 17 14Z"
        fill="#14532d"
        stroke="#34d399"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      <path
        d="M18 15C24 6 33 4 38 7C34 11 35 16 39 18C32 21 24 20 18 15Z"
        fill="#166534"
        stroke="#34d399"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      <path
        d="M18 15C16 23 11 29 5 31C8 26 9 20 18 15Z"
        fill="#0f3d21"
        stroke="#34d399"
        strokeOpacity="0.35"
        strokeWidth="0.8"
      />
      {/* Gold leaf veins */}
      <path d="M16 14L6 13" stroke="#f5d07a" strokeOpacity="0.3" strokeWidth="0.6" />
      <path d="M20 14L33 11" stroke="#f5d07a" strokeOpacity="0.3" strokeWidth="0.6" />
      {/* Ruby red berries */}
      <circle cx="17" cy="14" r="3.4" fill="#dc2626" stroke="#fca5a5" strokeOpacity="0.5" strokeWidth="0.6" />
      <circle cx="22.2" cy="16.4" r="2.9" fill="#b91c1c" stroke="#fca5a5" strokeOpacity="0.4" strokeWidth="0.6" />
      <circle cx="16.2" cy="19.3" r="2.7" fill="#ef4444" stroke="#fecaca" strokeOpacity="0.5" strokeWidth="0.5" />
      {/* Tiny highlights on berries */}
      <circle cx="15.8" cy="12.9" r="0.9" fill="#fef2f2" fillOpacity="0.8" />
      <circle cx="21.3" cy="15.4" r="0.7" fill="#fef2f2" fillOpacity="0.7" />
      <circle cx="15.3" cy="18.4" r="0.65" fill="#fef2f2" fillOpacity="0.75" />
    </svg>
  );
}

export function SnowDriftBorder() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-x-0 -top-[2px] h-[6px] rounded-t-lg opacity-85"
      style={{
        background:
          'radial-gradient(ellipse 22% 100% at 15% 100%, rgba(248,250,252,0.85) 0%, rgba(241,245,249,0.2) 70%, transparent 100%), radial-gradient(ellipse 28% 100% at 52% 100%, rgba(248,250,252,0.72) 0%, rgba(241,245,249,0.16) 72%, transparent 100%), radial-gradient(ellipse 22% 100% at 86% 100%, rgba(248,250,252,0.82) 0%, rgba(241,245,249,0.18) 70%, transparent 100%)',
      }}
    />
  );
}
