/**
 * Static demographic/enrichment data keyed by ISO-3166 alpha-3.
 * Enriches country pages with capital, GDP (USD trillions), hospital
 * beds per 1000 people, life expectancy (years) and region.
 */
export interface Demographics {
  capital: string | null
  gdpTrillions: number | null
  hospitalBedsPerThousand: number | null
  lifeExpectancy: number | null
  region: string | null
}

export const DEMOGRAPHICS: Record<string, Demographics> = {
  USA: { capital: 'Washington, D.C.', gdpTrillions: 26.9, hospitalBedsPerThousand: 2.9, lifeExpectancy: 76.4, region: 'Americas' },
  BRA: { capital: 'Brasília', gdpTrillions: 2.1, hospitalBedsPerThousand: 2.2, lifeExpectancy: 75.9, region: 'Americas' },
  FRA: { capital: 'Paris', gdpTrillions: 3.0, hospitalBedsPerThousand: 3.9, lifeExpectancy: 82.3, region: 'Europe' },
  RUS: { capital: 'Moscow', gdpTrillions: 2.0, hospitalBedsPerThousand: 7.1, lifeExpectancy: 72.6, region: 'Europe' },
  GBR: { capital: 'London', gdpTrillions: 3.3, hospitalBedsPerThousand: 2.5, lifeExpectancy: 81.3, region: 'Europe' },
  TUR: { capital: 'Ankara', gdpTrillions: 1.1, hospitalBedsPerThousand: 2.8, lifeExpectancy: 76.0, region: 'Europe' },
  ARG: { capital: 'Buenos Aires', gdpTrillions: 0.64, hospitalBedsPerThousand: 5.0, lifeExpectancy: 76.6, region: 'Americas' },
  ESP: { capital: 'Madrid', gdpTrillions: 1.6, hospitalBedsPerThousand: 3.0, lifeExpectancy: 83.2, region: 'Europe' },
  DEU: { capital: 'Berlin', gdpTrillions: 4.4, hospitalBedsPerThousand: 7.8, lifeExpectancy: 81.2, region: 'Europe' },
  ITA: { capital: 'Rome', gdpTrillions: 2.2, hospitalBedsPerThousand: 3.2, lifeExpectancy: 83.5, region: 'Europe' },
  JPN: { capital: 'Tokyo', gdpTrillions: 4.2, hospitalBedsPerThousand: 12.8, lifeExpectancy: 84.5, region: 'Asia' },
  KOR: { capital: 'Seoul', gdpTrillions: 1.7, hospitalBedsPerThousand: 12.4, lifeExpectancy: 83.7, region: 'Asia' },
  CAN: { capital: 'Ottawa', gdpTrillions: 2.1, hospitalBedsPerThousand: 2.5, lifeExpectancy: 82.3, region: 'Americas' },
  AUS: { capital: 'Canberra', gdpTrillions: 1.7, hospitalBedsPerThousand: 3.8, lifeExpectancy: 83.2, region: 'Oceania' },
  MEX: { capital: 'Mexico City', gdpTrillions: 1.8, hospitalBedsPerThousand: 1.4, lifeExpectancy: 75.1, region: 'Americas' },
  IDN: { capital: 'Jakarta', gdpTrillions: 1.4, hospitalBedsPerThousand: 1.0, lifeExpectancy: 71.9, region: 'Asia' },
  NLD: { capital: 'Amsterdam', gdpTrillions: 1.1, hospitalBedsPerThousand: 3.2, lifeExpectancy: 81.8, region: 'Europe' },
  IRN: { capital: 'Tehran', gdpTrillions: 0.4, hospitalBedsPerThousand: 1.5, lifeExpectancy: 76.4, region: 'Asia' },
  POL: { capital: 'Warsaw', gdpTrillions: 0.8, hospitalBedsPerThousand: 6.6, lifeExpectancy: 76.9, region: 'Europe' },
  UKR: { capital: 'Kyiv', gdpTrillions: 0.18, hospitalBedsPerThousand: 7.5, lifeExpectancy: 71.6, region: 'Europe' },
  ISR: { capital: 'Jerusalem', gdpTrillions: 0.5, hospitalBedsPerThousand: 3.0, lifeExpectancy: 82.7, region: 'Asia' },
  ZAF: { capital: 'Pretoria', gdpTrillions: 0.4, hospitalBedsPerThousand: 2.3, lifeExpectancy: 64.1, region: 'Africa' },
  NGA: { capital: 'Abuja', gdpTrillions: 0.36, hospitalBedsPerThousand: 0.5, lifeExpectancy: 54.6, region: 'Africa' },
  EGY: { capital: 'Cairo', gdpTrillions: 0.4, hospitalBedsPerThousand: 1.4, lifeExpectancy: 71.9, region: 'Africa' },
  VNM: { capital: 'Hanoi', gdpTrillions: 0.43, hospitalBedsPerThousand: 2.6, lifeExpectancy: 75.4, region: 'Asia' },
  BGD: { capital: 'Dhaka', gdpTrillions: 0.45, hospitalBedsPerThousand: 0.8, lifeExpectancy: 72.7, region: 'Asia' },
  PAK: { capital: 'Islamabad', gdpTrillions: 0.34, hospitalBedsPerThousand: 0.6, lifeExpectancy: 67.1, region: 'Asia' },
  PHL: { capital: 'Manila', gdpTrillions: 0.44, hospitalBedsPerThousand: 1.0, lifeExpectancy: 71.2, region: 'Asia' },
  THA: { capital: 'Bangkok', gdpTrillions: 0.51, hospitalBedsPerThousand: 2.1, lifeExpectancy: 78.8, region: 'Asia' },
  SAU: { capital: 'Riyadh', gdpTrillions: 1.1, hospitalBedsPerThousand: 2.2, lifeExpectancy: 75.1, region: 'Asia' },
  CHL: { capital: 'Santiago', gdpTrillions: 0.33, hospitalBedsPerThousand: 2.2, lifeExpectancy: 80.2, region: 'Americas' },
  COL: { capital: 'Bogotá', gdpTrillions: 0.36, hospitalBedsPerThousand: 1.7, lifeExpectancy: 76.9, region: 'Americas' },
  PER: { capital: 'Lima', gdpTrillions: 0.26, hospitalBedsPerThousand: 1.6, lifeExpectancy: 76.7, region: 'Americas' },
  BEL: { capital: 'Brussels', gdpTrillions: 0.62, hospitalBedsPerThousand: 5.6, lifeExpectancy: 81.7, region: 'Europe' },
  SWE: { capital: 'Stockholm', gdpTrillions: 0.6, hospitalBedsPerThousand: 2.1, lifeExpectancy: 82.9, region: 'Europe' },
  NOR: { capital: 'Oslo', gdpTrillions: 0.48, hospitalBedsPerThousand: 3.6, lifeExpectancy: 83.3, region: 'Europe' },
  CHE: { capital: 'Bern', gdpTrillions: 0.88, hospitalBedsPerThousand: 4.5, lifeExpectancy: 83.8, region: 'Europe' },
  PRT: { capital: 'Lisbon', gdpTrillions: 0.27, hospitalBedsPerThousand: 3.4, lifeExpectancy: 82.1, region: 'Europe' },
  AUT: { capital: 'Vienna', gdpTrillions: 0.51, hospitalBedsPerThousand: 7.3, lifeExpectancy: 81.6, region: 'Europe' },
  GRC: { capital: 'Athens', gdpTrillions: 0.24, hospitalBedsPerThousand: 4.2, lifeExpectancy: 81.6, region: 'Europe' },
  NZL: { capital: 'Wellington', gdpTrillions: 0.25, hospitalBedsPerThousand: 2.6, lifeExpectancy: 82.3, region: 'Oceania' },
  SGP: { capital: 'Singapore', gdpTrillions: 0.5, hospitalBedsPerThousand: 2.4, lifeExpectancy: 83.9, region: 'Asia' },
  MYS: { capital: 'Kuala Lumpur', gdpTrillions: 0.4, hospitalBedsPerThousand: 1.9, lifeExpectancy: 76.3, region: 'Asia' },
  QAT: { capital: 'Doha', gdpTrillions: 0.24, hospitalBedsPerThousand: 1.5, lifeExpectancy: 79.3, region: 'Asia' },
  ARE: { capital: 'Abu Dhabi', gdpTrillions: 0.5, hospitalBedsPerThousand: 1.6, lifeExpectancy: 78.0, region: 'Asia' },
  CHN: { capital: 'Beijing', gdpTrillions: 17.7, hospitalBedsPerThousand: 4.3, lifeExpectancy: 77.3, region: 'Asia' },
  IND: { capital: 'New Delhi', gdpTrillions: 3.4, hospitalBedsPerThousand: 1.6, lifeExpectancy: 70.8, region: 'Asia' },
  ZWE: { capital: 'Harare', gdpTrillions: 0.03, hospitalBedsPerThousand: 1.7, lifeExpectancy: 61.5, region: 'Africa' },
  UGA: { capital: 'Kampala', gdpTrillions: 0.05, hospitalBedsPerThousand: 0.5, lifeExpectancy: 63.4, region: 'Africa' },
  KEN: { capital: 'Nairobi', gdpTrillions: 0.11, hospitalBedsPerThousand: 1.4, lifeExpectancy: 66.1, region: 'Africa' },
  GHA: { capital: 'Accra', gdpTrillions: 0.07, hospitalBedsPerThousand: 0.9, lifeExpectancy: 64.1, region: 'Africa' },
  MAR: { capital: 'Rabat', gdpTrillions: 0.14, hospitalBedsPerThousand: 1.1, lifeExpectancy: 74.0, region: 'Africa' },
  TUN: { capital: 'Tunis', gdpTrillions: 0.05, hospitalBedsPerThousand: 2.2, lifeExpectancy: 76.3, region: 'Africa' },
  DZA: { capital: 'Algiers', gdpTrillions: 0.23, hospitalBedsPerThousand: 1.9, lifeExpectancy: 76.7, region: 'Africa' },
  IRQ: { capital: 'Baghdad', gdpTrillions: 0.26, hospitalBedsPerThousand: 1.4, lifeExpectancy: 70.4, region: 'Asia' },
  AFG: { capital: 'Kabul', gdpTrillions: 0.02, hospitalBedsPerThousand: 0.5, lifeExpectancy: 64.5, region: 'Asia' },
  NPL: { capital: 'Kathmandu', gdpTrillions: 0.04, hospitalBedsPerThousand: 0.3, lifeExpectancy: 70.5, region: 'Asia' },
  LKA: { capital: 'Sri Jayawardenepura Kotte', gdpTrillions: 0.08, hospitalBedsPerThousand: 3.6, lifeExpectancy: 76.6, region: 'Asia' },
  BOL: { capital: 'Sucre', gdpTrillions: 0.04, hospitalBedsPerThousand: 1.1, lifeExpectancy: 71.5, region: 'Americas' },
  ECU: { capital: 'Quito', gdpTrillions: 0.11, hospitalBedsPerThousand: 1.5, lifeExpectancy: 77.0, region: 'Americas' },
  VEN: { capital: 'Caracas', gdpTrillions: 0.48, hospitalBedsPerThousand: 0.9, lifeExpectancy: 72.2, region: 'Americas' },
  GTM: { capital: 'Guatemala City', gdpTrillions: 0.1, hospitalBedsPerThousand: 0.6, lifeExpectancy: 74.3, region: 'Americas' },
  HND: { capital: 'Tegucigalpa', gdpTrillions: 0.03, hospitalBedsPerThousand: 0.7, lifeExpectancy: 74.1, region: 'Americas' },
  CRI: { capital: 'San José', gdpTrillions: 0.09, hospitalBedsPerThousand: 1.2, lifeExpectancy: 80.3, region: 'Americas' },
  PAN: { capital: 'Panama City', gdpTrillions: 0.08, hospitalBedsPerThousand: 2.3, lifeExpectancy: 78.4, region: 'Americas' },
  DOM: { capital: 'Santo Domingo', gdpTrillions: 0.12, hospitalBedsPerThousand: 1.6, lifeExpectancy: 74.2, region: 'Americas' },
  CUB: { capital: 'Havana', gdpTrillions: 0.1, hospitalBedsPerThousand: 5.2, lifeExpectancy: 78.8, region: 'Americas' },
  HTI: { capital: 'Port-au-Prince', gdpTrillions: 0.02, hospitalBedsPerThousand: 0.7, lifeExpectancy: 64.1, region: 'Americas' },
  PRY: { capital: 'Asunción', gdpTrillions: 0.04, hospitalBedsPerThousand: 1.3, lifeExpectancy: 74.3, region: 'Americas' },
  URY: { capital: 'Montevideo', gdpTrillions: 0.07, hospitalBedsPerThousand: 3.0, lifeExpectancy: 77.9, region: 'Americas' },
  ROU: { capital: 'Bucharest', gdpTrillions: 0.35, hospitalBedsPerThousand: 7.0, lifeExpectancy: 75.3, region: 'Europe' },
  HUN: { capital: 'Budapest', gdpTrillions: 0.2, hospitalBedsPerThousand: 7.1, lifeExpectancy: 75.6, region: 'Europe' },
  CZE: { capital: 'Prague', gdpTrillions: 0.3, hospitalBedsPerThousand: 6.6, lifeExpectancy: 78.6, region: 'Europe' },
  SVK: { capital: 'Bratislava', gdpTrillions: 0.13, hospitalBedsPerThousand: 5.8, lifeExpectancy: 77.3, region: 'Europe' },
  HRV: { capital: 'Zagreb', gdpTrillions: 0.08, hospitalBedsPerThousand: 6.1, lifeExpectancy: 78.1, region: 'Europe' },
  SRB: { capital: 'Belgrade', gdpTrillions: 0.07, hospitalBedsPerThousand: 5.6, lifeExpectancy: 75.3, region: 'Europe' },
  BGR: { capital: 'Sofia', gdpTrillions: 0.1, hospitalBedsPerThousand: 7.5, lifeExpectancy: 74.8, region: 'Europe' },
  DNK: { capital: 'Copenhagen', gdpTrillions: 0.4, hospitalBedsPerThousand: 2.6, lifeExpectancy: 81.5, region: 'Europe' },
  FIN: { capital: 'Helsinki', gdpTrillions: 0.3, hospitalBedsPerThousand: 3.3, lifeExpectancy: 81.7, region: 'Europe' },
  IRL: { capital: 'Dublin', gdpTrillions: 0.5, hospitalBedsPerThousand: 2.9, lifeExpectancy: 82.6, region: 'Europe' },
  HKG: { capital: 'Hong Kong', gdpTrillions: 0.36, hospitalBedsPerThousand: 4.0, lifeExpectancy: 85.3, region: 'Asia' },
  TWN: { capital: 'Taipei', gdpTrillions: 0.79, hospitalBedsPerThousand: 3.3, lifeExpectancy: 80.9, region: 'Asia' },
  MMR: { capital: 'Naypyidaw', gdpTrillions: 0.06, hospitalBedsPerThousand: 1.0, lifeExpectancy: 67.1, region: 'Asia' },
  KHM: { capital: 'Phnom Penh', gdpTrillions: 0.03, hospitalBedsPerThousand: 1.9, lifeExpectancy: 69.6, region: 'Asia' },
  LAO: { capital: 'Vientiane', gdpTrillions: 0.02, hospitalBedsPerThousand: 1.5, lifeExpectancy: 67.9, region: 'Asia' },
  FJI: { capital: 'Suva', gdpTrillions: 0.005, hospitalBedsPerThousand: 2.9, lifeExpectancy: 67.4, region: 'Oceania' },
}

export function demographicsFor(iso3: string | null): Demographics {
  if (!iso3) return EMPTY_DEMOGRAPHICS
  return DEMOGRAPHICS[iso3.toUpperCase()] ?? EMPTY_DEMOGRAPHICS
}

const EMPTY_DEMOGRAPHICS: Demographics = {
  capital: null,
  gdpTrillions: null,
  hospitalBedsPerThousand: null,
  lifeExpectancy: null,
  region: null,
}
