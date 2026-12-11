Geist Regular/Bold 1.900 (vercel/geist-font v1.10.0 release zip), SIL OFL 1.1 — see OFL.txt. No Reserved Font Name.
Latin subset for OG images (`src/lib/og-image.tsx`), made with fontTools 4.x:
`pyftsubset Geist-<Weight>.ttf --unicodes="U+0020-007E,U+00A0-00FF,U+2013-2014,U+2018-2019,U+201C-201D,U+2022,U+2026" --no-hinting --output-file=Geist-<Weight>.ttf`
`src/lib/og-image-fonts.test.ts` checks every OG string is covered.
