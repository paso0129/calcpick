# 미국 금융 필수 요소 추가 설계 (기존 계산기 보강)

- 작성일: 2026-11-27 (같은 날 리뷰 반영 개정. P2 7건과 P3 를 반영했다. 확정한 판단은 `[Claude 판단]` 으로 표시한다)
- 구현 후 동기화: 2026-11-27. 구현 리뷰(1~4차)에서 바뀐 결정은 해당 절에 `[구현 리뷰]` 로 고쳤고, 17장에 한데 모았다.
- 기준 브랜치: `seo/phase1-technical` (이 위에서 구현)
- 성격: 설계만. 코드 변경 없음.
- 범위: **기존 계산기에 요소를 더한다.** 새 계산기는 만들지 않는다(후보는 13장에만 적는다).
- 한국어 섹션(`feat/ko-finance`)에는 의존하지 않는다. "근거 없는 값은 화면에 안 낸다"는 원칙만 가져온다.

## 1. 요약

1. Mortgage 에 PMI·HOA·대출 종류(Conventional/FHA/VA)·추가 상환을 넣고, 합계를 PITI 내역으로 보여 준다. 지금 title 이 이미 "PMI" 를 말하는데 계산은 없다. 이 차이를 먼저 메운다.
2. Car Payment 에 판매세율 입력·수수료·리베이트·트레이드인 잔존 대출을 넣고 out-the-door 가격을 보여 준다. 지금은 세금이 빠져 월 납입액이 실제보다 작게 나온다. 세율은 주 선택으로 채우지 않고 사용자가 넣는다.
3. Personal Loan 에 origination fee, 수수료 포함 APR, 원금균등 상환, 추가 상환을 넣는다. "loan calculator" 8위 페이지라 title·H1 은 건드리지 않는다.
4. 규칙 값(FHA MIP, VA funding fee, 컨포밍 한도)은 출처·인용·기준일·검토 기한·`verifiedOn` 을 가진 데이터로 둔다. 확인 안 된 값, 기한이 지난 값은 미리 채우지 않고 사용자가 입력하게 한다.
5. 추가 입력은 전부 접힌 "More options" 안에 둔다. 기본 화면은 지금과 같다. 결과 숫자는 센트 반올림과 합계 정의 변경(4.1)만큼 조금 달라진다. 기존 공유 URL 의 숫자가 조금 바뀌는 것은 받아들인다. `[Claude 판단]`

## 2. 현재 상태 (코드에서 확인)

| 계산기 | 현재 입력 | 현재 출력 | 확인한 문제 |
|---|---|---|---|
| Mortgage | Home Price, Down Payment(집값의 50% 까지), Loan Term(15/30), Interest Rate, Property Tax(/yr), Home Insurance(/yr) | Monthly Payment, P&I, Monthly Tax, Monthly Insurance, Total Interest, Total Cost, 상환표, 차트 | title 이 `Mortgage Calculator - Taxes, Insurance, PMI` 인데 PMI 계산이 없다. FAQ 는 PITI·28/36·PMI·FHA 를 설명만 한다. |
| Car Payment (`auto-loan`) | Vehicle Price, Down Payment, Trade-In Value, APR, Loan Term(36~84) | Monthly Payment, Total Interest, Total Cost, Loan Amount, 상환표 | 판매세·수수료 없음. FAQ 가 "trade-in 이 과세액을 줄인다"고 말하지만 계산에 없다. |
| Personal Loan | Loan Amount($1k~$100k), Term(12/24/36/48/60), Interest Rate (APR) | Monthly Payment, Total Interest, Total Cost, 상환표, $10k 당 납입액 표 | 라벨이 금리와 APR 을 같은 것으로 쓴다. 수수료가 없어서 지금은 같지만, 수수료를 넣으면 달라진다. |
| Compound Interest | Initial Investment, Monthly Contribution, Annual Rate, Years, Compounding(1/4/12/365) | Final Balance, Contributions, Interest, 연도별 표 | 적립 시점이 월초로 고정이다. 일 복리는 한 달을 30.44일로 근사한다. APY 표시 없음. |
| Student Loan | Loan Amount, Interest Rate, Plan(Standard 10yr / Extended 25yr / Graduated 10yr) | Monthly Payment, Total, Interest, 플랜 비교 | meta description 이 "income-driven repayment plans", "payoff date" 를 말하지만 둘 다 없다. 2026-07-01 이후 신규 대출에는 이 세 플랜이 적용되지 않는다(9장). |
| Debt Payoff | 부채 목록(name, balance, rate, minPayment), Extra Payment, Strategy | Payoff 기간·날짜, Total Interest, 전략 비교 | 최소 납입액이 이자보다 작으면 360개월 상한에서 조용히 멈춘다. 경고가 없다. |
| Sales Tax | Mode(add/remove), Price, Tax Rate, State | Tax, Total | 50개 주 + DC 세율이 `page.tsx` 안에 있다. 출처·기준일이 코드에 없다. "average combined" 값이다. |
| ROI | Initial, Final Value, Years, Additional Costs | ROI, Net Profit, CAGR | 없음 |
| Inflation | Mode, Amount, From/To Year, Years, Rate | CPI 환산, 미래 가치 | 없음 |

공통: 대출 세 계산기(`mortgage.ts`, `auto-loan.ts`, `personal-loan.ts`)와 `student-loan.ts` 가 같은 상환 루프를 각자 갖고 있다. 금액은 반올림 없는 부동소수다.

## 3. 무엇을 넣고 무엇을 빼나

판단 기준은 두 가지다. (1) 넣지 않으면 월 납입액이 눈에 띄게 틀린다. (2) 사람들이 그 요소를 붙여서 검색한다.

### 3.1 넣는 것

| 계산기 | 요소 | 넣는 이유 |
|---|---|---|
| Mortgage | PITI 합계와 내역 | 대출 심사가 보는 숫자다. FAQ 가 이미 PITI 를 설명한다. |
| Mortgage | PMI (계약금 20% 미만일 때) | $315k 대출에서 연 0.5% 면 월 $131.25 다. 빠지면 납입액이 6% 쯤 작게 나온다. title 약속이기도 하다. |
| Mortgage | PMI 종료 시점(78% 자동, 80% 요청) | "PMI 가 언제 없어지나"가 PMI 다음에 나오는 질문이다. CFPB 근거가 분명하다. |
| Mortgage | HOA (월) | 콘도·타운하우스에서는 월 수백 달러다. 입력 한 칸으로 끝난다. |
| Mortgage | 대출 종류: Conventional / FHA / VA | FHA 는 선취 MIP 가 대출액에 붙고 연 MIP 가 매달 붙는다. VA 는 funding fee 가 붙고 월 보험료가 없다. 종류가 다르면 월 납입액이 달라진다. |
| Mortgage | 추가 상환(월 추가액, 격주 상환) | 상환표가 이미 있어서 효과를 바로 보여 줄 수 있다. 예: $280k, 6.5%, 30년에 월 $200 추가 → 87개월 단축. |
| Mortgage | 소득 대비 비율(선택 입력) | 28/36 을 FAQ 에서만 말한다. 소득 한 칸이면 비율을 낼 수 있다. 순위는 낮다. |
| Car Payment | 판매세율(빈 입력, 사용자가 넣음) | $35k 차에 7% 면 $2,450 이다. 가장 큰 누락이다. 주 선택으로 채우지 않는 이유는 6.3 에 있다. |
| Car Payment | 트레이드인 세액 공제 스위치 | 주마다 다르다. 같은 예에서 세금이 $1,890 과 $2,450 으로 갈린다. |
| Car Payment | 트레이드인 잔존 대출(negative equity) | 남은 대출이 차 값보다 크면 차액이 새 대출에 얹힌다. "with trade in" 검색의 실제 상황이다. |
| Car Payment | 수수료 두 칸(과세 / 비과세), Manufacturer rebate | out-the-door 가격을 만들려면 필요하다. 수수료 과세 여부가 주마다 달라서 칸을 나눈다. |
| Car Payment | out-the-door 가격, Amount Financed 내역 | 딜러 견적서와 맞춰 볼 수 있는 숫자다. |
| Personal Loan | origination fee(% 또는 $, 차감/가산) | 실수령액이 달라진다. $15k 에 5% 면 $14,250 만 받는다. |
| Personal Loan | 수수료 포함 APR | 금리 8.5% 가 APR 12.03% 가 된다. 대출을 비교하는 기준이다. |
| Personal Loan | 상환 방식: 원리금균등 / 원금균등 + 비교 | 사용자가 요청한 항목이다. 범용 loan 계산기 성격을 만든다. |
| Personal Loan | 추가 상환 | Mortgage 와 같은 코어를 쓴다. 추가 비용이 거의 없다. |
| Compound Interest | APY 표시, 금리 입력 종류(nominal/APY) | 미국 예금 상품은 APY 로 광고한다. APY 를 nominal 칸에 넣으면 결과가 부풀려진다. |
| Compound Interest | 적립 시점(월초/월말), 반기 복리 | 지금은 월초 고정이다. 다른 계산기와 숫자가 안 맞는 주된 이유다. |
| Compound Interest | 인플레이션 조정 값(선택) | "today's dollars" 한 줄이다. 입력 한 칸. |
| Student Loan | 추가 상환, description 정정 | 9장 참고. |
| Debt Payoff | 최소 납입액 < 월 이자 경고 | 지금은 잘못된 결과를 말없이 낸다. |

### 3.2 빼는 것

| 항목 | 이유 |
|---|---|
| 학자금 소득연동 상환(IDR, RAP) | 2025년 법 개정으로 제도가 바뀌는 중이다. 2026-07-01 이후 신규 대출자는 Tiered Standard 와 RAP 만 고를 수 있고, 기존 소득연동 플랜은 2028-07-01 에 끝난다(교육부 Fact Sheet). 소득·가족 수·세금 신고 방식이 필요하고 규칙이 대출 시점에 따라 갈린다. 틀리면 피해가 크다. |
| 학자금 Tiered Standard | IDR·RAP 와 같은 제도 전환의 일부다. 같이 뺀다. `[Claude 판단]` |
| Car Payment 주 선택 → 세율 채움 | 기존 `US_STATE_RATES` 는 출처 없는 일반 판매세 평균이다. 차량에는 주마다 별도 세금이 있어 틀릴 수 있다(6.3). `[Claude 판단]` |
| Sales Tax 세율 데이터의 출처·기준일 보강 | 별도 후속 과제다. 이번에는 Sales Tax 계산기를 건드리지 않는다. |
| 별도 `/calculator/loan` 페이지 | "loan calculator" 8위인 personal-loan 과 자기잠식 위험이 있다. 같은 URL 에서 넓힌다(7.1). `[Claude 판단]` |
| USDA 대출 | 수요가 작다. 지역·소득 자격이 따로 있다. FY2027 수수료를 공식 고시로 확인하지 못했다. |
| 포인트·클로징 비용 | 월 납입액을 바꾸지 않는다. APR·손익분기 계산이 필요해서 Refinance/APR 계산기 성격이다. |
| ARM, 이자만 내는 대출 | 구조가 다른 대출이다. 새 계산기 범위다. |
| 재산세·보험료 주별 기본값 | 공식 단일 출처가 없다. 사용자 입력을 유지한다. |
| 주별 차량 세율·doc fee 상한·등록비 표 | 50개 주를 공식 출처로 다 확인해야 한다. 이번에는 사용자 입력 + 안내문으로 한다(6.3). |
| Compound Interest 세후 계산 | 계좌 종류(401k, IRA, 과세 계좌)에 따라 달라진다. 한 칸으로 정직하게 못 낸다. |
| ROI, Inflation 변경 | 빠진 필수 요소가 없다. |

## 4. 공통 설계

### 4.1 금액 계산 규칙

- 안에서는 **정수 센트**로 계산한다. 금리·요율은 number 로 둔다.
- 반올림은 half-up, 센트 단위다. `roundCents(x) = Math.round(x * 100)` 를 한 곳에만 둔다.
- 월 납입액: 공식 값을 센트로 반올림한다.
- 매달 이자: `roundCents(balance * monthlyRate)`.
- 마지막 달: 남은 원금을 전부 갚는다. 마지막 납입액은 다른 달과 몇 센트 다를 수 있다.
- 합계는 **상환표 행을 더한 값**이다. `monthlyPayment * n` 으로 계산하지 않는다.
- 합계 이름과 뜻을 모든 대출 계산기에서 같게 쓴다. `[Claude 판단]`
  - **Total repaid** = 상환표의 실제 납입 합(추가 상환 포함, 조기 상환이면 그때까지).
  - **Cost of borrowing** = 총 이자 + 수수료. 원금은 넣지 않는다. 차감 방식 수수료를 원금과 함께 두 번 세는 일이 없다.
  - 기간에 비례하는 항목(세금·보험·MI·HOA)의 합은 `payoffMonths` 까지만 더한다.
- 비율 비교는 정수로 한다. LTV 80% 초과 판정은 `loanCents * 100 > priceCents * 80` 이다. 나눗셈 결과를 비교하지 않는다.
- 센트(정수) ↔ 달러(number, `schedule` 행) 변환은 `toDollars(cents)` 한 함수에서만 한다. 화면 컴포넌트는 달러만 받는다.
- 영향: 기본 예시(대출 $280,000, 6.5%, 30년)의 총 이자가 지금 값과 1달러 안쪽으로 달라진다. 새 값은 $357,125.12 다. 깨지는 기존 테스트는 12.4 에 적었다.

### 4.2 상환 코어 (새 파일 하나)

`src/lib/calculators/amortization.ts` 에 순수 함수를 둔다. 이 코어를 쓰는 곳은 `mortgage.ts`, `auto-loan.ts`, `personal-loan.ts`, 그리고 `student-loan.ts` 의 Standard·Extended 다. 복사된 루프 네 개를 없앤다.

Student Loan 의 **Graduated 플랜은 코어 밖**이다. 납입액이 2년마다 바뀌는 별도 루프를 그대로 둔다. `roundCents` 규칙만 같이 쓴다.

```ts
type RepaymentMethod = 'levelPayment' | 'fixedPrincipal';

interface AmortizationInput {
  principalCents: number;
  annualRatePercent: number;
  termMonths: number;
  method: RepaymentMethod;        // 기본 'levelPayment'
  extraMonthlyCents: number;      // 기본 0
}

interface AmortizationOutput {
  scheduledPaymentCents: number;  // levelPayment: 고정액. fixedPrincipal: 첫 달 납입액
  schedule: AmortizationRow[];    // 기존 타입 유지(달러 number). 화면 컴포넌트는 그대로 쓴다
  totalInterestCents: number;
  totalPaidCents: number;         // 상환표 실제 납입 합
  payoffMonths: number;
}
```

- `levelPayment`: `M = P * r(1+r)^n / ((1+r)^n - 1)`, `r = 0` 이면 `P / n`.
- `fixedPrincipal`: 매달 원금 `roundCents(P / n)`, 이자 `roundCents(balance * r)`. 마지막 달에 남은 원금을 정리한다.
- 추가 상환: 매달 원금에 더한다. 잔액보다 크면 잔액까지만. 잔액이 0 이 되면 끝낸다.
- 격주 상환(Mortgage 만): "1년에 월 납입 13번"으로 본다. 매달 `scheduledPayment / 12` 를 추가 상환으로 더한다. 화면 문구: `Estimate. Assumes 26 half-payments a year, and works this way only if your servicer applies each half-payment on receipt.`
- 입력 객체를 바꾸지 않는다. 새 배열·객체를 돌려준다.

### 4.3 규칙 데이터와 `verified`

위치: `src/lib/rules/`. 타입 하나와 판정 함수 하나만 둔다.

```ts
interface RuleSource { title: string; publisher: string; url: string; quote: string; }

interface Rule<T> {
  value: T;
  effectiveFrom: string;        // 'YYYY-MM-DD'
  effectiveTo: string | null;   // 원문에 끝 날짜가 있을 때만
  reviewBy: string;             // 값마다 둔다. 이 날이 지나면 화면에서 빠진다
  verifiedOn: string | null;    // 공식 원문과 대조한 날. null 이면 미확인
  sources: readonly RuleSource[];
}

type RuleStatus = 'usable' | 'unverified' | 'notYetEffective' | 'expired' | 'stale';
function ruleStatus(rule: Rule<unknown>, today: string): RuleStatus;
```

판정 순서:
1. `verifiedOn === null` → `unverified`
2. `today < effectiveFrom` → `notYetEffective`
3. `effectiveTo !== null && today > effectiveTo` → `expired`
4. `today > reviewBy` → `stale`
5. 그 밖 → `usable`

같은 값의 연도별 묶음(예: 2026·2027 컨포밍 한도)은 배열로 두고 `usable` 인 것 하나를 고른다. 없으면 값이 없는 것으로 본다.

- `usable` 일 때만 값을 화면에 미리 채우고 출처 줄을 보여 준다. 예: `Source: VA.gov, rates effective April 7, 2023. Checked Nov 2026.`
- `usable` 이 아니면 값을 쓰지 않는다. 그 칸은 빈 사용자 입력이 되고 `Enter the rate from your Loan Estimate` 를 보여 준다. 계산기는 계속 돈다.
- 판단은 `ruleStatus` 한 곳에서만 한다. 페이지는 결과만 받는다.
- 데이터 테스트: 출처가 하나 이상이고 URL 이 `https://` 로 시작하는지, `quote` 가 비어 있지 않은지, `verifiedOn` 이 있으면 `reviewBy` 보다 앞인지, `effectiveTo` 가 있으면 `effectiveFrom` 보다 뒤인지 본다.
- `verifiedOn` 을 적을 수 있는 경우 `[Claude 판단]`: 사람이든 에이전트든 **공식 원문 페이지를 직접 열어** 값과 인용 문장을 대조한 날. URL 과 인용이 반드시 같이 있어야 한다. 한국어 섹션과 같은 규칙이다. 검색 결과 발췌만 본 것은 해당하지 않는다. 에이전트가 열 수 없는 문서(HUD PDF 등)는 "사용자 확인 필요"로 남긴다(10.2).
- 운영: `reviewBy` 가 가까운 값은 정기 점검 작업으로 알린다(13.2).

### 4.4 UI 공통

- 기본 입력은 지금 그대로 둔다. 추가 요소는 폼 맨 아래 `More options` 에 둔다.
- `More options` 는 FAQ 가 이미 쓰는 네이티브 `<details>` 패턴이다. 새 공용 컴포넌트 `src/components/calculator/AdvancedOptions.tsx` 하나를 만든다.
- 공유 URL 에 추가 옵션 값이 있으면 열린 채로 시작한다.
- 접힌 상태 요약 한 줄을 `summary` 옆에 보여 준다. 예: `More options · FHA · HOA $250`. 요약은 `aria-describedby` 로 `summary` 에 잇는다.
- 결과는 기존 `ResultCard` 를 쓴다. 값이 0 인 추가 항목 칸은 그리지 않는다. 입력 중에 칸이 생겼다 사라지며 레이아웃이 흔들리면 안 된다. 칸의 유무는 **옵션 선택**(대출 종류, 옵션에 값이 있는지)으로 정하고, 타이핑 중 잠깐 0 이 되는 것으로는 바꾸지 않는다. 칸 수가 홀수가 되면 마지막 칸이 두 열을 차지하게 한다.
- 모바일에서 Mortgage 결과가 길어진다. `Loan Details` 박스는 모바일에서 접힌 `<details>` 로 시작한다. 데스크톱에서는 펼친다.
- 경고·안내 줄: 계산을 막는 것(`No loan needed`, 미상환)은 `role="alert"`, 상태 경고(누락 비용, negative equity)는 `role="status"`. `[구현 리뷰]` 안내 컨테이너 자체를 항상 마운트된 live region 으로 두고(사본 없음), key 는 알림 종류 id 다. live 로 읽는 것은 상태 경고뿐이다. 금액이 든 정보성 안내(절약액, PMI 종료 시점, DTI 등)는 화면에만 보인다(17.2).
- 내역(가격 → 세금 → 수수료 → 대출액)은 기존 "Loan Details" 박스 자리에 둔다. Car Payment 와 Personal Loan 에는 같은 모양의 박스를 새로 둔다.
- 방식 비교는 기존 `ComparisonPanel` 을 쓴다.
- 선택 버튼 줄(15/30 Years 같은 것)은 페이지마다 인라인으로 반복된다. 새 옵션이 같은 모양을 4번 더 쓰므로 `SegmentedControl` 로 뽑는다. `role="radiogroup"` 과 `role="radio"`, `aria-checked`, 화살표 키 이동을 갖춘다. 기존 사용처는 이번에 바꾸지 않아도 된다.
- `AmortizationTable`, `PaymentChart` 는 고치지 않는다.
- 페이지 파일이 800줄을 넘지 않게 한다. 추가 옵션 폼은 계산기 폴더 안 별도 파일로 둔다. 예: `src/app/calculator/mortgage/MortgageOptions.tsx`.
- 공유 URL: 기본값과 같은 추가 옵션은 URL 에 넣지 않는다. 기존 키(`hp`, `dp`, `lt`, `ir` …)는 그대로다.

## 5. Mortgage

### 5.1 입력

기본 영역은 그대로다. 한 가지만 바꾼다: Down Payment 상한을 집값의 50% 에서 100% 미만으로 올린다.

`More options` 안:

| 입력 | 종류 | 기본값 | 범위 | 보이는 조건 |
|---|---|---|---|---|
| Loan Type | Conventional / FHA / VA | Conventional | — | 항상 |
| PMI Rate | %/yr | 빈칸 | 0~3, step 0.05 | Conventional 이고 LTV > 80% |
| FHA Upfront MIP | % | 규칙 값 또는 빈칸 | 0~5 | FHA |
| FHA Annual MIP | %/yr | 규칙 값 또는 빈칸 | 0~2 | FHA |
| VA Funding Fee | 자동(표) + 스위치 둘 | First use, 면제 아님 | — | VA |
| HOA Fees | $/mo | 0 | 0~5,000 | 항상 |
| Extra Monthly Payment | $ | 0 | 0~월 P&I 의 10배 | 항상 |
| Payment Schedule | Monthly / Biweekly | Monthly | — | 항상 |
| Gross Monthly Income | $ | 빈칸 | 0~1,000,000 | 항상(선택) |
| Other Monthly Debts | $ | 0 | 0~100,000 | 소득을 넣었을 때 |

- PMI 요율에는 공식 값이 없다. 보험사·신용점수·LTV 로 정해진다. 그래서 **미리 채우지 않는다.** 빈칸으로 시작한다. `[Claude 판단]` 도움말: `PMI depends on your credit score and down payment. Enter the rate from your Loan Estimate.` 일반 범위 숫자(예: 연 0.2%~2%)는 출처가 `usable` 인 규칙 값으로 등록된 경우에만 문구에 넣는다(10.2).
- LTV > 80% 인데 PMI 칸이 빈칸이면 PMI 를 0 으로 계산하고 `PMI not included — enter your rate` 를 결과 위에 보여 준다. FHA 빈칸과 같은 방식이다.
- FHA 연 MIP 규칙 표는 행 구조를 처음부터 다 갖춘다: 기간(15년 초과 / 15년 이하) × base loan 구간 × LTV 구간 → bps, duration. 값을 확인하지 못한 행은 빈칸으로 둔다. 15년 대출을 고른 사람에게 30년 요율을 채우지 않는다.
- VA 스위치: `First-time use` (기본 켬), `Exempt from funding fee (service-connected disability, etc.)` (기본 끔).

### 5.2 공식

```
baseLoan      = homePrice - downPayment
ltvOver80     = baseLoanCents * 100 > homePriceCents * 80     // 정수 비교

Conventional: financedFee = 0
FHA:          financedFee = roundCents(baseLoan * upfrontMipRate)
VA:           financedFee = exempt ? 0 : roundCents(baseLoan * fundingFeeRate(downPercent, firstUse))

loanAmount    = baseLoan + financedFee
P&I           = amortize(loanAmount, rate, term, extra)

monthlyTax    = roundCents(propertyTax / 12)
monthlyIns    = roundCents(homeInsurance / 12)

Conventional: monthlyMI = ltvOver80 ? roundCents(baseLoan * pmiRate / 12) : 0
FHA:          monthlyMI(year y) = roundCents(avgBalance(y) * annualMipRate / 12)
VA:           monthlyMI = 0

PITI          = P&I + monthlyTax + monthlyIns + monthlyMI
total monthly = PITI + HOA
```

- 선취 MIP 와 funding fee 는 **대출에 얹는 것**으로 고정한다. 현금으로 내는 선택지는 두지 않는다. 대부분 얹는다. 스위치를 늘리지 않는다.
- FHA `avgBalance(y)`: 선취 MIP 를 뺀 base loan 의 예정 상환표에서 그 해 12개월 잔액의 평균이다. HUD 의 정확한 월별 산식과 몇 센트~몇 달러 다를 수 있다. 화면에 `Estimate` 라고 적는다.
- FHA 연 MIP 기간: 규칙 표의 duration(11년 또는 대출 기간 전체)을 따른다. 표가 `usable` 이 아니면 대출 기간 전체로 계산하고 `MIP may end earlier for some loans` 를 보여 준다.
- VA funding fee 요율: `downPercent < 5`, `>= 5`, `>= 10` 세 구간과 first use 여부로 고른다(10.1 표).

### 5.3 PMI 종료 시점 (Conventional)

근거: CFPB "When can I remove private mortgage insurance (PMI) from my loan?"

- "원래 가치"는 구매가와 감정가 가운데 낮은 값이다. 이 계산기는 감정가를 받지 않으므로 Home Price 를 쓴다.
- **자동 종료**: 원금이 원래 가치의 78% 에 닿기로 **예정된** 날. 처음 상환표 기준이다. 추가 상환은 반영하지 않는다.
- **중간 시점 종료**: 상환 기간의 중간을 지난 다음 달. 30년이면 15년 뒤. 78% 보다 먼저 오면 이쪽을 쓴다.
- **요청 가능**: 잔액이 원래 집값의 80% 에 닿을 때. 추가 상환으로 앞당길 수 있다. 실제 잔액 기준이다.

계산:
```
autoEndMonth   = min( 예정 잔액 * 100 <= homePrice * 78 인 첫 달, termMonths / 2 + 1 )
requestMonth   = 실제 잔액(추가 상환 포함) * 100 <= homePrice * 80 인 첫 달
pmiMonths      = min(autoEndMonth, payoffMonths)
```
- 합계에는 `pmiMonths` 까지의 PMI 를 넣는다. 추가 상환으로 먼저 다 갚으면 거기서 끝난다. 요청 해지보다 보수적인 쪽이다.
- 화면: `PMI ends automatically after month 109 (year 10)`, `You can ask to cancel from month 95`.
- 조건문 한 줄: `Assumes you stay current on payments. "Original value" is the lower of the purchase price and the appraised value; this estimate uses the purchase price.`
- FHA·VA 에는 이 규칙이 적용되지 않는다(CFPB: "have different requirements"). FHA 에서는 이 줄을 보여 주지 않는다.

### 5.4 출력

`ResultCard` (0 인 칸은 숨김):

| 칸 | 내용 |
|---|---|
| Monthly Payment (강조) | total monthly. subtext `PITI + HOA` (HOA 가 0 이면 `PITI`) |
| Principal & Interest | |
| Property Tax | |
| Home Insurance | |
| PMI / FHA MIP | Conventional 은 `PMI`, FHA 는 `FHA MIP`. subtext 에 종료 시점 |
| HOA | |
| Total Interest | subtext `{term}yr term` 또는 `paid off in {y}y {m}m` |
| Cost of Borrowing | 총 이자 + 선취 MIP 또는 funding fee + MI 합(`pmiMonths` 또는 MIP 기간까지) |
| Total of Payments | Total repaid(상환표 합) + 세금·보험·HOA 의 `payoffMonths` 합 + MI 합. `[구현 리뷰]` 라벨을 `Total Paid` 에서 바꾸고 subtext `PITI[+ HOA] over the loan` |

`Loan Details` 박스: Home Price, Down Payment(%), Base Loan, Upfront MIP 또는 VA Funding Fee(있을 때), Loan Amount, LTV.

추가 상환이 있을 때 한 줄: `Extra payments save $101,283.54 in interest and 87 months.`

소득을 넣었을 때 한 줄: `Housing ratio 27.4% · Total debt ratio 34.1%`. 설명: `Many lenders look for about 28% / 36%. Limits vary by lender and loan type.` Housing ratio 의 분자는 P&I + 세금 + 보험 + PMI/MIP + **HOA** 다. Total debt ratio 는 여기에 Other Monthly Debts 를 더한다. 이 구성을 툴팁에 적는다. 28/36 은 관행이다. 규정이 아니다. CFPB 는 DTI 정의만 주고 "Different loan products and lenders will have different DTI limits" 라고 말한다. 초과해도 빨간 경고는 내지 않는다. 숫자만 보여 준다.

### 5.5 경계값

| 상황 | 동작 |
|---|---|
| LTV 정확히 80% | PMI 0. 정수 비교로 80% 초과일 때만 붙는다 |
| LTV > 80% 인데 PMI 칸이 빈칸 | PMI 0 으로 계산하고 `PMI not included — enter your rate` |
| 계약금 0, Conventional | 계산은 한다. `Most conventional loans need at least 3% down` 안내는 넣지 않는다(미확인 값) |
| FHA 인데 MIP 칸이 빈칸 | 그 항목을 0 으로 계산하고 `FHA MIP not included — enter your rates` 를 결과 위에 보여 준다 |
| VA, 계약금 4.99% / 5% / 10% | 2.15% / 1.5% / 1.25% (first use) |
| VA 면제 | fee 0, loanAmount = baseLoan |
| 금리 0% | `P / n` |
| 추가 상환이 잔액보다 큼 | 1개월에 끝난다 |
| 대출액 0 (계약금 = 집값) | 납입액 0. 차트·상환표를 숨긴다 |
| base loan 이 컨포밍 기준 한도 초과 | 4단계. **Conventional 일 때만.** 비교 대상은 `baseLoan` 이다(얹은 수수료 제외). `Above the {year} baseline conforming limit ({limit}). Limits are higher in some counties.` 한 줄. 그날 `usable` 인 연도의 규칙이 있을 때만. 2026년 12월에는 2027 값이 `notYetEffective` 라서 2026 값이 확인돼 있지 않으면 안내가 안 나온다 |

## 6. Car Payment

### 6.1 입력

기본 영역은 그대로다. `More options` 안:

| 입력 | 종류 | 기본값 | 범위 |
|---|---|---|---|
| Sales Tax Rate | % | 빈칸(0 으로 계산) | 0~15, step 0.05 |
| Trade-in lowers taxable price | 체크 | 켬 | — |
| Amount Owed on Trade-In | $ | 0 | 0~500,000 |
| Manufacturer Rebate | $ | 0 | 0~차량 가격 |
| Tax is charged before rebate | 체크 | 켬 | — |
| Taxable Fees (doc fee 등) | $ | 0 | 0~10,000 |
| Non-Taxable Fees (title, registration 등) | $ | 0 | 0~10,000 |

- **주 선택 UI 는 넣지 않는다.** 세율을 미리 채우지 않는다. `[Claude 판단]` 이유는 6.3.
- Sales Tax Rate 도움말: `Enter the vehicle tax rate for your state and county. Some states charge a separate vehicle tax instead of general sales tax. Check your dealer quote or state DMV.`
- 세율이 빈칸이라서 추가 옵션을 열지 않은 사람의 결과는 지금과 같다.
- 수수료는 두 칸이다. 어떤 수수료에 세금이 붙는지가 주마다 다르다. 도움말: `Whether a fee is taxed depends on your state. If unsure, follow the tax line on your dealer quote.`
- Rebate 라벨은 `Manufacturer Rebate` 다. 딜러 할인은 여기 넣지 않는다. 도움말: `For a dealer discount, lower the Vehicle Price instead.` 딜러 할인은 어디서나 과세 가격을 낮추고, 제조사 리베이트는 주에 따라 과세 여부가 갈린다.
- 수수료·세금은 전부 대출에 포함한다. "현금으로 냄" 스위치는 두지 않는다. Down Payment 를 늘리면 같은 결과다.

### 6.2 공식

```
taxableAmount  = max(0, price + taxableFees
                        - (tradeInReducesTax ? tradeInValue : 0)
                        - (taxBeforeRebate ? 0 : rebate))
salesTax       = roundCents(taxableAmount * taxRate)
fees           = taxableFees + nonTaxableFees
outTheDoor     = price + salesTax + fees - rebate
netTradeIn     = tradeInValue - amountOwed          // 음수면 negative equity
amountFinanced = outTheDoor - downPayment - netTradeIn
payment        = amortize(amountFinanced, apr, term)
```

설계 중 계산한 예: 가격 $35,000, 세율 7%, 트레이드인 $8,000, 남은 대출 $10,000, 리베이트 $1,000(과세 전 차감 안 함), 과세 수수료 $200, 비과세 수수료 $400, 계약금 $3,000, 6.5%, 60개월.

| 트레이드인 공제 | 과세 금액 | 세금 | Out-the-door | Amount Financed | 월 납입액 | 총 이자 |
|---|---|---|---|---|---|---|
| 켬 | $27,200.00 | $1,904.00 | $36,504.00 | $35,504.00 | $694.68 | $6,176.57 |
| 끔 | $35,200.00 | $2,464.00 | $37,064.00 | $36,064.00 | $705.63 | $6,274.07 |

### 6.3 주별 차이를 왜 데이터로 다루지 않나

- 기존 `US_STATE_RATES`(Sales Tax 페이지 안)는 출처·기준일이 없는 **일반 판매세 평균**이다.
- 차량에는 일반 판매세 대신 별도 세금을 매기는 주가 있다. 예: North Carolina 의 highway use tax, Virginia 의 motor vehicle sales and use tax, Georgia 의 TAVT. 이 예시들의 세율은 이번에 확인하지 않았고 화면에도 쓰지 않는다.
- 트레이드인 공제 여부, 리베이트 과세 여부, 수수료 과세 여부도 주마다 다르다.
- 그래서 일반 판매세 평균으로 칸을 채우면 틀린 값을 권하는 것이 된다. **세율·공제·과세 여부를 전부 사용자가 넣는다.** 주별 규칙 데이터 파일과 타입은 이번에 만들지 않는다.
- Sales Tax 계산기의 세율 데이터에 출처·기준일을 붙이는 일은 **별도 후속 과제**다(13.3). 이번에는 그 페이지를 고치지 않는다.

### 6.4 출력

`ResultCard`: Monthly Payment(강조), Out-the-Door Price, Amount Financed, Sales Tax, Total Interest, Total Repaid. 세율이 빈칸이면 Sales Tax 칸을 숨긴다.

새 `Price Breakdown` 박스(Mortgage 의 Loan Details 와 같은 모양):
```
Vehicle price            $35,000.00
Sales tax (7%)          + $1,904.00
Taxable fees              + $200.00
Non-taxable fees          + $400.00
Manufacturer rebate     − $1,000.00
Out-the-door price       $36,504.00
Down payment            − $3,000.00
Trade-in value          − $8,000.00
Owed on trade-in       + $10,000.00
Amount financed          $35,504.00
```

negative equity 일 때 한 줄: `You owe more on your trade-in than it is worth. The difference is added to the new loan (see Price Breakdown).` `[구현 리뷰]` 금액을 넣지 않은 고정 문구다. 이 줄은 live 경고라서, 금액이 들어 있으면 입력할 때마다 다시 읽힌다(key 가 고정이어도 aria-live 의 글자 변경은 읽힌다). 금액은 `Price Breakdown` 의 Trade-in value·Owed on trade-in 줄에서 본다.

합계(4.1 정의):
- **Total Repaid** = 상환표 납입 합.
- **Cost of Borrowing** = 총 이자. 이 계산기에는 대출 수수료가 없다.
- ~~기존 `Total Cost` 칸은 없앤다.~~ `[구현 리뷰]` **Total Cost** 칸을 다시 둔다. 정의는 out-the-door 가격 + 이자 = 계약금 + 트레이드인 순가치 + 대출 납입 합이다. 잔존 대출이 있어도 이중 계산이 없다. 기본값에서 $39,382.13(옛 화면 $39,382 와 이어짐). 이 정의를 본문에 한 줄 적고, `Price Breakdown` 아래에도 `Total cost (out-the-door price + interest)` 를 둔다.

### 6.5 경계값

| 상황 | 동작 |
|---|---|
| amountFinanced <= 0 | `No loan needed` 를 보여 주고 납입액 0. 차트·상환표를 숨긴다. 지금은 음수 납입액이 나온다 |
| 트레이드인 > 가격 + 과세 수수료, 공제 켬 | taxableAmount 0. 음수 세금 없음 |
| 남은 대출 > 트레이드인 값 | negative equity 안내 |
| 세율 빈칸 또는 0 | 세금 0. Sales Tax 칸 숨김 |
| 과세 수수료만 있고 세율 빈칸 | 수수료는 더하고 세금은 0 |
| 리베이트 > 가격 | 입력 상한으로 막는다 |

## 7. Personal Loan

### 7.1 입력

기본 영역:
- 라벨 `Interest Rate (APR)` 을 `Interest Rate` 로 바꾼다. 수수료가 들어오면 둘이 다른 숫자가 된다. 이 변경은 **APR 결과 카드가 생기는 3단계 배포와 같이** 한다. 먼저 바꾸지 않는다. 배포 뒤 GSC 에서 "apr" 가 든 검색어의 순위를 본다(13.2). `[Claude 판단]`
- Loan Term 선택지를 12/24/36/48/60 에서 **12/24/36/48/60/72/84** 로 넓힌다. 금액 상한은 $100,000 그대로다. 같은 URL 에서 범용 loan 계산기 쓰임을 받는다. 별도 `/calculator/loan` 은 만들지 않는다. `[Claude 판단]` 모바일에서 버튼 7개는 두 줄이 된다. 기존 `flex-wrap` 이 받는다.

`More options` 안:

| 입력 | 종류 | 기본값 | 범위 |
|---|---|---|---|
| Origination Fee | 숫자 + 단위(% / $) | 0 % | 0~15% 또는 0~대출액의 15% |
| Fee is | Deducted from loan / Added to loan | Deducted | — |
| Repayment Method | Level payment / Fixed principal | Level payment | — |
| Extra Monthly Payment | $ | 0 | 0~대출액 |


### 7.2 공식

```
fee = unit == '%' ? roundCents(loanAmount * feeRate) : feeAmount

Deducted:  principal = loanAmount,        cashReceived = loanAmount - fee
Added:     principal = loanAmount + fee,  cashReceived = loanAmount

schedule = amortize(principal, rate, term, method, extra)
```

**APR** — 근거: Regulation Z Appendix J (12 CFR Part 1026). "The annual percentage rate shall be the nominal annual percentage rate determined by multiplying the unit-period rate by the number of unit-periods in a year."

```
amountFinanced = cashReceived                     // 수수료는 prepaid finance charge 로 본다
i 를 구한다:   amountFinanced = Σ_{k=1..n} payment_k / (1 + i)^k
APR = 12 * i * 100
```

- 풀이: 이분법. `i` 는 **월 이율**이고 구간은 `[0, 1]` 이다(연 0%~1,200%). 100회 반복이면 충분하다. 소수 둘째 자리로 표시한다(Appendix J (b)(9): "when rounded to 2 decimals, is correct").
- `payment_k` 는 **예정** 납입액이다. 추가 상환은 APR 에 넣지 않는다. 공시 APR 과 같은 기준이다.
- 원금균등에서는 `payment_k` 가 매달 다르다. 같은 식으로 풀린다.
- 수수료 0 이면 APR = 금리다. 이때 APR 칸을 숨긴다.
- 참고: Reg Z § 1026.22(a)(2) 의 허용 오차는 1/8 %p 다. 우리는 그보다 정밀하게 낸다.
- 화면 문구: `Estimated APR. Assumes monthly payments and that the origination fee is the only finance charge besides interest.`

설계 중 계산한 예: $15,000, 36개월, 8.5%.

| 조건 | 월 납입액 | 총 이자 | 실수령액 | APR |
|---|---|---|---|---|
| 수수료 없음 | $473.51 | $2,046.50 | $15,000.00 | 8.50% |
| 5% 차감 | $473.51 | $2,046.50 | $14,250.00 | 12.03% |
| 5% 가산 | $497.19 | $2,148.79 | $15,000.00 | 11.86% |
| 원금균등, 수수료 없음 | 첫 달 $522.92 → 마지막 달 $419.50 | $1,965.60 | $15,000.00 | 8.50% |
| 12개월, 15% 차감 | $1,308.30 | — | $12,750.00 | 40.28% |
| 12개월, 15% 가산 | $1,504.54 | — | $15,000.00 | 35.68% |

### 7.3 출력

`ResultCard`: Monthly Payment(강조. 원금균등이면 `First Payment`, subtext `falls to $419.50`), APR(수수료 있을 때), Cash You Receive(차감일 때), Origination Fee, Total Interest, Cost of Borrowing(이자 + 수수료), Total Repaid(상환표 납입 합).

차감 방식에서 수수료는 이미 원금 안에 있다. 그래서 `Total Repaid` 에 수수료를 다시 더하지 않는다. 예: $15,000, 5% 차감 → Total Repaid $17,046.50, Cost of Borrowing $2,796.50, 받은 돈 $14,250.00. `Total Repaid − Cash You Receive = Cost of Borrowing` 이 두 방식 모두에서 성립한다.

원금균등을 고르면 `ComparisonPanel` 을 결과 아래에 보여 준다. 열: `Level payment`, `Fixed principal`. 행: First payment, Last payment, Total interest. 이자가 적은 쪽을 강조한다.

`AmortizationTable` 은 그대로다. 모바일에서는 Payment 열이 숨겨진다. 원금균등에서는 납입액이 매달 바뀌므로 이 열이 필요하다. `AmortizationTable` 을 고치지 않고, 첫 달·마지막 달 납입액을 결과 카드에서 보여 주는 것으로 대신한다.

### 7.4 경계값

| 상황 | 동작 |
|---|---|
| 수수료 >= 대출액(차감) | 입력 상한 15% 로 막는다 |
| 단위를 % ↔ $ 로 바꿈 | 값을 환산하지 않고 0 으로 되돌린다. 5 가 $5 로 읽히는 실수를 막는다 |
| 금리 0%, 수수료 있음 | APR > 0. 이분법이 그대로 푼다 |
| 금리 0%, 수수료 0 | APR 0. 칸 숨김 |
| 12개월, 수수료 15% | APR 40.28%(차감), 35.68%(가산). 월 이율 구간 `[0, 1]` 안이다. 테스트 케이스로 둔다 |
| 84개월 | 상환표 84행. 계산은 같다 |
| 원금균등, 원금이 n 으로 안 나누어짐 | 마지막 달에 남은 센트를 정리한다 |

## 8. Compound Interest

### 8.1 입력

기본 영역은 그대로다. Compounding 선택지에 `Semiannually (2)` 를 더한다.

**같이 고칠 버그**: 지금 `compound-interest.ts` 의 루프는 `n` 이 12, 365, 4, 1 일 때만 이자를 붙인다. `n = 2` 분기가 없어서 반기를 그대로 더하면 이자가 0 이 된다. 분기별 `if` 를 "`12 / n` 개월마다 `1 + r/n` 을 곱한다"는 한 식으로 바꾼다(n = 1, 2, 4, 12). 일 복리만 따로 둔다. 확인 값: $10,000, 월 $500, 7%, 20년, 반기 복리, 월초 적립 → $302,121.21.

`More options` 안:

| 입력 | 종류 | 기본값 |
|---|---|---|
| Rate Type | Interest rate (APR) / APY | Interest rate |
| Contributions Made | Start of month / End of month | Start of month (지금 동작) |
| Inflation Rate | %/yr, 0~15 | 빈칸 |

### 8.2 공식

```
n = 복리 횟수(1, 2, 4, 12, 365)

nominal → APY:  apy = (1 + r/n)^n - 1
APY → nominal:  r   = n * ((1 + apy)^(1/n) - 1)
```

- Rate Type 이 APY 면 근사를 쓰지 않는다. 복리 주기마다 곱하는 계수를 APY 에서 바로 구한다: `periodFactor = (1 + apy)^(1/n)`. 일 복리는 한 달 계수 `(1 + apy)^(1/12)` 를 쓴다. 30.44일 근사를 거치지 않으므로 1년 뒤 잔액이 정확히 `원금 * (1 + apy)` 가 된다. 참고 값: APY 4.5%, 일 복리 → nominal 4.4020%.
- APY 는 항상 결과에 보여 준다. 예: 5%, 월 복리 → 5.12%. 일 복리 → 5.13%.
- 근거: Regulation DD Appendix A, "APY = 100 [(1 + Interest/Principal)^(365/Days in term) − 1]". 1년 기준이면 위 식과 같다.
- 적립 시점: 월초는 "넣고 이자", 월말은 "이자 뒤에 넣음". 설계 중 계산한 예($10,000, 월 $500, 7%, 20년, 월 복리): 월초 $302,370.09, 월말 $300,850.72.
- nominal 입력의 일 복리 근사(한 달 30.44일)는 그대로 둔다. `(1 + r/365)^(365/12)` 로 바꾸면 더 정확하지만 차이가 작고 기존 숫자가 바뀐다. 구현자가 정한다.
- 인플레이션 조정: `realBalance = finalBalance / (1 + inflation)^years`. 결과 칸 `In Today's Dollars`. 값을 넣었을 때만 보인다.
- 이 계산기는 센트 반올림을 중간에 하지 않는다. 표시할 때만 한다. 지금과 같다.

### 8.3 경계값

APY 0% → nominal 0%. 연 1회 복리에서는 APY = nominal. 인플레이션 0 또는 빈칸 → 칸 숨김. 월 적립 0 → 적립 시점이 결과에 영향 없음.

## 9. Student Loan, Debt Payoff, 나머지

### 9.1 Student Loan

- **추가**: `Extra Monthly Payment` 한 칸. 다른 계산기와 같게 `More options` 안에 둔다. 결과에 `Paid off in {y}y {m}m`, 아낀 이자. Standard·Extended 는 코어의 추가 상환을 쓴다. Graduated 는 자체 루프에서 매달 원금에 더한다.
- **제도 전환**: 2026-07-01 이후 신규 대출자는 Tiered Standard 또는 RAP 를 쓴다(10.1). Tiered Standard·RAP·IDR 은 이번 범위에서 뺀다. `[Claude 판단]` 화면에 날짜가 든 안내문을 새로 넣지는 않는다. 이 사실은 교육부 원문을 직접 열어 대조하지 못했다(10.2). 대조한 뒤 FAQ 한 항목으로 넣는 것은 후속 과제다.
- **정정(이번 범위의 핵심)**: meta description 과 `WebApplicationJsonLd` description 이 "income-driven repayment plans", "payoff date" 를 말한다. 둘 다 계산기에 없다. "standard, extended, and graduated" 로 고친다. title 은 그대로다.
- 기존 Graduated 계산(`0.6` 시작, 2년마다 `+0.2`)은 근사다. 공식 산식이 아니다. 이번에 고치지 않는다. 화면에 `Estimate` 표시가 있는지 구현자가 확인한다.

### 9.2 Debt Payoff

- **추가**: 경고 하나. 어떤 부채의 `minPayment <= balance * rate / 12` 이고 extra 가 그 부채에 닿지 않으면 잔액이 줄지 않는다. 360개월 상한에 닿으면 `These payments never pay off {name}. Raise the payment.` 를 보여 준다. `[구현 리뷰]` 이유를 둘로 나눴다(17.3).
- 그 밖에는 바꾸지 않는다. avalanche/snowball 과 extra 가 이미 있다.

### 9.3 Sales Tax

- 변경 없음. 세율 데이터의 출처·기준일 보강은 후속 과제다(13.3).

### 9.4 ROI, Inflation

- 변경 없음.

## 10. 규칙 데이터 — 확인한 값과 못 한 값

조사일: 2026-11-27. 4.3 의 규칙대로, 공식 원문 페이지를 직접 열어 인용과 대조한 값은 `verifiedOn: '2026-11-27'` 로 적을 수 있다. `[Claude 판단]` 아래 표의 "대조" 열이 `원문` 인 값이 그렇다. VA 표, PMI 규정, 2027 컨포밍 한도는 설계 리뷰에서도 공식 본문으로 다시 확인됐다. `발췌` 는 검색 결과 발췌만 본 것이라 `verifiedOn` 을 적지 않는다.

### 10.1 공식 출처에서 확인한 값

| 값 | 내용 | 출처 (대조) | 기준일 | 끝 | `reviewBy` 제안 |
|---|---|---|---|---|---|
| VA funding fee (purchase/construction) | 계약금 5% 미만: first use 2.15%, 이후 3.3%. 5% 이상: 1.5% / 1.5%. 10% 이상: 1.25% / 1.25% | VA.gov, Funding fee and closing costs — https://www.va.gov/housing-assistance/home-loans/funding-fee-and-closing-costs/ (원문) | 2023-04-07 ("effective April 7, 2023") | 페이지에 없음 → `null` | 2027-06-30 |
| VA funding fee 면제 | "You won't have to pay a VA funding fee if … You're receiving VA compensation for a service-connected disability" 등 5가지 | 같은 페이지 | 같음 | `null` | 같음 |
| PMI 요청 해지 | 원금이 원래 가치의 80% 에 닿는 날 서면 요청. 납입 이력 양호 등 조건 | CFPB — https://www.consumerfinance.gov/ask-cfpb/when-can-i-remove-private-mortgage-insurance-pmi-from-my-loan-en-202/ (원문) | 1999-07-29 이후 체결 대출 | `null` | 2027-11-30 |
| PMI 자동 종료 | "scheduled to reach 78 percent of the original value of your home", 연체 없을 때 | 같은 페이지 | 같음 | `null` | 같음 |
| PMI 중간 시점 종료 | 상환 기간 중간을 지난 다음 달. 30년이면 15년 뒤 | 같은 페이지 | 같음 | `null` | 같음 |
| FHA·VA 에는 위 PMI 규칙 미적용 | "have different requirements" | 같은 페이지 | — | — | — |
| 2027 컨포밍 기준 한도(1-unit) | $855,400. "In most of the United States, the 2027 CLL for one-unit properties will be $855,400." | FHFA 보도자료 2026-11-24 — https://www.fhfa.gov/news/news-release/fhfa-announces-conforming-loan-limit-for-2027 (원문) | 2027-01-01 | 2027-12-31 | 2027-11-20 |
| 2027 고비용 지역 상한(1-unit) | $1,283,100 ("150 percent of $855,400") | 같음 | 같음 | 같음 | 같음 |
| APR 산식 | "multiplying the unit-period rate by the number of unit-periods in a year", 소수 둘째 자리 | Reg Z Appendix J — https://www.consumerfinance.gov/rules-policy/regulations/1026/j/ (원문, 문장만) | — | — | — |
| APR 허용 오차 | "not more than 1/8 of 1 percentage point above or below" | Reg Z § 1026.22(a)(2) — https://www.consumerfinance.gov/rules-policy/regulations/1026/22/ (원문) | — | — | — |
| APY 산식 | "APY = 100 [(1 + Interest/Principal)^(365/Days in term) − 1]" | Reg DD Appendix A — https://www.consumerfinance.gov/rules-policy/regulations/1030/a/ (원문) | — | — | — |
| DTI 정의 | "all your monthly debt payments divided by your gross monthly income". 한도 숫자는 없음 | CFPB — https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-en-1791/ (원문) | — | — | — |
| 학자금 제도 변경 | 2026-07-01 신규 대출자는 Tiered Standard 또는 RAP. 기존 소득연동 플랜은 2028-07-01 종료 | 교육부 Fact Sheet — https://www.ed.gov/about/news/press-release/fact-sheet-trump-administration-simplifying-student-loan-repayment (발췌) | 2026-07-01 | — | — |

주의:
- Appendix J 의 일반 방정식은 페이지에서 이미지로 나온다. 본문 문장만 읽었다. 7.2 의 식은 표준 현가식이다. 구현자가 이미지와 맞는지 눈으로 확인한다.

### 10.2 확인하지 못한 값 (화면에 미리 채우지 않는다)

"사용자 확인 필요"는 에이전트가 문서를 열 수 없어서 사람이 브라우저로 봐야 하는 값이다.

| 값 | 내가 아는 내용(미확인) | 왜 못 했나 | 처리 |
|---|---|---|---|
| FHA 선취 MIP | base loan 의 1.75% | Mortgagee Letter 2023-05 PDF 와 HUD MIP 페이지가 403 이었다. 검색 발췌에서 "175 Basis Points (bps) (1.75%) of the Base Loan Amount" 만 봤다 | **사용자 확인 필요.** `verifiedOn: null`. 사람이 PDF 를 열어 본 뒤 채운다 |
| FHA 연 MIP 표 | 15년 초과·$726,200 이하: LTV 90% 이하 50bps(11년), 90~95% 50bps(전체 기간), 95% 초과 55bps(전체 기간). $726,200 초과: 70/70/75bps. 15년 이하는 15~65bps | 같음. 발췌에는 55bps 한 줄과 "effective for mortgages endorsed … on or after March 20, 2023" 만 있었다. HUD 는 이 ML 이 Handbook 4000.1 로 대체됐다고 적는다 | **사용자 확인 필요.** 현행 근거는 Handbook 4000.1 Appendix 1.0 일 가능성이 크다. 그 문서에서 확인한다. 15년 이하 행도 같이 확인한다. 확인 못 한 행은 빈칸 |
| FHA 최소 계약금 3.5% | 기존 FAQ 에 이미 있다 | 조사하지 않음 | 계산에 쓰지 않는다 |
| 2027 FHA 대출 한도 | floor 는 컨포밍의 65% 로 정해진다. 2026 floor 는 $541,287 | 2027 Mortgagee Letter 를 찾지 못했다 | 이번에 쓰지 않는다 |
| PMI 요율 범위 | 연 0.2%~2% (Fannie Mae 소비자 안내), 월 $30~$150 / $100k (Freddie Mac) | 검색 발췌로만 봤다. Freddie Mac 글 둘이 서로 다르다($30~$70, $30~$150) | PMI 칸은 빈칸으로 시작한다. 범위 숫자는 원문을 대조해 규칙 값으로 등록한 뒤에만 도움말에 넣는다 |
| USDA 수수료 | 선취 1%, 연 0.35% (2026년 1월 USDA 개요 자료) | FY2027 고시를 찾지 못했다 | 범위 제외 |
| 주별 트레이드인 세액 공제, 리베이트·수수료 과세 | 주마다 다르다 | 50개 주 세무 당국을 하나씩 확인하지 않았다 | 사용자 체크박스·입력 |
| 주별 차량 세율(NC·VA·GA 의 차량 전용 세금 포함) | 일반 판매세율과 다른 주가 있다 | 같음 | 사용자 입력. 세율 숫자는 화면에 쓰지 않는다 |
| 기존 50개 주 일반 판매세율의 출처·기준일 | 민간 집계의 "average combined" 값으로 보인다 | 코드에 출처가 없다 | Car Payment 에서 쓰지 않는다. 보강은 후속 과제 |
| 학자금 제도 변경(2026-07-01, 2028-07-01) | 10.1 의 내용 | 교육부 페이지를 직접 열지 않고 검색 발췌만 봤다 | 화면 문구에 날짜를 쓰지 않는다. 대조 뒤 FAQ 로 |
| 2026 컨포밍 한도 $832,750 | HUD 2026 한도 발표의 인용문 | FHFA 원문을 열지 않았다 | 2026년 안에 배포하면 필요하다. 대조 전에는 안내가 안 나온다 |
| VA funding fee 종료일 | 법에 기한이 있다 | VA.gov 페이지에 끝 날짜가 없다 | `effectiveTo: null`, `reviewBy` 로 관리 |
| Tiered Standard 상환 기간 표 | 잔액 구간별 10~25년 | 확인하지 않음 | 범위 제외 |
| 연방 학자금 Extended 플랜 자격 | 잔액 $30,000 초과 | 확인하지 않음 | 쓰지 않는다 |

## 11. SEO·콘텐츠

### 11.1 노리는 검색어

| 페이지 | 검색어 | 지금 | 이 설계가 채우는 것 |
|---|---|---|---|
| mortgage | mortgage calculator with pmi and taxes / with taxes and insurance / with hoa / fha mortgage calculator / va loan calculator / mortgage calculator extra payments / when does pmi go away | 색인 안 됨 | 검색어가 말하는 기능이 실제로 생긴다 |
| auto-loan | car payment calculator with trade in and taxes / with sales tax / out the door price calculator / negative equity car loan calculator | "car payment calculator" 40위, "with trade in" 51~75위 | 세금·잔존 대출·out-the-door |
| personal-loan | loan calculator / personal loan calculator with origination fee / apr calculator loan / loan calculator extra payments | "loan calculator" 8위, "personal loan …" 55~68위 | 수수료·APR·상환 방식·추가 상환 |
| compound-interest | apy calculator / apy vs apr / compound interest calculator monthly contributions | — | APY 표시와 변환 |

### 11.2 title, H1, description

| 페이지 | title·H1 | description·JSON-LD description |
|---|---|---|
| mortgage | 그대로. 이미 "Taxes, Insurance, PMI" 다. 기능이 약속을 따라잡는다 | 바꾼다. PMI, HOA, FHA/VA, extra payments 를 넣는다. 색인 전이라 순위 위험이 없다 |
| auto-loan | **이번에 안 바꾼다.** 기능 배포 4주 뒤 GSC 를 보고 `Car Payment Calculator with Trade-In & Sales Tax` 를 검토한다. `seo/phase1` 변경과 겹치면 무엇이 효과였는지 알 수 없다. `[Claude 판단]` | 바꾼다. sales tax, fees, out-the-door 를 넣는다 |
| personal-loan | **안 바꾼다.** 8위 페이지다. 입력 라벨 변경(7.1)만 모니터링한다 | 안 바꾼다. 이미 "APR" 이 있다 |
| compound-interest | 안 바꾼다 | 안 바꾼다 |
| student-loan | 안 바꾼다 | 정정한다(9.1). 사실과 다른 문구를 지우는 것이다 |

### 11.3 본문·FAQ 보강 위치

기존 "How Does … Work?" 섹션 아래에 H2/H3 를 더한다. 기존 문단과 기존 FAQ 질문 문구는 그대로 둔다. FAQ 는 뒤에 더한다. `FAQJsonLd` 는 `FAQ_ITEMS` 에서 나오므로 같이 늘어난다. FAQPage 구조화 데이터로 검색 결과에 FAQ 리치 결과가 뜨기를 기대하지 않는다. FAQ 를 늘리는 목적은 본문이 색인되어 긴 검색어에 걸리는 것이다.

**FHA·VA 관련 H3 와 FAQ 는 4단계(FHA/VA 기능)와 같이 넣는다.** 기능보다 먼저 넣지 않는다.

| 페이지 | 더할 H2/H3 | 더할 FAQ |
|---|---|---|
| mortgage | H2 `What Is Included in a Monthly Mortgage Payment (PITI)?` · H3 `PMI: When You Pay It and When It Ends` · H3 `Extra and Biweekly Payments` · (4단계) H3 `FHA and VA Loans` | `When does PMI go away?` · `Do HOA fees count in my mortgage payment?` · (4단계) `How is FHA mortgage insurance different from PMI?` · `What is the VA funding fee?` |
| auto-loan | H2 `Sales Tax, Fees, and Your Out-the-Door Price` · H3 `How a Trade-In Changes Sales Tax` · H3 `Trading In a Car You Still Owe Money On` | `Is sales tax included in a car loan?` · `What is negative equity on a trade-in?` · `What is an out-the-door price?` |
| personal-loan | H2 `Origination Fees and APR` · H2 `Level Payment vs Fixed Principal Loans` · H3 `Can I Use This for Other Loans?` | `How does an origination fee change my APR?` · `What is a fixed principal payment loan?` · `How much do extra payments save?` |
| compound-interest | H3 `APY vs Interest Rate` | `What is the difference between APY and APR?` |
| student-loan | — | 없음. 제도 전환 FAQ 는 원문 대조 뒤 후속 과제 |

- 기존 FAQ 에서 고칠 문장: mortgage 의 "Conventional loans often require at least 5%, while FHA loans may accept as low as 3.5%" 는 미확인 값이다. `[구현 리뷰]` 공식 출처로 확인하지 못해 숫자를 빼고 일반 문장으로 바꿨다("The minimum down payment depends on the loan type, the lender, and your credit…").
- auto-loan FAQ 의 "trade-in value reduces your taxable purchase price in most US states" 는 새 체크박스와 맞는다. 그대로 둔다.
- 규칙 값을 본문에 적을 때는 데이터에서 읽는다. 본문에 숫자를 따로 쓰지 않는다. 값이 `usable` 이 아니면 그 문장을 그리지 않는다.
- 본문에 `Rates checked {month year}` 와 출처 링크를 둔다. 금융 페이지의 신뢰 신호다.

## 12. 테스트

### 12.1 단위 테스트 (Vitest, 먼저 쓴다)

`amortization.test.ts`:
- $280,000, 6.5%, 360개월 → 납입액 $1,769.79, 총 이자 $357,125.12, 마지막 잔액 0.
- $315,000, 6.5%, 360개월 → $1,991.01, 총 이자 $401,768.34.
- 추가 $200 → 273개월에 끝, 총 이자 $255,841.58.
- 격주($147.48 추가) → 290개월.
- 0% → `P / n`, 이자 0.
- 원금균등 $15,000, 8.5%, 36개월 → 원금 $416.67, 첫 달 $522.92, 마지막 달 $419.50, 총 이자 $1,965.60.
- 상환표 원금 합 = 원금(센트까지 같음).
- 입력 객체가 바뀌지 않는다.

`mortgage.test.ts`:
- LTV 80.00% → PMI 0. LTV 80.01% → PMI > 0.
- $350,000, 계약금 10%, PMI 0.5% → 월 $131.25, 자동 종료 109개월, 요청 가능 95개월.
- PMI 칸 빈칸 → PMI 0, `pmiNotIncluded` 표시.
- 추가 상환으로 109개월 전에 다 갚으면 PMI 합은 `payoffMonths` 까지.
- 세금·보험·HOA 기간 합은 `payoffMonths` 기준.
- 15년 대출에서 중간 시점(91개월)과 78% 가운데 빠른 쪽.
- FHA, $350,000, 계약금 3.5%, 선취 1.75% → base $337,750.00, 선취 $5,910.63, 대출 $343,660.63, P&I $2,172.17.
- FHA 연 MIP 0.55% → 첫 해 월 $153.87 (평균 잔액 $335,725.39 기준).
- VA, $350,000, 계약금 0, first use → fee $7,525.00, P&I $2,259.80. 이후 사용 → $11,550.00. 계약금 5% → $4,987.50. 10% → $3,937.50. 면제 → 0.
- HOA 는 PITI 에 안 들어가고 total monthly 에 들어간다.

`auto-loan.test.ts`: 6.2 의 두 예(세금 $1,904.00 / $2,464.00, 납입액 $694.68 / $705.63). 과세 수수료만 세금에 들어가는지. amountFinanced <= 0. 트레이드인 > 가격. 세율 빈칸. 추가 옵션이 전부 기본값이면 $30,000, 5.5%, 60개월 → $573.03 (지금 기본 결과와 같음).

`personal-loan.test.ts`: 7.2 의 여섯 예. APR 은 소수 둘째 자리까지. 12개월·15% → 40.28%(차감), 35.68%(가산). 수수료 0 → APR = 금리. 금리 0 + 수수료 → APR > 0. 두 방식 모두 `Total Repaid − Cash You Receive = Cost of Borrowing`. 84개월.

`compound-interest.test.ts`: APY 5.1162%(월), 5.1267%(일). APY 4.5% → nominal 4.4020%(일). 월초 $302,370.09, 월말 $300,850.72. APY → nominal → APY 왕복. APY 입력 + 일 복리에서 1년 뒤 잔액 = `원금 * (1 + apy)`. 반기 복리 $302,121.21(이자가 0 이 아닌지).

`rules.test.ts`: 4.3 의 데이터 점검. `ruleStatus` 다섯 가지 상태. `effectiveFrom` 전날과 당일, `effectiveTo` 당일과 다음 날, `reviewBy` 당일과 다음 날. 컨포밍 한도 안내가 Conventional 에서만, `baseLoan` 기준으로 나오는지.

위 숫자는 설계 중 4.1 규칙대로 스크립트로 계산했다. 초판의 값은 설계 리뷰에서 다시 계산해 전부 일치했다. 개정에서 더한 값(6.2 의 새 예, 12개월 APR, 반기 복리)은 리뷰 전이다. 구현자가 다시 계산해서 맞춘다. 다르면 반올림 순서를 먼저 본다.

### 12.2 공개 계산기 대조 (사람이 한 번)

| 대상 | 대조할 곳 | 허용 차이 |
|---|---|---|
| P&I, PMI 포함 월 납입액 | Fannie Mae 소비자 사이트 mortgage calculator | $1 이내 |
| VA funding fee | VA.gov 표에 손으로 대입 | 0 |
| APR | Reg Z Appendix J 의 예제 하나((b)(9) 가 12.83% 예를 든다) | 소수 둘째 자리 일치 |
| FHA MIP | HUD 표 확인 뒤 손 계산 | 월 $2 이내(평균 잔액 근사) |

대조 결과(날짜, 입력, 두 값)를 PR 설명에 적는다.

### 12.3 화면 확인

- 모바일 375px 에서 `More options` 가 접힌 상태의 폼 높이가 지금과 같은지.
- 추가 옵션이 기본값일 때 결과 카드가 지금과 같은 칸 수인지.
- 공유 URL 로 열었을 때 옵션이 복원되고 영역이 열리는지.
- 예전 공유 URL(기존 키만 있음)이 그대로 열리는지.
- 키보드만으로 `SegmentedControl`(화살표 키)과 `More options` 를 쓸 수 있는지. 스크린리더가 경고 줄을 읽는지.
- 값을 지웠다 다시 칠 때 결과 카드 칸이 흔들리지 않는지.

### 12.4 깨지는 기존 테스트와 반환 타입 변화

합계 정의가 바뀌어서 아래 테스트는 **테스트가 틀린 것**이 된다. 구현을 맞추지 말고 테스트를 새 정의로 고친다.

| 파일 | 테스트 | 왜 깨지나 | 새 단언 |
|---|---|---|---|
| `mortgage.test.ts` | `totalInterest equals (monthlyPI * n) - principal` | 총 이자가 상환표 이자 합이 된다. 마지막 달 조정으로 몇 센트 다르다 | 상환표 이자 합과 같음 |
| `mortgage.test.ts` | `includes property tax and insurance in monthly payment` | 월 세금·보험이 센트로 반올림된다. 필드 이름이 바뀔 수 있다 | 새 필드로 같은 뜻 |
| `auto-loan.test.ts` | `totalPayment equals monthlyPayment * loanTerm` | Total repaid 가 상환표 합이다 | 상환표 납입 합과 같음 |
| `personal-loan.test.ts` | `schedule monthly payment equals the returned monthlyPayment` | 마지막 달 납입액이 다를 수 있다 | 마지막 달을 뺀 행에서 같음 |
| `personal-loan.test.ts`, `student-loan.test.ts` | `totalInterest equals totalPayment - …` | 식은 그대로 성립한다. 허용 오차만 확인 | 그대로 |
| 네 파일 | `ends with near-zero balance` 류 | 마지막 잔액이 정확히 0 이 된다 | `toBe(0)` |
| `student-loan.test.ts` | Graduated 관련 | 코어 밖이다. `roundCents` 만 들어가서 센트 단위로 달라질 수 있다 | 허용 오차 확인 |
| `compound-interest.test.ts` | 전부 | 기존 n(1, 4, 12, 365)의 숫자는 그대로여야 한다. 루프를 한 식으로 바꾼 뒤 그대로 통과하는지가 회귀 확인이다 | 그대로 |

반환 타입 변화:
- `LoanResult`: `monthlyPayment`, `totalInterest`, `schedule` 은 유지. `totalPayment` 의 뜻이 "상환표 납입 합(Total repaid)"으로 바뀐다. `payoffMonths`, `costOfBorrowing` 을 더한다.
- `calculateMortgage`: 입력에 `loanType`, `pmiRate`, `hoa`, `extraMonthly`, `biweekly` 등이 선택 필드로 더해진다. 출력에 `monthlyMortgageInsurance`, `monthlyHoa`, `baseLoan`, `financedFee`, `loanAmount`, `pmiAutoEndMonth`, `pmiRequestMonth` 가 더해진다. `monthlyPayment` 의 뜻이 "PITI + HOA"가 된다.
- `calculateAutoLoan`: 출력에 `salesTax`, `outTheDoor`, `amountFinanced`, `negativeEquity` 가 더해진다. `amountFinanced <= 0` 이면 빈 상환표와 납입액 0 을 돌려준다.
- `calculatePersonalLoan`: 출력에 `fee`, `cashReceived`, `apr` 가 더해진다. `PAYMENT_PER_10K` 참고표가 이 함수를 부르므로 새 입력은 전부 선택 필드여야 한다.
- `AmortizationRow` 는 그대로다. `AmortizationTable`, `PaymentChart` 가 영향받지 않는다.

## 13. 구현 순서와 규모

영향이 큰 것부터다. 각 단계는 따로 배포할 수 있다.

| 단계 | 내용 | 이유 |
|---|---|---|
| 0 | `amortization.ts` 코어 + 센트 규칙 + 합계 정의. mortgage·auto-loan·personal-loan·student-loan(Standard·Extended)이 코어를 쓰게 바꿈. 12.4 의 테스트 수정. 화면은 숫자 몇 센트만 달라짐 | 나머지의 바탕이다 |
| 1 | Mortgage: PITI 내역, PMI + 종료 시점, HOA, 추가·격주 상환, `AdvancedOptions`, `SegmentedControl`, description, 본문·FAQ(FHA/VA 제외) | 수요 1~2위(mortgage 76). title 약속을 지킨다 |
| 2 | Car Payment: 판매세율 입력, 수수료 두 칸, 리베이트, 잔존 대출, out-the-door, 본문·FAQ | 실제 계산 오차가 가장 크다. 40~75위 검색어와 맞는다 |
| 3 | Personal Loan: 수수료, APR + 라벨 변경, 원금균등, 추가 상환, 기간 72·84, 본문·FAQ | 8위 페이지다. 기본 화면을 안 바꾸는 선에서 넣는다 |
| 4 | 규칙 데이터(`src/lib/rules`) + Mortgage FHA/VA + FHA/VA 본문·FAQ + 컨포밍 한도 안내 + 소득 비율 | VA 는 바로 켜진다. FHA 요율은 사용자가 HUD 문서를 확인해야 채워진다. 앞 단계를 막지 않게 뒤에 둔다 |
| 5 | Compound Interest(APY, 적립 시점, 반기 + 루프 수정, 인플레이션), Student Loan(추가 상환, description), Debt Payoff 경고 | 작고 독립적이다 |

예상 규모(테스트 포함):

| 구분 | 파일 | 줄 |
|---|---|---|
| 새 파일 | `amortization.ts`, `rules/*`(타입 + 데이터 2~3개), `AdvancedOptions.tsx`, `SegmentedControl.tsx`, 계산기별 옵션 폼 4개, 테스트 3~4개 | +1,200 ~ +1,600 |
| 고치는 파일 | 계산 lib 6개, 그 테스트 6개, `page.tsx` 6개, `layout.tsx` 3개, `types/calculator.ts`, `seo-pages.ts` | +900 ~ +1,200, −250 ~ −350 |
| 지우는 것 | 대출 lib 4개의 복사된 상환 루프(Graduated 루프는 남는다) | 위 − 에 포함 |

### 13.1 범위 경계

- 새 라우트, 새 계산기 없음. sitemap 은 항목을 바꾸지 않고 lastmod 만 갱신한다.
- Sales Tax 페이지를 고치지 않는다.
- `AmortizationTable`, `PaymentChart`, `ResultCard`, `NumberInput` 을 고치지 않는다. `NumberInput` 은 입력 중에 `min` 으로 값을 올려 버린다(예: min 1,000 인 칸에 5 를 치면 1,000 이 된다). 알려진 불편이지만 이번 범위가 아니다.
- 한국어 섹션 코드를 import 하지 않는다. `ko-finance` 가 나중에 합쳐지면 `Rule` 타입을 하나로 맞추는 일은 그때 한다.
- 커밋·PR 은 사용자 지시가 있을 때만 한다.

### 13.2 배포 체크리스트와 운영

- 본문이 바뀐 페이지의 sitemap lastmod 를 `src/lib/seo-pages.ts` 에서 갱신한다. 단계마다 한다.
- 3단계 배포 뒤 4주: GSC 에서 personal-loan 의 "loan calculator", "apr" 가 든 검색어 순위를 본다. 라벨 변경의 영향을 본다.
- 2단계 배포 뒤 4주: auto-loan title 변경을 검토한다.
- 규칙 값: `reviewBy` 가 지나면 값이 화면에서 빠진다. 재확인은 정기 점검 작업으로 알린다(월 1회, `reviewBy` 가 30일 안인 값을 알림). 컨포밍 한도는 매년 11월 말에 새 값이 나온다.

### 13.3 후속 과제(이번에 안 한다)

- Sales Tax 계산기 세율 데이터의 출처·기준일 보강.
- 학자금 제도 전환 FAQ(교육부 원문 대조 뒤), Tiered Standard·RAP.
- 새 계산기 후보: Refinance(포인트·클로징 비용·손익분기), Home Affordability("how much house"), Amortization 전용, APY/Savings, USDA.

## 14. Claude 가 정한 것 `[Claude 판단]`

리뷰 뒤 확정한 것:
1. `verifiedOn` 은 사람이든 에이전트든 공식 원문 페이지를 직접 열어 인용과 대조한 날이다. URL + 인용 필수. 열 수 없는 문서는 "사용자 확인 필요".
2. Car Payment 는 주 선택으로 세율을 채우지 않는다. 빈 입력 + 안내. 주 선택 UI 없음. Sales Tax 데이터 보강은 후속 과제.
3. 합계는 Total repaid(상환표 납입 합)와 Cost of borrowing(이자 + 수수료)으로 통일한다. Mortgage 기간 합은 `payoffMonths`, PMI 는 `min(자동 종료, 상환 완료)`. 기존 공유 URL 숫자가 조금 바뀌는 것을 받아들인다.
4. Personal Loan 은 같은 URL 에서 금액 상한 $100,000, 기간 상한 84개월로 간다. `/calculator/loan` 은 만들지 않는다. 라벨 변경은 APR 카드와 같이 배포하고 GSC 로 본다.
5. Student Loan 의 Tiered Standard·RAP·IDR 은 뺀다. description 의 없는 기능 언급만 고친다.
6. `reviewBy` 는 값마다 둔다. 지나면 화면에서 빠진다. 재확인은 정기 점검 작업으로 알린다.

초판부터 유지한 것:
7. 금액은 정수 센트, half-up. 비율 비교도 정수.
8. 대출 계산기가 상환 코어 하나를 같이 쓴다. Graduated 만 코어 밖이다.
9. 추가 요소는 전부 `More options` 에 둔다. Student Loan 의 추가 상환도 그렇다.
10. PMI 요율은 미리 채우지 않는다(초판의 0.5% 예시를 뺐다). PMI 합계는 78% 자동 종료 기준이고 80% 요청 시점은 따로 보여 준다.
11. FHA 선취 MIP 와 VA funding fee 는 대출에 얹는 것으로 고정. FHA 연 MIP 는 연 평균 잔액 근사.
12. 격주 상환은 "월 납입액의 1/12 을 매달 추가"로 근사.
13. USDA, 포인트·클로징 비용, 세후 복리를 뺐다.
14. 차량 수수료는 과세·비과세 두 칸, 전부 대출에 포함. Rebate 는 제조사 리베이트만.
15. APR 은 예정 납입액 기준. 수수료 단위를 바꾸면 값을 0 으로 되돌린다.
16. title·H1 은 어디도 안 바꾼다. description 은 mortgage, auto-loan, student-loan 만 바꾼다. auto-loan title 은 4주 뒤 검토.
17. Mortgage Down Payment 상한을 50% 에서 100% 미만으로 올린다.
18. FHA/VA 기능과 그 본문·FAQ 는 4단계.

## 15. 사용자 확인이 필요한 것

초판의 질문 7개 가운데 5개는 14장에서 정했다. 남은 것:

1. **FHA MIP 표 대조(사용자 확인 필요).** HUD 문서가 자동 접근을 막는다(403). 브라우저로 Handbook 4000.1 Appendix 1.0 을 열어 선취 MIP, 연 MIP 표(15년 초과·15년 이하 전 행), 시행일을 확인해 줘야 한다. 그 전에는 FHA 요율 칸이 빈칸으로 나간다.
2. **2026 컨포밍 한도.** 2026년 안에 4단계를 배포하면 필요하다. FHFA 원문 대조가 남았다. 에이전트가 열 수 있는 페이지라 구현 때 처리할 수 있다. 2027년 1월 이후 배포면 필요 없다.
3. **정기 점검 작업의 담당.** 알림을 누가 받고 누가 원문을 다시 여는지.
4. **공유 URL 숫자 변화와 Personal Loan 라벨 변경**은 받아들이는 것으로 정했다. 다르게 원하면 0단계·3단계 전에 알려 줘야 한다.

## 16. 구현자에게 맡기는 것

- 공유 URL 의 새 키 이름. 기존 키와 겹치지 않게만 한다.
- `SegmentedControl` 의 props 모양. 기존 인라인 버튼 줄을 이번에 바꿀지.
- 12.4 의 새 출력 필드 이름. 표의 이름은 제안이다.
- 정기 점검 작업의 형태(스크립트, CI 예약 작업 등).
- nominal 입력의 일 복리 근사를 정확한 식으로 바꿀지(8.2).
- `More options` 를 처음 열 때 GA 이벤트를 보낼지. 보내면 어떤 옵션이 쓰이는지 알 수 있다. `analytics.ts` 에 함수 하나를 더하는 정도다.
- FHA 평균 잔액 근사를 HUD 표 확인 뒤 정확한 산식으로 바꿀지.
- 본문·FAQ 의 영어 문장. 이 문서의 영어 문구는 방향을 보이는 초안이다.
- 12.1 의 기대값 재계산(특히 개정에서 더한 값).
- Graduated 플랜 결과에 `Estimate` 표시가 있는지 확인.

## 17. 구현 리뷰에서 바뀐 결정 `[구현 리뷰]`

구현 뒤 리뷰 1~4차(2026-11-27)에서 정한 것이다. 위 절과 다르면 이 장이 우선한다.

### 17.1 합계 이름

| 이름 | 뜻 | 쓰는 곳 |
|---|---|---|
| Total Repaid | 대출 상환표의 실제 납입 합(원리금, 추가 상환 포함) | Personal Loan, Car Payment, Student Loan(옛 `Total Cost` 라벨을 바꿈) |
| Total Cost | 그 구매에 내는 돈 전부 = out-the-door 가격 + 이자 | Car Payment |
| Total of Payments | 기간 중 낸 PITI(+ HOA) 합. 세금·보험·HOA·MI 는 `payoffMonths` 까지 | Mortgage |
| Cost of Borrowing | 이자 + 수수료(+ MI). 원금 제외 | 그대로(4.1) |

Personal Loan 원금균등 카드의 First/Last payment 는 예정 상환표 기준이다. 추가 상환 효과는 별도 안내로만 보인다.

### 17.2 안내 줄과 live 범위

- 안내 컨테이너(`NoticeRegion`)가 항상 마운트된 live region 이다. 숨긴 사본은 두지 않는다. `aria-atomic=false` 다.
- key 는 알림 종류 id 다(`pmi-missing`, `no-loan`, `negative-equity`, 부채 id 등). 문구를 key 로 쓰지 않는다.
- live 로 읽는 것: 상태 경고만이다(누락 비용, No loan needed, 미상환, negative equity). live 문구에는 금액을 넣지 않는다.
- 화면에만 보이는 것: 금액이 든 정보성 안내다(추가 상환 절약액, APR 안내, PMI 종료 시점, FHA 추정, 컨포밍 한도, DTI).

### 17.3 Debt Payoff 미상환 표시

- 미상환 판정은 360개월 상한에서 잔액이 남은 부채다. 이유는 둘로 나눈다.
  - `minimumBelowInterest`: 최소 납입 <= 첫 달 이자(정수 센트 비교).
  - `notWithin30Years`: 그 밖이다.
  - 각 이유마다 extra 를 넣었는지에 따라 문구를 따로 둔다.
- 그 전략에 미상환이 있으면:
  - Months to Payoff·Payoff Date·Debt-Free Date 를 `Not paid off` 로 보인다.
  - Total Interest·Total Payment 는 숫자를 두고, 표 아래 각주로 "first 30 years (360 months)" 기준을 밝힌다. 요약 카드는 subtext 로 밝힌다.
  - 체크와 절약액은 비교 불가로 처리한다.
- 두 전략 값이 센트 단위로 같으면 어느 쪽에도 체크를 붙이지 않는다.
- 백로그: 미상환 알림 문구에 부채 이름이 들어 있어서, 이름을 입력하는 동안 다시 읽힌다(고치지 않음).

### 17.4 공유 URL 경계

- `getParamNumber` 는 유한한 숫자만 받는다. Infinity·NaN·빈 값은 null 이다. 모든 계산기에 공통이다.
- More options 키는 계산기별 범위 검사를 거친다(option-params). 범위를 벗어나면 기본값이다.
- Debt Payoff 의 입력 칸과 공유 URL 은 같은 한도(`DEBT_RANGES`)를 쓴다.
  - 잔액 0~10,000,000, 금리 0~100, 최소 납입 0~1,000,000, extra 0~2,000.
  - 부채 개수는 최대 20개(`MAX_DEBTS`). Add Debt 도 20개에서 멈춘다.
  - 공유 URL 의 숫자는 유한값으로 만든 뒤 같은 한도로 자른다. 객체가 아닌 항목도 안전하게 다룬다.
- `toCents` 는 NaN 을 0 으로 바꾸지 않는다. 화면에서 드러나게 둔다.
- 기본 입력(집값 등)이 URL 로 음수 같은 유한값을 받는 것은 원래 동작이다. 이번에 바꾸지 않았다.

### 17.5 그 밖

- Mortgage FAQ 의 계약금 숫자(5%·3.5%)를 뺐다(11.3).
- 규칙 값은 `FHA MIP 미확인`(HUD 403)만 남았다. VA·CFPB·FHFA 2026/2027 은 원문으로 대조했다.
- FHA 연 MIP 표의 15년 이하 행에는 LTV 78/90 구간을 둔다. 행 판정은 정수 센트 비교로 한다.


### 17.6 설명 글·FAQ·H1 소개 문구 삭제 (사용자 결정, 2026-11-27)

- 결정: 모든 계산기 페이지(`/calculator/*`, 단위 변환 포함)에서 계산기 아래 설명 글, 화면 FAQ, FAQPage JSON-LD, H1 아래 한 줄 소개를 지운다. 홈·`/calculator` 허브·about 등은 범위 밖이다.
- 이유(사용자): "여기 들어온 사람들은 계산기 쓰러 온 거지 설명 보려고 온 건 아니잖아."
- 감수한 위험: 본문 텍스트가 줄어 긴 검색어 노출과 순위가 떨어질 수 있다. 사용자에게 설명했고, 사용자가 '전부 삭제'를 골랐다.
- 남긴 것:
  - 계산기 화면(입력, More options, 결과, 안내, 상환표, 차트), H1, Breadcrumb, Related calculators
  - head(title, description, canonical, robots, OG, WebApplication·BreadcrumbList JSON-LD)
  - 결과 영역의 도구성 표(단위 변환 Quick Reference, Tip Quick Reference, Discount·Sales Tax 참조 표)
- 이 결정으로 11.3(본문·FAQ 보강)과 VA 요율 본문 표는 없어졌다. 공식 값 안내(PMI 종료, 컨포밍 한도, VA funding fee)에는 짧은 출처 링크만 둔다.

### 17.7 PMI 종료 안내 한 줄 (사용자 결정, 2026-11-27)

- 안내는 한 줄로 쓴다: `PMI ends after month {n} (year {y}). You can ask to cancel from month {m}.` 와 `Source: CFPB`(규칙이 usable 일 때). 요청 가능 월이 없으면 첫 문장만 쓴다.
- 가정 문구("Assumes you stay current…", "Original value" 정의)는 뺀다(5.3 의 조건문 한 줄을 대체).

