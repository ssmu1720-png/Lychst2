export const NORMAL_MAX_DEPLOYMENTS = 1;
export const CHRISTMAS_MAX_DEPLOYMENTS = 2;
export const FREE_DEPLOYMENT_DAYS = 30;

export interface FestiveSeasonInfo {
  active: boolean;
  seasonName: string;
  maxDeploymentsPerUser: number;
  normalMaxDeployments: number;
  christmasMaxDeployments: number;
  freeDurationDays: number;
  endsAtIso: string | null;
  daysRemaining: number;
}

/**
 * Festive Christmas window: December 1 through January 5 (inclusive, UTC).
 * Starting January 6 00:00:00 UTC, the app automatically reverts to normal
 * styling and normal quota (1 free deployment for 30 days per user).
 */
export function isChristmasSeason(date: Date = new Date()): boolean {
  const month = date.getUTCMonth(); // 0 = Jan, 11 = Dec
  const day = date.getUTCDate();
  return month === 11 || (month === 0 && day <= 5);
}

export function getChristmasEndDateUtc(date: Date = new Date()): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  // If in December, festive season ends Jan 6 00:00:00 UTC of next year.
  // If in Jan 1-5, festive season ends Jan 6 00:00:00 UTC of current year.
  const endYear = month === 11 ? year + 1 : year;
  return new Date(Date.UTC(endYear, 0, 6, 0, 0, 0, 0));
}

export function getFestiveSeasonInfo(date: Date = new Date()): FestiveSeasonInfo {
  const active = isChristmasSeason(date);
  if (!active) {
    return {
      active: false,
      seasonName: 'Standard',
      maxDeploymentsPerUser: NORMAL_MAX_DEPLOYMENTS,
      normalMaxDeployments: NORMAL_MAX_DEPLOYMENTS,
      christmasMaxDeployments: CHRISTMAS_MAX_DEPLOYMENTS,
      freeDurationDays: FREE_DEPLOYMENT_DAYS,
      endsAtIso: null,
      daysRemaining: 0,
    };
  }

  const end = getChristmasEndDateUtc(date);
  const msLeft = Math.max(0, end.getTime() - date.getTime());
  const daysRemaining = Math.max(1, Math.ceil(msLeft / 86_400_000));

  return {
    active: true,
    seasonName: 'Christmas',
    maxDeploymentsPerUser: CHRISTMAS_MAX_DEPLOYMENTS,
    normalMaxDeployments: NORMAL_MAX_DEPLOYMENTS,
    christmasMaxDeployments: CHRISTMAS_MAX_DEPLOYMENTS,
    freeDurationDays: FREE_DEPLOYMENT_DAYS,
    endsAtIso: end.toISOString(),
    daysRemaining,
  };
}

export function getEffectiveMaxDeployments(
  storedMax: number,
  isAdmin: boolean,
  date: Date = new Date()
): number {
  if (isAdmin) return 999;
  const base = Number.isFinite(storedMax) && storedMax >= 0 ? Math.floor(storedMax) : NORMAL_MAX_DEPLOYMENTS;
  if (isChristmasSeason(date)) {
    return Math.max(base, CHRISTMAS_MAX_DEPLOYMENTS);
  }
  return base;
}

export function computeFreeDeploymentExpiryIso(fromDate: Date = new Date()): string {
  return new Date(fromDate.getTime() + FREE_DEPLOYMENT_DAYS * 86_400_000).toISOString();
}
