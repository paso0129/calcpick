import { LoanResult } from '@/types/calculator';
import { roundCents, toCents, toDollars } from '@/lib/money';
import { amortize } from './amortization';
import { toLoanResult } from './loan-summary';

export interface AutoLoanInput {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  loanTerm: number; // months
  interestRate: number; // annual %
  /** Vehicle sales tax rate in %. null = not entered (no tax). */
  salesTaxRate?: number | null;
  tradeInReducesTax?: boolean;
  amountOwed?: number;
  /** Manufacturer rebate. */
  rebate?: number;
  /** true: tax is charged on the price before the rebate. */
  taxBeforeRebate?: boolean;
  taxableFees?: number;
  nonTaxableFees?: number;
}

export interface AutoLoanResult extends LoanResult {
  taxableAmount: number;
  salesTax: number;
  fees: number;
  outTheDoor: number;
  netTradeIn: number;
  negativeEquity: number;
  /** Can be zero or negative; then noLoanNeeded is true. */
  amountFinanced: number;
  noLoanNeeded: boolean;
  /** Everything paid for the car: out-the-door price + loan interest. */
  totalCost: number;
}

interface PriceBreakdownCents {
  taxable: number;
  tax: number;
  fees: number;
  outTheDoor: number;
  netTradeIn: number;
  financed: number;
}

function priceBreakdownCents(input: AutoLoanInput): PriceBreakdownCents {
  const price = toCents(input.vehiclePrice);
  const tradeIn = toCents(input.tradeInValue);
  const rebate = toCents(input.rebate ?? 0);
  const taxableFees = toCents(input.taxableFees ?? 0);
  const fees = taxableFees + toCents(input.nonTaxableFees ?? 0);
  const tradeInReducesTax = input.tradeInReducesTax ?? true;
  const taxBeforeRebate = input.taxBeforeRebate ?? true;

  const taxable = Math.max(0, price + taxableFees
    - (tradeInReducesTax ? tradeIn : 0)
    - (taxBeforeRebate ? 0 : rebate));
  const tax = roundCents((taxable * (input.salesTaxRate ?? 0)) / 100);
  const outTheDoor = price + tax + fees - rebate;
  const netTradeIn = tradeIn - toCents(input.amountOwed ?? 0);
  const financed = outTheDoor - toCents(input.downPayment) - netTradeIn;
  return { taxable, tax, fees, outTheDoor, netTradeIn, financed };
}

export function calculateAutoLoan(input: AutoLoanInput): AutoLoanResult {
  const b = priceBreakdownCents(input);
  const out = amortize({
    principalCents: Math.max(0, b.financed),
    annualRatePercent: input.interestRate,
    termMonths: input.loanTerm,
    method: 'levelPayment',
    extraMonthlyCents: 0,
  });

  return {
    ...toLoanResult(out),
    taxableAmount: toDollars(b.taxable),
    salesTax: toDollars(b.tax),
    fees: toDollars(b.fees),
    outTheDoor: toDollars(b.outTheDoor),
    netTradeIn: toDollars(b.netTradeIn),
    negativeEquity: toDollars(Math.max(0, -b.netTradeIn)),
    amountFinanced: toDollars(b.financed),
    noLoanNeeded: b.financed <= 0,
    totalCost: toDollars(b.outTheDoor + out.totalInterestCents),
  };
}
