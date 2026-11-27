import { ReactNode } from 'react';

interface NoticeProps {
  /** alert: blocks the calculation (e.g. "No loan needed"). status: information. Visual only. */
  kind: 'alert' | 'status';
  children: ReactNode;
}

/** Visible notice. Announcements go through LiveAnnouncer, which stays mounted. */
export default function Notice({ kind, children }: NoticeProps) {
  const tone = kind === 'alert'
    ? 'border-amber-500/40 bg-amber-500/10 text-text-primary'
    : 'border-dark-border bg-dark-elevated text-text-secondary';
  return <p className={`rounded-lg border px-4 py-3 text-sm ${tone}`}>{children}</p>;
}
