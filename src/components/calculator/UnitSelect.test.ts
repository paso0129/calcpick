import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import UnitSelect from './UnitSelect';
import { UNIT_CATEGORIES } from '@/lib/units';

const length = UNIT_CATEGORIES.find((c) => c.id === 'length')!;

const render = (value: string) =>
  renderToStaticMarkup(
    createElement(UnitSelect, { id: 'from-unit', label: 'From', units: length.units, value, onChange: () => {} }),
  );

describe('UnitSelect', () => {
  const html = render('millimeter');

  it('shows only the unit symbol in each option, with the full name as its accessible name', () => {
    const options = Array.from(html.matchAll(/<option[^>]*>([^<]*)<\/option>/g), (m) => m[0]);

    expect(options).toHaveLength(length.units.length);
    length.units.forEach((unit, i) => {
      expect(options[i]).toContain(`aria-label="${unit.label}"`);
      expect(options[i]).toMatch(new RegExp(`>${unit.symbol}</option>$`));
    });
  });

  it('shows the full name of the selected unit under the select', () => {
    expect(html).toContain('id="from-unit-name"');
    expect(html).toMatch(/id="from-unit-name"[^>]*>Millimeters</);
    expect(render('mile')).toMatch(/id="from-unit-name"[^>]*>Miles</);
  });

  it('ties the label and the full-name caption to the select', () => {
    expect(html).toContain('<label for="from-unit"');
    expect(html).toMatch(/<select[^>]*id="from-unit"/);
    expect(html).toMatch(/<select[^>]*aria-describedby="from-unit-name"/);
  });
});
