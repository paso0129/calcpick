interface LiveAnnouncerProps {
  /** status: polite updates. alert: problems that block the result. */
  kind: 'status' | 'alert';
  messages: readonly string[];
}

/**
 * Always-rendered, visually hidden live region. Screen readers announce changes to its text,
 * which is more reliable than mounting a new role="status" element. Visible notices carry no role.
 */
export default function LiveAnnouncer({ kind, messages }: LiveAnnouncerProps) {
  return (
    <div role={kind} aria-live={kind === 'alert' ? 'assertive' : 'polite'} aria-atomic="true" className="sr-only">
      {messages.join(' ')}
    </div>
  );
}
