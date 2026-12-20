/**
 * «Kursblick» Hintergrund (Noah «2a» 19.12.2026, Idee 4 «Geschichte auf der langen Linie»): a few fixed marks of market
 * history that a long line of prices may cross. Written once by hand, never by an AI at run time; every mark has its day,
 * a short name, two sentences and a source to read on. English keys, German in i18n/de/kursblick-hintergrund.js.
 * Pure; tested in tests/kurse-hintergrund.test.js.
 */

const WIKI = 'https://de.wikipedia.org/wiki/';

/** Oldest first. `titel` and `text` go through t(). */
export const EREIGNISSE = [
  {
    tag: '1987-10-19',
    titel: 'Black Monday',
    text: 'Share prices fell worldwide on one day; the Dow Jones lost about 23 %. It was the largest fall on a single day up to then.',
    quelle: 'Wikipedia',
    href: `${WIKI}B%C3%B6rsenkrach`,
  },
  {
    tag: '2000-03-10',
    titel: 'Dot-com bubble bursts',
    text: 'After years of rising prices for internet firms, the Nasdaq reached its high and then fell for more than two years. Tech shares lost most of their value.',
    quelle: 'Wikipedia',
    href: `${WIKI}Dotcom-Blase`,
  },
  {
    tag: '2008-09-15',
    titel: 'Lehman Brothers fails',
    text: 'The bankruptcy of a large US bank turned the crisis of US home loans into a worldwide financial crisis. Shares fell sharply until March 2009, gold held up better.',
    quelle: 'Wikipedia',
    href: `${WIKI}Chronologie_der_Finanzkrise_ab_2007`,
  },
  {
    tag: '2011-09-06',
    titel: 'SNB sets a minimum rate of 1.20 per euro',
    text: 'The franc had become very strong in the euro crisis. The Swiss National Bank promised to buy foreign currency without limit so that one euro costs at least 1.20 francs.',
    quelle: 'Wikipedia',
    href: `${WIKI}Schweizer_Franken`,
  },
  {
    tag: '2015-01-15',
    titel: 'SNB ends the minimum rate (franc shock)',
    text: 'Without warning the Swiss National Bank gave up the minimum rate. The euro fell for a while below one franc, the SMI lost more than 10 % in two days.',
    quelle: 'Wikipedia',
    href: `${WIKI}Schweizer_Franken`,
  },
  {
    tag: '2020-03-16',
    titel: 'Corona: lockdown in Switzerland',
    text: 'The Federal Council closed shops, restaurants and schools. Share prices had fallen sharply within a few weeks and mostly recovered within the same year.',
    quelle: 'Wikipedia',
    href: `${WIKI}COVID-19-Pandemie_in_der_Schweiz`,
  },
  {
    tag: '2022-06-16',
    titel: 'Turn in interest rates',
    text: 'To slow down rising prices, the Swiss National Bank raised its rate for the first time in 15 years, after the US Federal Reserve in March. Shares and bonds fell in the same year.',
    quelle: 'SNB',
    href: 'https://www.snb.ch/de/the-snb/mandates-goals/monetary-policy/decisions',
  },
];

/**
 * The marks that fall inside the drawn days (sorted calendar days of the chart's columns), numbered from 1, each with
 * the column it stands at (the first column on or after its day). An empty list when the line is too short for any.
 */
export function marken(days = []) {
  if (!days?.length) return [];
  const a = days[0];
  const b = days[days.length - 1];
  const out = [];
  for (const e of EREIGNISSE) {
    if (e.tag < a || e.tag > b) continue;
    const at = days.findIndex((d) => d >= e.tag);
    if (at < 0) continue;
    out.push({ ...e, nr: out.length + 1, at });
  }
  return out;
}
