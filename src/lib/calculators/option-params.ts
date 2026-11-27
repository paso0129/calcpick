/** Parsing and writing of optional ("More options") share-URL values. */

export interface Range {
  min: number;
  max: number;
}

function parseInRange(params: URLSearchParams, key: string, range: Range): number | null {
  const raw = params.get(key);
  if (raw === null || raw.trim() === '') return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < range.min || value > range.max) return null;
  return value;
}

export function readNumber(params: URLSearchParams, key: string, fallback: number, range: Range): number {
  return parseInRange(params, key, range) ?? fallback;
}

export function readNullableNumber(params: URLSearchParams, key: string, range: Range): number | null {
  return parseInRange(params, key, range);
}

export function readEnum<T extends string>(
  params: URLSearchParams, key: string, allowed: readonly T[], fallback: T,
): T {
  const raw = params.get(key);
  return (allowed as readonly string[]).includes(raw ?? '') ? (raw as T) : fallback;
}

export function readFlag(params: URLSearchParams, key: string, fallback: boolean): boolean {
  const raw = params.get(key);
  if (raw === '1') return true;
  if (raw === '0') return false;
  return fallback;
}

type ParamValue = number | string | boolean | null;

/** [key, value, default] → share params, leaving out values equal to the default. */
export function compactParams(entries: readonly (readonly [string, ParamValue, ParamValue])[]): Record<string, string | number> {
  return Object.fromEntries(
    entries
      .filter(([, value, fallback]) => value !== fallback && value !== null)
      .map(([key, value]) => [key, typeof value === 'boolean' ? (value ? 1 : 0) : value as string | number]),
  );
}

/** Clamp a finite number into [min, max]. */
export function clampToRange(value: number, range: Range): number {
  return Math.min(range.max, Math.max(range.min, value));
}
