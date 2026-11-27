const MONTHS_PER_YEAR = 12;

/** "30yr term" (or "36mo term") when the loan runs full term, otherwise "paid off in 22y 9m". */
export function termSubtext(termMonths: number, payoffMonths: number, unit: 'years' | 'months' = 'years'): string {
  if (payoffMonths >= termMonths || payoffMonths === 0) {
    return unit === 'years' ? `${Math.round(termMonths / MONTHS_PER_YEAR)}yr term` : `${termMonths}mo term`;
  }
  const years = Math.floor(payoffMonths / MONTHS_PER_YEAR);
  const months = payoffMonths % MONTHS_PER_YEAR;
  return `paid off in ${years}y ${months}m`;
}

/** "month 109 (year 10)" */
export function monthWithYear(month: number): string {
  return `month ${month} (year ${Math.ceil(month / MONTHS_PER_YEAR)})`;
}
