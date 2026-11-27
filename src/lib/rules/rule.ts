/**
 * Rule values taken from official sources (FHA MIP, VA funding fee, conforming limits).
 * A value is shown or prefilled only when ruleStatus(...) is 'usable'.
 */

export interface RuleSource {
  title: string;
  publisher: string;
  url: string;
  /** Sentence copied from the source page that states the value. */
  quote: string;
}

export interface Rule<T> {
  value: T;
  effectiveFrom: string; // 'YYYY-MM-DD'
  /** Only when the source states an end date. */
  effectiveTo: string | null;
  /** After this day the value is no longer shown until checked again. */
  reviewBy: string;
  /** Day the value and quote were compared with the official page. null = not verified. */
  verifiedOn: string | null;
  sources: readonly RuleSource[];
}

export type RuleStatus = 'usable' | 'unverified' | 'notYetEffective' | 'expired' | 'stale';

/** Dates are ISO 'YYYY-MM-DD', so string comparison is date comparison. */
export function ruleStatus(rule: Rule<unknown>, today: string): RuleStatus {
  if (rule.verifiedOn === null) return 'unverified';
  if (today < rule.effectiveFrom) return 'notYetEffective';
  if (rule.effectiveTo !== null && today > rule.effectiveTo) return 'expired';
  if (today > rule.reviewBy) return 'stale';
  return 'usable';
}

export function isUsable<T>(rule: Rule<T>, today: string | null): boolean {
  return today !== null && ruleStatus(rule, today) === 'usable';
}

/** From a set of dated values (e.g. yearly limits), the one usable today, or null. */
export function pickUsable<T>(rules: readonly Rule<T>[], today: string | null): Rule<T> | null {
  return rules.find((rule) => isUsable(rule, today)) ?? null;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function longDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

function shortMonth(iso: string): string {
  const [y, m] = iso.split('-').map(Number);
  return `${MONTHS[m - 1].slice(0, 3)} ${y}`;
}

/** "Source: VA.gov, rates effective April 7, 2023. Checked Nov 2026." */
export function sourceLine(rule: Rule<unknown>, what: string): string {
  const publisher = rule.sources[0]?.publisher ?? '';
  const checked = rule.verifiedOn ? ` Checked ${shortMonth(rule.verifiedOn)}.` : '';
  return `Source: ${publisher}, ${what} effective ${longDate(rule.effectiveFrom)}.${checked}`;
}

/** Local calendar date as 'YYYY-MM-DD'. */
export function todayIso(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
