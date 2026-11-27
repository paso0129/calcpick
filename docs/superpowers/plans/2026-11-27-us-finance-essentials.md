# US Finance Essentials Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 기존 대출·복리 계산기에 미국 금융 필수 요소(PITI·PMI·HOA·FHA/VA·판매세·수수료·APR·원금균등·추가 상환·APY)를 접힌 "More options" 안에 더한다.

**Architecture:** 정수 센트 상환 코어(`amortization.ts`) 하나를 대출 계산기 넷이 같이 쓴다. 계산 lib 은 순수 함수, 페이지는 결과만 그린다. 규칙 값(VA·FHA·컨포밍)은 `src/lib/rules/` 데이터 + `ruleStatus()` 하나로 판정한다. 추가 입력 폼은 계산기 폴더 안 `*Options.tsx` 로 뺀다.

**Tech Stack:** Next.js 14 (app router), React 18, TypeScript, Tailwind, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-27-us-finance-essentials-design.md`

## Global Constraints

- title·H1 불변. description 은 mortgage·auto-loan·student-loan 만 바꾼다(설계 11.2).
- 새 라우트·새 계산기 없음. Sales Tax 페이지, `AmortizationTable`, `PaymentChart`, `ResultCard`, `NumberInput` 수정 금지.
- 금액은 정수 센트, half-up(`Math.round`). 비율 비교도 정수(`loanCents * 100 > priceCents * 80`).
- 합계: Total repaid = 상환표 납입 합. Cost of borrowing = 이자 + 수수료(+MI). 기간 항목은 `payoffMonths` 까지.
- 추가 입력은 전부 `More options`(`<details>`) 안. 기본값인 옵션은 공유 URL 에 넣지 않는다. 기존 키 유지.
- 미리 채우는 규칙 값은 `ruleStatus(...) === 'usable'` 일 때만. PMI 요율·차량 세율·FHA 요율(미확인)은 빈칸.
- 페이지 파일 800줄 이하. 함수 50줄 이하. 입력 객체 불변.
- 커밋: 단계마다 한국어 conventional, 공동 저자 줄 없음. push 금지.
- sitemap lastmod(`src/lib/seo-pages.ts`)는 본문이 바뀐 페이지만 2026-11-27.

## Review Focus

1. 빈칸 입력과 0 의 구분(PMI·세율·FHA·인플레이션) — 빈칸은 `null`, 0 과 다르게 안내문을 띄운다. 새 `OptionalNumberInput` 으로 처리(NumberInput 수정 금지). 테스트: lib 가 `pmiRate: null` 에서 `pmiNotIncluded: true`, `0` 에서 false.
2. 대출액 0 또는 음수(계약금 = 집값, 차량 amountFinanced <= 0) — 납입액 0, 빈 상환표, NaN 없음. 테스트: mortgage downPayment=homePrice, auto-loan amountFinanced<0.
3. 추가 상환이 잔액보다 큼 — 1개월 종료, 음수 잔액 없음. 테스트: amortization extra 1e9.
4. 공유 URL 에 깨진 옵션 값(`lty=xyz`, 음수) — 기본값으로 떨어진다. 파서 함수에서 허용 값만 받는다. 테스트: `parseMortgageOptions` 류 파서 테스트.
5. Personal Loan % ↔ $ 단위 전환 — 값 0 으로 리셋. 컴포넌트 로직이라 화면 확인 항목.

---

### Task 0: 상환 코어 + 센트 규칙 (설계 4.1·4.2·12.4)

**Files:**
- Create: `src/lib/money.ts` (`toCents`, `toDollars`, `roundCents`), `src/lib/calculators/amortization.ts`, `src/lib/calculators/amortization.test.ts`, `src/lib/money.test.ts`
- Modify: `mortgage.ts`, `auto-loan.ts`, `personal-loan.ts`, `student-loan.ts`(Standard·Extended 만 코어, Graduated 는 센트 반올림만), 각 테스트, `src/types/calculator.ts`(`LoanResult` 에 `payoffMonths`, `costOfBorrowing`)
- Coverage include 에 `src/lib/money.ts`, `src/lib/rules/**` 추가.

**Interfaces (Produces):**
- `toCents(dollars: number): number`, `toDollars(cents: number): number`, `roundCents(cents: number): number`
- `amortize(input: AmortizationInput): AmortizationOutput` (설계 4.2 타입 그대로), `levelPaymentCents(principalCents, annualRatePercent, termMonths): number`

- [ ] Step 1: 실패 테스트 — 설계 12.1 `amortization.test.ts` 전부: 280k → 176979c / 이자 35712512c / 마지막 잔액 0; 315k → 199101 / 40176834; 추가 20000c → 273개월 / 25584158; 격주 14748c 추가 → 290개월; 0% → P/n; 원금균등 15k 8.5% 36 → 첫 52292, 마지막 41950, 이자 196560; 원금 합 = 원금; 입력 불변; extra 가 잔액보다 크면 1개월.
- [ ] Step 2: `npx vitest run src/lib/calculators/amortization.test.ts` FAIL 확인.
- [ ] Step 3: 구현. 매달 이자 `Math.round(balance * r)`, 마지막 달(k === n) 또는 원금 > 잔액이면 잔액 전부.
- [ ] Step 4: 네 lib 을 코어로 교체, 12.4 테스트 수정(`toBe(0)`, 상환표 합 기준). PASS.
- [ ] Step 5: lint·tsc·vitest --coverage·build 후 커밋 `refactor: 대출 계산기 상환 코어를 정수 센트로 통합`.

### Task 1: Mortgage — PITI·PMI·HOA·추가/격주 (설계 5, 12.1 mortgage, 11.3)

**Files:**
- Create: `src/components/calculator/AdvancedOptions.tsx`, `SegmentedControl.tsx`, `OptionalNumberInput.tsx`; `src/app/calculator/mortgage/MortgageOptions.tsx`, `src/lib/calculators/mortgage-options.ts`(URL 파서·요약) + test
- Modify: `mortgage.ts`, `mortgage.test.ts`, `mortgage/page.tsx`, `mortgage/layout.tsx`(description), `seo-pages.ts`

**Interfaces:**
- `calculateMortgage(input: MortgageInput): MortgageResult`. 입력 선택 필드: `loanType?: 'conventional'|'fha'|'va'`, `pmiRate?: number|null`, `hoa?: number`, `extraMonthly?: number`, `biweekly?: boolean`, `fhaUpfrontRate?: number|null`, `fhaAnnualRate?: number|null`, `fhaMipMonths?: number|null`, `vaFirstUse?: boolean`, `vaExempt?: boolean`, `vaFundingFeeRate?: number`(4단계).
- 출력: `monthlyPayment`(PITI+HOA), `pitiPayment`, `monthlyPrincipalInterest`, `monthlyTax`, `monthlyInsurance`, `monthlyMortgageInsurance`, `monthlyHoa`, `baseLoan`, `financedFee`, `loanAmount`, `ltvOver80`, `pmiAutoEndMonth|null`, `pmiRequestMonth|null`, `pmiNotIncluded`, `mortgageInsuranceTotal`, `totalInterest`, `totalPayment`(상환표 합+세금·보험·HOA·MI), `costOfBorrowing`, `payoffMonths`, `interestSavedByExtra`, `monthsSavedByExtra`, `schedule`.
- [ ] 테스트(설계 12.1): LTV 80.00% → MI 0, 80.01% → >0; 350k·10%·0.5% → 13125c, auto 109, request 95; `pmiRate: null` → `pmiNotIncluded`; 추가 상환 조기 상환 시 PMI 합은 payoffMonths 까지; 15년 중간 시점 91 과 78% 중 빠른 쪽; HOA 는 PITI 밖 total 안; downPayment = homePrice → 0·빈 상환표.
- [ ] 구현 → 페이지(Down Payment 상한 100% 미만, 결과 카드, Loan Details 모바일 접힘, 안내 줄, 본문 H2/H3·FAQ 2개, 공유 URL 새 키) → 검증 → 커밋.

### Task 2: Car Payment (설계 6)

**Files:** `auto-loan.ts`/test, `auto-loan/page.tsx`, `auto-loan/AutoLoanOptions.tsx`, `auto-loan/layout.tsx`(description), `seo-pages.ts`
**Interfaces:** 입력 선택 필드 `salesTaxRate?: number|null`, `tradeInReducesTax?: boolean`(기본 true), `amountOwed?`, `rebate?`, `taxBeforeRebate?`(기본 true), `taxableFees?`, `nonTaxableFees?`. 출력 추가: `taxableAmount`, `salesTax`, `fees`, `outTheDoor`, `netTradeIn`, `negativeEquity`, `amountFinanced`, `noLoanNeeded`, `payoffMonths`, `costOfBorrowing`.
- [ ] 테스트: 6.2 두 예(190400/246400c, 69468/70563c, 이자 617657/627407c); 과세 수수료만 세금; amountFinanced <= 0 → 0; 트레이드인 > 가격 → 세금 0; 세율 null; 기본값 30k 5.5% 60 → 57303c.
- [ ] 구현 → 페이지(Price Breakdown, Total Cost 칸 삭제, negative equity 줄, No loan needed) → 본문·FAQ 3개 → 검증 → 커밋.

### Task 3: Personal Loan (설계 7)

**Files:** `personal-loan.ts`/test, `src/lib/calculators/apr.ts`/test, `personal-loan/page.tsx`, `personal-loan/PersonalLoanOptions.tsx`, `seo-pages.ts`
**Interfaces:** `solveAprPercent(cashReceivedCents: number, paymentsCents: readonly number[]): number`(이분법 [0,1] 100회, 12*i*100). `calculatePersonalLoan` 입력 선택 필드 `feeValue?`, `feeUnit?: 'percent'|'dollar'`, `feeMode?: 'deducted'|'added'`, `method?: RepaymentMethod`, `extraMonthly?`. 출력 추가 `fee`, `principal`, `cashReceived`, `apr`, `firstPayment`, `lastPayment`, `payoffMonths`, `costOfBorrowing`.
- [ ] 테스트: 7.2 여섯 예(APR 12.03/11.86/40.28/35.68, 원금균등 52292→41950); 수수료 0 → APR = 금리; 0% + 수수료 → APR > 0; 두 방식 `totalPayment − cashReceived = costOfBorrowing`; 84개월 84행.
- [ ] 구현 → 라벨 `Interest Rate`, 기간 72·84, APR·Cash 카드, ComparisonPanel → 본문·FAQ → 검증 → 커밋.

### Task 4: 규칙 데이터 + FHA/VA + 컨포밍 + 소득 비율 (설계 4.3, 5, 10)

**Files:** `src/lib/rules/rule.ts`(타입·`ruleStatus`·`pickUsable`), `src/lib/rules/mortgage-rules.ts`(VA 표, FHA 행 null, 컨포밍 2026 미확인·2027 확인, PMI 규정 출처), `src/lib/rules/rules.test.ts`; mortgage lib/page/options 확장.
**Interfaces:** `ruleStatus(rule, today: string): RuleStatus`, `pickUsable<T>(rules: readonly Rule<T>[], today): Rule<T>|null`, `vaFundingFeeRate(downPercentBps…)`, `conformingNotice(baseLoanCents, loanType, today)`.
- [ ] 테스트: 다섯 상태와 경계일; 데이터 점검(https·quote·verifiedOn<reviewBy·effectiveTo>effectiveFrom); VA 0/4.99/5/10%·면제·이후 사용(752500/1155000/498750/393750c, P&I 225980c); FHA 1.75% → base 33775000, fee 591063, 대출 34366063, P&I 217217; 연 0.55% → 첫 해 15387c; 컨포밍 안내 Conventional 만·baseLoan 기준.
- [ ] VA.gov·CFPB·FHFA 원문을 열어 인용 대조 후 `verifiedOn: '2026-11-27'`. 열리지 않는 것은 null.
- [ ] 페이지: Loan Type, FHA 칸(미확인 → 빈칸), VA 스위치, 소득 비율, 출처 줄, FHA/VA H3·FAQ → 검증 → 커밋.

### Task 5: Compound Interest·Student Loan·Debt Payoff (설계 8·9)

- Compound: 루프를 `12/n` 개월마다 `(1+r/n)` 곱으로, 일 복리 별도; 입력 `rateType?: 'nominal'|'apy'`, `contributionTiming?: 'start'|'end'`, `inflationRate?: number|null`; 출력 `apy`, `realBalance|null`. 테스트: APY 5.1162/5.1267, 4.5% APY → 4.4020, 월초 302370.09·월말 300850.72, 반기 302121.21, APY 일 복리 1년 = P(1+apy), 왕복, 기존 테스트 그대로 PASS.
- Student: `extraMonthly?` → 코어/Graduated 루프; 출력 `payoffMonths`, `interestSaved`. description·JSON-LD 정정.
- Debt Payoff: 결과에 `neverPaysOff: string[]`(360 상한 도달 시 잔액 남은 부채 이름). 페이지 `role="alert"` 문구.
- [ ] 각 TDD → 페이지 → 검증 → 커밋(계산기별 1커밋).
