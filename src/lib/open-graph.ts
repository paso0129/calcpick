import type { Metadata } from 'next';
import { SITE_DESCRIPTION, SITE_NAME } from './constants';
import { contentType, size } from './og-image';

type OpenGraph = NonNullable<Metadata['openGraph']>;

export const DEFAULT_TITLE = `${SITE_NAME} - Free Online Financial Calculators`;

/** Image served by src/app/opengraph-image.tsx. */
const SITE_OG_IMAGE = { url: '/opengraph-image', ...size, type: contentType };

/**
 * Site-wide Open Graph defaults used by the root layout.
 *
 * Deliberately has no `url`: a page that does not declare its own Open Graph
 * then has no og:url at all, instead of claiming the home page URL.
 */
export const DEFAULT_OPEN_GRAPH = {
  type: 'website',
  locale: 'en_US',
  siteName: SITE_NAME,
  title: DEFAULT_TITLE,
  description: SITE_DESCRIPTION,
} satisfies OpenGraph;

/**
 * Open Graph for a page that keeps the site defaults but has its own URL.
 * A page-level `openGraph` replaces the root one entirely (including the
 * file-based root image), so the defaults and the site image are added back.
 */
export function openGraphWithUrl(url: string): OpenGraph {
  return { ...DEFAULT_OPEN_GRAPH, images: [SITE_OG_IMAGE], url };
}
