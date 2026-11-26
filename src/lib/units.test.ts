import { describe, expect, it } from 'vitest';
import { UNIT_CATEGORIES, resolveUnitPair, type UnitCategory } from './units';

const category = (id: string): UnitCategory => {
  const found = UNIT_CATEGORIES.find((c) => c.id === id);
  if (!found) throw new Error(`no unit category "${id}"`);
  return found;
};

// US customary unit first, then its usual metric counterpart (or a natural pair when the
// category has no US unit).
const EXPECTED_DEFAULTS: Record<string, [string, string]> = {
  temperature: ['fahrenheit', 'celsius'],
  length: ['inch', 'centimeter'],
  weight: ['pound', 'kilogram'],
  volume: ['us_gallon', 'liter'],
  digital: ['megabyte', 'gigabyte'],
  area: ['sq_foot', 'sq_meter'],
  speed: ['mile_per_hour', 'kilometer_per_hour'],
  data_rate: ['megabit_per_second', 'megabyte_per_second'],
  energy: ['kilocalorie', 'kilojoule'],
  time: ['hour', 'minute'],
  pressure: ['psi', 'bar'],
  power: ['horsepower', 'kilowatt'],
  fuel_economy: ['mpg_us', 'l_per_100km'],
  frequency: ['megahertz', 'gigahertz'],
  angle: ['degree', 'radian'],
  force: ['pound_force', 'newton'],
  radiation: ['millirem', 'millisievert'],
};

describe('unit category defaults', () => {
  it('defines a default pair for every category', () => {
    expect(Object.keys(EXPECTED_DEFAULTS).sort()).toEqual(UNIT_CATEGORIES.map((c) => c.id).sort());
  });

  it.each(Object.entries(EXPECTED_DEFAULTS))('%s defaults to %j', (id, [from, to]) => {
    const cat = category(id);
    expect([cat.defaultFrom, cat.defaultTo]).toEqual([from, to]);
  });

  it.each(UNIT_CATEGORIES.map((c) => [c.id, c] as const))(
    '%s default units exist in the category and differ',
    (_id, cat) => {
      const ids = cat.units.map((u) => u.id);
      expect(ids).toContain(cat.defaultFrom);
      expect(ids).toContain(cat.defaultTo);
      expect(cat.defaultFrom).not.toBe(cat.defaultTo);
    },
  );
});

describe('unit symbols', () => {
  it.each(UNIT_CATEGORIES.map((c) => [c.id, c] as const))(
    '%s has a distinct symbol per unit, so a symbol-only list is unambiguous',
    (_id, cat) => {
      const symbols = cat.units.map((u) => u.symbol);
      expect(new Set(symbols).size).toBe(symbols.length);
    },
  );
});

describe('resolveUnitPair', () => {
  const length = category('length');

  it('uses the category defaults when nothing is requested', () => {
    expect(resolveUnitPair(length, null, null)).toEqual({ from: 'inch', to: 'centimeter' });
  });

  it('keeps requested units that exist in the category', () => {
    expect(resolveUnitPair(length, 'mile', 'kilometer')).toEqual({ from: 'mile', to: 'kilometer' });
  });

  it('falls back per side for unknown units', () => {
    expect(resolveUnitPair(length, 'parsec', 'meter')).toEqual({ from: 'inch', to: 'meter' });
    expect(resolveUnitPair(length, 'foot', 'kilogram')).toEqual({ from: 'foot', to: 'centimeter' });
  });
});
