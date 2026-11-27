import Notice from './Notice';

export interface NoticeItem {
  /** Stable key (e.g. a debt id). */
  id: string;
  text: string;
}

/** Plain messages keyed by their own text, for lists without duplicates. */
export function noticesFrom(messages: readonly string[]): NoticeItem[] {
  return messages.map((text) => ({ id: text, text }));
}

interface NoticeRegionProps {
  notices: readonly NoticeItem[];
  /** alert: blocks the result. status: information. */
  kind: 'status' | 'alert';
  /** true: an always-mounted live region, so screen readers announce new notices once. */
  live: boolean;
  /** Which side of the region gets spacing when it has notices (it takes no space when empty). */
  spacing: 'above' | 'below';
}

/**
 * Visible notices inside one container that stays mounted. When live, the container itself is the
 * live region (no hidden copy), and only added notices are announced (aria-atomic=false).
 */
export default function NoticeRegion({ notices, kind, live, spacing }: NoticeRegionProps) {
  const gap = spacing === 'above' ? '[&:not(:empty)]:mt-6' : '[&:not(:empty)]:mb-6';
  const liveProps = live
    ? { role: kind, 'aria-live': kind === 'alert' ? 'assertive' as const : 'polite' as const, 'aria-atomic': false }
    : {};
  return (
    <div {...liveProps} className={`space-y-3 ${gap}`}>
      {notices.map((notice) => <Notice key={notice.id} kind={kind}>{notice.text}</Notice>)}
    </div>
  );
}
