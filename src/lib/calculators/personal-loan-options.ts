import { formatWholeDollars } from '@/lib/format';
import { RepaymentMethod } from './amortization';
import { FeeMode, FeeUnit } from './personal-loan';
import { compactParams, readEnum, readNumber } from './option-params';

export interface PersonalLoanOptions {
  feeValue: number;
  feeUnit: FeeUnit;
  feeMode: FeeMode;
  method: RepaymentMethod;
  extraMonthly: number;
}

export const DEFAULT_PERSONAL_LOAN_OPTIONS: PersonalLoanOptions = {
  feeValue: 0,
  feeUnit: 'percent',
  feeMode: 'deducted',
  method: 'levelPayment',
  extraMonthly: 0,
};

const MAX_FEE_PERCENT = 15;
const MAX_LOAN_AMOUNT = 100_000;

/** Fee limit: 15%, or 15% of the loan amount in dollars. */
export function feeMax(unit: FeeUnit, loanAmount: number): number {
  return unit === 'percent' ? MAX_FEE_PERCENT : Math.floor((loanAmount * MAX_FEE_PERCENT) / 100);
}

export function parsePersonalLoanOptions(params: URLSearchParams): PersonalLoanOptions {
  const d = DEFAULT_PERSONAL_LOAN_OPTIONS;
  const feeUnit = readEnum(params, 'ofu', ['percent', 'dollar'] as const, d.feeUnit);
  return {
    feeValue: readNumber(params, 'of', d.feeValue, { min: 0, max: feeMax(feeUnit, MAX_LOAN_AMOUNT) }),
    feeUnit,
    feeMode: readEnum(params, 'ofm', ['deducted', 'added'] as const, d.feeMode),
    method: readEnum(params, 'rm', ['levelPayment', 'fixedPrincipal'] as const, d.method),
    extraMonthly: readNumber(params, 'xp', d.extraMonthly, { min: 0, max: MAX_LOAN_AMOUNT }),
  };
}

export function personalLoanOptionsParams(o: PersonalLoanOptions): Record<string, string | number> {
  const d = DEFAULT_PERSONAL_LOAN_OPTIONS;
  return compactParams([
    ['of', o.feeValue, d.feeValue],
    ['ofu', o.feeUnit, d.feeUnit],
    ['ofm', o.feeMode, d.feeMode],
    ['rm', o.method, d.method],
    ['xp', o.extraMonthly, d.extraMonthly],
  ]);
}

export function hasCustomPersonalLoanOptions(o: PersonalLoanOptions): boolean {
  return Object.keys(personalLoanOptionsParams(o)).length > 0;
}

export function personalLoanOptionsSummary(o: PersonalLoanOptions): string {
  const feeText = o.feeUnit === 'percent' ? `${o.feeValue}%` : formatWholeDollars(o.feeValue);
  return [
    o.feeValue > 0 ? `Fee ${feeText}${o.feeMode === 'added' ? ' added' : ''}` : null,
    o.method === 'fixedPrincipal' ? 'Fixed principal' : null,
    o.extraMonthly > 0 ? `Extra ${formatWholeDollars(o.extraMonthly)}/mo` : null,
  ].filter(Boolean).join(' · ');
}
