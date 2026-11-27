import { describe, it, expect } from 'vitest';
import { termSubtext, monthWithYear } from './loan-text';

describe('loan text', () => {
  it('termSubtext shows the term when the loan runs full term', () => {
    expect(termSubtext(360, 360)).toBe('30yr term');
    expect(termSubtext(360, 0)).toBe('30yr term');
    expect(termSubtext(36, 36, 'months')).toBe('36mo term');
  });
  it('termSubtext shows early payoff in years and months', () => {
    expect(termSubtext(360, 273)).toBe('paid off in 22y 9m');
  });
  it('monthWithYear', () => {
    expect(monthWithYear(109)).toBe('month 109 (year 10)');
    expect(monthWithYear(12)).toBe('month 12 (year 1)');
  });
});
