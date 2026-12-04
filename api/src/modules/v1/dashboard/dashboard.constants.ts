/** Days counting today, or `all`: every stay up to today, with nothing to compare against. */
export const DASHBOARD_PERIODS = ['7', '30', '90', 'all'] as const;
export type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number];
export const DEFAULT_DASHBOARD_PERIOD: DashboardPeriod = '30';

/** The monthly chart: the current month and the five before it. */
export const DASHBOARD_MONTHS = 6;
