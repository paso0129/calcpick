# CalcPick

Free online financial & everyday calculators — **[www.calcpick.com](https://www.calcpick.com)**

금융 계산기(대출 상환, 복리, 부채 상환 계획, 인플레이션, ROI)와 생활 계산기(퍼센트, 할인, 팁, 판매세, 단위 변환)를 한곳에 모은 정적 사이트입니다. 계산은 전부 브라우저에서 처리하고 서버는 없습니다.

## Calculators

| 금융 | 생활 |
|---|---|
| Mortgage, Auto Loan, Personal Loan, Student Loan | Percentage, Discount, Tip, Sales Tax |
| Compound Interest (성장 차트) | Basic Calculator |
| Debt Payoff (상환 일정 차트) | Unit Converter (Length, Weight, Temperature, Volume, Area, Speed, Time, Data) |
| Inflation, ROI | |

## Stack

- Next.js 14 (App Router), React 18, TypeScript
- Tailwind CSS, Recharts (복리·상환·인플레이션 차트)
- 계산 로직은 `src/lib/calculators/`에 순수 함수로 분리하고 Vitest로 단위 테스트
- 페이지마다 `opengraph-image.tsx`로 OG 이미지 생성, `manifest.ts`로 PWA 메타데이터
- Vercel 배포

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm test         # vitest
```

## Structure

```
src/app/calculator/<name>/   # page.tsx + layout.tsx(메타데이터) + opengraph-image.tsx (+ Charts.tsx)
src/lib/calculators/         # 계산 로직 + *.test.ts
src/lib/constants.ts         # 사이트 이름·URL·설명
```
