import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Next 14 served OG images as immutable for a year; Next 16's ImageResponse defaults to
// `public, max-age=0, must-revalidate`. Restore the old header for images that pages link
// with a per-build `?hash` (safe to cache forever). Unhashed links keep the default.
const IMMUTABLE_CACHE_CONTROL = 'public, immutable, no-transform, max-age=31536000';

// ImageResponse only bundles Geist Regular, so any bold weight rendered as regular.
// Ship Geist Regular + Bold, font version 1.900 from the vercel/geist-font v1.10.0 release zip
// (OFL, see ./fonts/OFL.txt); passing `fonts` replaces the default.
const FONT_FILES = [
  { url: new URL('./fonts/Geist-Regular.ttf', import.meta.url), weight: 400 },
  { url: new URL('./fonts/Geist-Bold.ttf', import.meta.url), weight: 700 },
] as const;

async function loadFont(url: URL): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`OG font load failed: ${url} (${res.status})`);
  return res.arrayBuffer();
}

type OgFont = { name: string; data: ArrayBuffer; weight: 400 | 700; style: 'normal' };

// Read once per isolate; a failed read is forgotten so the next request retries.
let fontsPromise: Promise<OgFont[]> | undefined;

function loadFonts(): Promise<OgFont[]> {
  fontsPromise ??= readFonts().catch((error: unknown) => {
    fontsPromise = undefined;
    throw error;
  });
  return fontsPromise;
}

function readFonts(): Promise<OgFont[]> {
  return Promise.all(
    FONT_FILES.map(async ({ url, weight }) => ({
      name: 'Geist',
      data: await loadFont(url),
      weight,
      style: 'normal' as const,
    }))
  );
}

export async function generateOGImage({
  title,
  description,
  icon,
  isLinkedWithHash = true,
}: {
  title: string;
  description: string;
  icon?: string;
  isLinkedWithHash?: boolean;
}) {
  const fonts = await loadFonts();
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
          fontFamily: 'Geist',
        }}
      >
        {/* Top accent bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '6px',
            background: 'linear-gradient(90deg, #3b82f6, #60a5fa, #3b82f6)',
            display: 'flex',
          }}
        />

        {/* Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '0 60px 40px',
            textAlign: 'center',
          }}
        >
          {/* Icon */}
          {icon && (
            <div
              style={{
                fontSize: 88,
                marginBottom: 20,
                display: 'flex',
              }}
            >
              {icon}
            </div>
          )}

          {/* Title */}
          <div
            style={{
              fontSize: icon ? 68 : 80,
              fontWeight: 700,
              color: '#f1f5f9',
              lineHeight: 1.15,
              marginBottom: 20,
              display: 'flex',
            }}
          >
            {title}
          </div>

          {/* Description */}
          <div
            style={{
              fontSize: 34,
              color: '#94a3b8',
              lineHeight: 1.35,
              maxWidth: 1060,
              display: 'flex',
            }}
          >
            {description}
          </div>
        </div>

        {/* Bottom branding */}
        <div
          style={{
            position: 'absolute',
            bottom: 36,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 10,
              background: '#3b82f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            C
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 700,
              color: '#f1f5f9',
              display: 'flex',
            }}
          >
            Calc
            <span style={{ color: '#3b82f6' }}>Pick</span>
          </div>
          <div
            style={{
              fontSize: 26,
              color: '#64748b',
              marginLeft: 8,
              display: 'flex',
            }}
          >
            Free Online Calculators
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts,
      ...(isLinkedWithHash ? { headers: { 'Cache-Control': IMMUTABLE_CACHE_CONTROL } } : {}),
    }
  );
}
