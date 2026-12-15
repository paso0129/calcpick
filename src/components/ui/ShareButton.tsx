'use client';

import { useState, useCallback } from 'react';
import { trackShare } from '@/lib/analytics';
import { tryShareSheet } from '@/lib/share';

interface ShareButtonProps {
  getShareUrl: () => string;
  slug?: string;
  size?: 'sm' | 'md';
}

export default function ShareButton({ getShareUrl, slug, size = 'md' }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const copyLink = useCallback((url: string) => {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      if (slug) {
        trackShare('url', slug);
      }
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      /* silently ignore */
    });
  }, [slug]);

  // Touch devices: OS share sheet (KakaoTalk, Messages, WhatsApp…). Desktop or share failure: copy the link.
  const handleClick = useCallback(async () => {
    const url = getShareUrl();
    const result = await tryShareSheet(
      typeof navigator.share === 'function' ? navigator.share.bind(navigator) : undefined,
      window.matchMedia('(pointer: coarse)').matches,
      { title: document.title, url },
    );
    if (result === 'shared' && slug) trackShare('native', slug);
    if (result === 'unavailable') copyLink(url);
  }, [getShareUrl, slug, copyLink]);

  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  const padding = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm';

  // ponytail: icon-only below 320px (folded Galaxy Fold cover screen) so the title row fits; the label stays for screen readers.
  return (
    <>
      <button
        onClick={handleClick}
        className={`inline-flex items-center gap-1.5 ${padding} rounded-lg font-medium transition-colors ${
          copied
            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
            : 'bg-dark-elevated border border-dark-border text-text-secondary hover:text-text-primary hover:border-accent-500/50'
        }`}
        title="Share link"
      >
        {copied ? (
          <>
            <svg className={iconSize} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="max-[319px]:sr-only">Link Copied!</span>
        </>
      ) : (
        <>
          <svg className={iconSize} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          <span className="max-[319px]:sr-only">Share</span>
        </>
      )}
    </button>
    {/* Announces only the copy result; the button label itself is not a live region. */}
    <span className="sr-only" role="status">{copied ? 'Link copied' : ''}</span>
    </>
  );
}
