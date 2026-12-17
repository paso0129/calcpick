import { describe, expect, it } from 'vitest';
import { nextNumberDraft, parseNumberText, sanitizeNumberText } from './number-input';

describe('nextNumberDraft (NumberInput keystrokes)', () => {
  const rate = (input: string) => nextNumberDraft(input, 0, 36);

  it('keeps a trailing dot in the text while typing "4."', () => {
    expect(rate('4.')).toEqual({ text: '4.', value: 4 });
  });

  it('reports 4.5 after typing "4.5" instead of 45', () => {
    expect(rate('4.5')).toEqual({ text: '4.5', value: 4.5 });
  });

  it('keeps "4.0" and accepts "4.05"', () => {
    expect(rate('4.0')).toEqual({ text: '4.0', value: 4 });
    expect(rate('4.05')).toEqual({ text: '4.05', value: 4.05 });
  });

  it('clamps a value below min but keeps the typed text', () => {
    expect(nextNumberDraft('0.5', 1, 36)).toEqual({ text: '0.5', value: 1 });
  });

  it('replaces the text with max when the value goes above max', () => {
    expect(rate('45')).toEqual({ text: '36', value: 36 });
  });

  it('allows clearing the field and reports the clamped zero', () => {
    expect(rate('')).toEqual({ text: '', value: 0 });
    expect(nextNumberDraft('', 1, 36)).toEqual({ text: '', value: 1 });
  });

  it('edits a comma-formatted value', () => {
    expect(nextNumberDraft('25,0001', 0, 1_000_000)).toEqual({ text: '25,0001', value: 250001 });
    expect(nextNumberDraft('$25,00', 0, 1_000_000)).toEqual({ text: '25,00', value: 2500 });
  });
});

describe('parseNumberText', () => {
  it('returns null when no number is typed yet', () => {
    expect(parseNumberText('')).toBeNull();
    expect(parseNumberText('.')).toBeNull();
  });

  it('parses partial and comma-formatted text', () => {
    expect(parseNumberText('.5')).toBe(0.5);
    expect(parseNumberText('4.')).toBe(4);
    expect(parseNumberText('1,234.5')).toBe(1234.5);
  });
});

describe('sanitizeNumberText', () => {
  it('drops everything except digits, dots and commas', () => {
    expect(sanitizeNumberText('$ 1,2a3.4%')).toBe('1,23.4');
  });
});
