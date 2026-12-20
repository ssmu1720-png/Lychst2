import { useState } from 'react';
import { X } from 'lucide-react';
import christmasBannerArt from '../assets/images/christmas_banner_art_1797722401165.jpg';
import type { FestiveSeasonInfo } from '../lib/season';
import { HollyCornerSprig, SnowDriftBorder } from './FestiveDecorations';

interface FestiveBannerProps {
  season: FestiveSeasonInfo;
}

const DISMISS_KEY = 'lyrihost_christmas_banner_dismissed_2026_v2';

export function FestiveBanner({ season }: FestiveBannerProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (!season.active || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <section
      role="status"
      aria-label="Christmas festive hosting offer"
      className="festive-banner relative mb-6 overflow-visible rounded-lg border border-amber-400/35"
    >
      <SnowDriftBorder />
      <HollyCornerSprig position="top-left" />
      <HollyCornerSprig position="top-right" />

      <div className="relative overflow-hidden rounded-lg px-5 py-4 sm:px-6 sm:py-5">
        {!imgFailed && (
          <img
            src={christmasBannerArt}
            alt="Evergreen Christmas pine garland with warm golden fairy lights and red ribbon"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-45"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07150d]/92 via-[#09120d]/82 to-[#1f0d0c]/88"
        />

        <div className="relative z-10 flex items-start justify-between gap-4 sm:items-center">
          <div className="flex items-start gap-3.5 sm:items-center">
            <svg
              width="34"
              height="34"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
              className="mt-0.5 h-8 w-8 shrink-0 drop-shadow-[0_2px_8px_rgba(245,208,122,0.35)] sm:mt-0"
            >
              <path
                d="M18 2L19.6 6.2L24 6.4L20.5 9.1L21.7 13.4L18 10.9L14.3 13.4L15.5 9.1L12 6.4L16.4 6.2L18 2Z"
                fill="#f5d07a"
              />
              <path d="M18 11L9 21H27L18 11Z" fill="#166534" stroke="#6ee7b7" strokeOpacity="0.45" strokeWidth="0.9" />
              <path d="M18 17L6 29H30L18 17Z" fill="#14532d" stroke="#6ee7b7" strokeOpacity="0.4" strokeWidth="0.9" />
              <rect x="16" y="29" width="4" height="5" rx="0.8" fill="#78350f" />
              <circle cx="14" cy="24" r="1.6" fill="#ef4444" />
              <circle cx="21" cy="20" r="1.4" fill="#f5d07a" />
              <circle cx="23" cy="26" r="1.6" fill="#f87171" />
              <circle cx="11" cy="27" r="1.3" fill="#fde68a" />
            </svg>

            <div className="space-y-0.5">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h2 className="font-display text-xl font-semibold tracking-tight text-amber-100 sm:text-2xl">
                  Merry Christmas from Lyri<span className="italic text-red-400">host</span>
                </h2>
                <span aria-hidden="true" className="text-amber-400/50">·</span>
                <span className="font-mono text-[11px] font-medium text-amber-300 tabular-nums">
                  {season.daysRemaining} {season.daysRemaining === 1 ? 'day' : 'days'} left
                </span>
              </div>
              <p className="max-w-3xl text-xs leading-relaxed text-slate-200">
                Celebrate the holidays with{' '}
                <strong className="font-semibold text-emerald-300 tabular-nums">
                  {season.christmasMaxDeployments} free deployments
                </strong>{' '}
                for {season.freeDurationDays} days per account through January 5. Standard operation ({season.normalMaxDeployments} free deployment for {season.freeDurationDays} days) returns automatically on January 6.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss festive banner"
            className="shrink-0 rounded-md border border-amber-400/20 bg-black/25 p-1.5 text-slate-300 transition-colors hover:border-amber-400/45 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
