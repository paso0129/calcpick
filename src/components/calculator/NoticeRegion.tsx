import Notice from './Notice';

export interface NoticeItem {
  /** Stable key for the kind of notice (e.g. 'pmi-missing', a debt id), never the text itself,
   *  so a notice whose numbers change is updated in place instead of re-created. */
  id: string;
  text: string;
  /** Short official-source link shown after the text (e.g. "Source: CFPB"). */
  source?: { label: string; url: string };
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
      {notices.map((notice) => (
        <Notice key={notice.id} kind={kind}>
          {notice.text}
          {notice.source && (
            <>
              {' '}
              <a href={notice.source.url} className="underline hover:text-accent-500" rel="noopener noreferrer" target="_blank">
                {notice.source.label}
              </a>
            </>
          )}
        </Notice>
      ))}
    </div>
  );
}
