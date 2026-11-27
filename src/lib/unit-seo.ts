// ─── Per-category SEO data for unit converter pages ─────────────────────────

export interface UnitCategorySEO {
  slug: string;
  title: string;
  pageTitle: string;
  description: string;
  h1: string;
}

export const UNIT_SEO: Record<string, UnitCategorySEO> = {
  length: {
    slug: 'length',
    title: 'Length',
    pageTitle: 'Length Unit Converter - Meters, Feet, Miles',
    description: 'Free online length converter. Convert between meters, kilometers, miles, feet, inches, yards, centimeters, and millimeters instantly.',
    h1: 'Length Unit Converter',
  },

  weight: {
    slug: 'weight',
    title: 'Weight',
    pageTitle: 'Weight & Mass Converter - kg, lb, oz, g',
    description: 'Free online weight converter. Convert between kilograms, pounds, ounces, grams, milligrams, and metric tons instantly.',
    h1: 'Weight & Mass Converter',
  },

  temperature: {
    slug: 'temperature',
    title: 'Temperature',
    pageTitle: 'Temperature Converter - Celsius to Fahrenheit',
    description: 'Free online temperature converter. Convert between Celsius, Fahrenheit, and Kelvin with accurate non-linear formulas.',
    h1: 'Temperature Converter',
  },

  area: {
    slug: 'area',
    title: 'Area',
    pageTitle: 'Area Unit Converter - Acres, Hectares, sq ft',
    description: 'Free online area converter. Convert between square meters, square feet, acres, hectares, square kilometers, and more.',
    h1: 'Area Unit Converter',
  },

  volume: {
    slug: 'volume',
    title: 'Volume',
    pageTitle: 'Volume Converter - Liters, Gallons, Cups, mL',
    description: 'Free online volume converter. Convert between liters, gallons, cups, milliliters, fluid ounces, tablespoons, and teaspoons.',
    h1: 'Volume Unit Converter',
  },

  speed: {
    slug: 'speed',
    title: 'Speed',
    pageTitle: 'Speed Unit Converter - km/h, mph, m/s, Knots',
    description: 'Free online speed converter. Convert between kilometers per hour, miles per hour, meters per second, knots, and feet per second.',
    h1: 'Speed Unit Converter',
  },

  time: {
    slug: 'time',
    title: 'Time',
    pageTitle: 'Time Converter - Seconds, Minutes, Hours, Days',
    description: 'Free online time converter. Convert between seconds, minutes, hours, days, weeks, months, and years instantly.',
    h1: 'Time Unit Converter',
  },

  digital: {
    slug: 'digital',
    title: 'Digital Storage',
    pageTitle: 'Digital Storage Converter - KB, MB, GB, TB',
    description: 'Free online digital storage converter. Convert between bytes, kilobytes, megabytes, gigabytes, terabytes, and petabytes using binary prefixes.',
    h1: 'Digital Storage Converter',
  },

  pressure: {
    slug: 'pressure',
    title: 'Pressure',
    pageTitle: 'Pressure Unit Converter - PSI, Bar, Pascal, ATM',
    description: 'Free online pressure converter. Convert between Pascal, kilopascal, bar, PSI, atmospheres, and mmHg instantly.',
    h1: 'Pressure Unit Converter',
  },

  energy: {
    slug: 'energy',
    title: 'Energy',
    pageTitle: 'Energy Converter - Joules, Calories, kWh, BTU',
    description: 'Free online energy converter. Convert between joules, kilojoules, calories, kilocalories, watt-hours, kilowatt-hours, and BTU.',
    h1: 'Energy Unit Converter',
  },

  radiation: {
    slug: 'radiation',
    title: 'Radiation',
    pageTitle: 'Radiation Converter - Sievert, Gray, Rad, Rem',
    description: 'Free online radiation dose converter. Convert between sieverts, millisieverts, microsieverts, rem, millirem, grays, rads, and roentgens.',
    h1: 'Radiation Dose Converter',
  },

  frequency: {
    slug: 'frequency',
    title: 'Frequency',
    pageTitle: 'Frequency Unit Converter - Hz, kHz, MHz, GHz',
    description: 'Free online frequency converter. Convert between hertz, kilohertz, megahertz, gigahertz, and RPM instantly.',
    h1: 'Frequency Unit Converter',
  },

  power: {
    slug: 'power',
    title: 'Power',
    pageTitle: 'Power Unit Converter - Watts, kW, Horsepower',
    description: 'Free online power converter. Convert between watts, kilowatts, megawatts, horsepower, and BTU per hour.',
    h1: 'Power Unit Converter',
  },

  angle: {
    slug: 'angle',
    title: 'Angle',
    pageTitle: 'Angle Converter - Degrees, Radians, Gradians',
    description: 'Free online angle converter. Convert between degrees, radians, gradians, arcminutes, arcseconds, and turns.',
    h1: 'Angle Unit Converter',
  },

  force: {
    slug: 'force',
    title: 'Force',
    pageTitle: 'Force Unit Converter - Newtons, lbf, Dynes',
    description: 'Free online force converter. Convert between newtons, kilonewtons, pound-force, kilogram-force, and dynes.',
    h1: 'Force Unit Converter',
  },

  data_rate: {
    slug: 'data_rate',
    title: 'Data Rate',
    pageTitle: 'Data Rate Converter - Mbps, Gbps, MB/s, Kbps',
    description: 'Free online data transfer rate converter. Convert between bits per second, kilobits, megabits, gigabits, bytes per second, and megabytes per second.',
    h1: 'Data Transfer Rate Converter',
  },

  fuel_economy: {
    slug: 'fuel_economy',
    title: 'Fuel Economy',
    pageTitle: 'Fuel Economy Converter - MPG, km/L, L/100km',
    description: 'Free online fuel economy converter. Convert between miles per gallon (US/UK), kilometers per liter, and liters per 100 kilometers.',
    h1: 'Fuel Economy Converter',
  },
};
