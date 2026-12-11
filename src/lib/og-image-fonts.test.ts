import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { UNIT_SEO } from './unit-seo';

// The OG fonts are a Latin subset (see src/lib/fonts/README.md). A character missing from
// them makes Satori try to fetch a fallback font at runtime, so every OG string must be covered.

const SRC = path.resolve(__dirname, '..');
const FONTS = ['Geist-Regular.ttf', 'Geist-Bold.ttf'];
// Emoji are drawn as images by ImageResponse, not from these fonts.
const EMOJI = /\p{Extended_Pictographic}|️|‍/u;

/** Code points mapped by the font's format-4 (BMP) cmap subtable. */
function cmapCodePoints(file: string): Set<number> {
  const buf = readFileSync(path.join(SRC, 'lib/fonts', file));
  const numTables = buf.readUInt16BE(4);
  let cmap = -1;
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16;
    if (buf.toString('latin1', rec, rec + 4) === 'cmap') cmap = buf.readUInt32BE(rec + 8);
  }
  if (cmap < 0) throw new Error(`${file}: no cmap table`);
  const subtables = buf.readUInt16BE(cmap + 2);
  for (let i = 0; i < subtables; i++) {
    const sub = cmap + buf.readUInt32BE(cmap + 4 + i * 8 + 4);
    if (buf.readUInt16BE(sub) !== 4) continue;
    const segCount = buf.readUInt16BE(sub + 6) / 2;
    const ends = sub + 14;
    const starts = ends + segCount * 2 + 2;
    const points = new Set<number>();
    for (let s = 0; s < segCount; s++) {
      const end = buf.readUInt16BE(ends + s * 2);
      // ponytail: assumes every code point in a segment maps to a glyph; true for pyftsubset output.
      for (let cp = buf.readUInt16BE(starts + s * 2); cp <= end && cp !== 0xffff; cp++) points.add(cp);
    }
    return points;
  }
  throw new Error(`${file}: no format-4 cmap subtable`);
}

function ogSourceFiles(): string[] {
  const routes = readdirSync(path.join(SRC, 'app'), { recursive: true, encoding: 'utf8' })
    .filter((f) => path.basename(f) === 'opengraph-image.tsx')
    .map((f) => path.join(SRC, 'app', f));
  return [...routes, path.join(SRC, 'lib/og-image.tsx')];
}

/** Every string an OG image can draw: route literals, JSX text in the template, unit SEO copy. */
function ogText(): string {
  const parts = ogSourceFiles().flatMap((file) => {
    const src = readFileSync(file, 'utf8');
    const literals = [...src.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\(.)/g, '$1'));
    const jsxText = [...src.matchAll(/>([^<>{}]+)</g)].map((m) => m[1]);
    return [...literals, ...jsxText];
  });
  const unitSeo = Object.values(UNIT_SEO).flatMap((seo) => [seo.h1, seo.description]);
  return [...parts, ...unitSeo].join('\n');
}

describe('OG font subset', () => {
  it('found the OG routes and template text', () => {
    expect(ogSourceFiles().length).toBeGreaterThanOrEqual(17);
    expect(ogText()).toContain('Free Online Calculators');
  });

  it.each(FONTS)('%s covers every character drawn in OG images', (font) => {
    const points = cmapCodePoints(font);
    const missing = [...new Set(ogText())]
      .filter((ch) => !/\s/.test(ch) && !EMOJI.test(ch))
      .filter((ch) => !points.has(ch.codePointAt(0)!));
    expect(missing).toEqual([]);
  });
});
