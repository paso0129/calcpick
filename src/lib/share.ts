import { SITE_URL } from '@/lib/constants';

export function buildShareUrl(pathname: string, params: Record<string, string | number>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value !== null && value !== undefined) {
      sp.set(key, String(value));
    }
  }
  return `${SITE_URL}${pathname}?${sp.toString()}`;
}

export type ShareSheetResult = 'shared' | 'dismissed' | 'unavailable';

/**
 * Opens the OS share sheet on touch devices only; desktop keeps copy-to-clipboard.
 * 'dismissed': user cancelled (AbortError) or a sheet is already open (InvalidStateError) — do nothing.
 * 'unavailable': no sheet (desktop / no Web Share) or it failed — caller copies the link instead.
 */
export async function tryShareSheet(
  share: ((data: ShareData) => Promise<void>) | undefined,
  isTouch: boolean,
  data: ShareData,
): Promise<ShareSheetResult> {
  if (!share || !isTouch) return 'unavailable';
  try {
    await share(data);
    return 'shared';
  } catch (error: unknown) {
    const name = error instanceof DOMException ? error.name : '';
    return name === 'AbortError' || name === 'InvalidStateError' ? 'dismissed' : 'unavailable';
  }
}

/** A finite number from the URL, or null (missing, empty, NaN, Infinity). */
export function getParamNumber(params: URLSearchParams, key: string): number | null {
  const v = params.get(key);
  if (v === null || v.trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** Whole-number param (months, years): a shared fraction is rounded so the field shows what is used. */
export function getParamInteger(params: URLSearchParams, key: string): number | null {
  const n = getParamNumber(params, key);
  return n === null ? null : Math.round(n);
}

export function getParamString(params: URLSearchParams, key: string): string | null {
  return params.get(key);
}

export function getParamJson<T>(params: URLSearchParams, key: string): T | null {
  const v = params.get(key);
  if (v === null) return null;
  try {
    return JSON.parse(v) as T;
  } catch {
    return null;
  }
}
