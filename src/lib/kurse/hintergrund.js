/**
 * «Kursblick» Hintergrund (Noah «2a» 19.12.2026: feste kurze Texte und Links pro Titel; Ideen 1 und 2 des Befunds
 * «Kursblick mit vielen neuen Ideen ausbauen»): what a title is, what often moves its price, where to read on, and one
 * thing the app sees in the person's own prices. Every text is written once by hand and lives here; nothing is written by
 * an AI at run time, nothing is a forecast or advice. English keys, German in i18n/de/kursblick-hintergrund.js.
 * Pure; tested in tests/kurse-hintergrund.test.js.
 */
import { backBy } from './rechnen.js';

const ESTV = { name: 'ESTV: list of prices for taxes (ICTax)', href: 'https://www.estv.admin.ch/de/kurslisten-ictax' };
const SNB = { name: 'SNB: decisions', href: 'https://www.snb.ch/de/the-snb/mandates-goals/monetary-policy/decisions' };
const FED = { name: 'Fed: rate decisions', href: 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm' };
const ECB = { name: 'ECB', href: 'https://www.ecb.europa.eu' };
const SIX = { name: 'SIX', href: 'https://www.six-group.com' };
const MSCI = { name: 'MSCI', href: 'https://www.msci.com' };
const JUSTETF = { name: 'justETF', href: 'https://www.justetf.com' };

/** The text of one kind of title, used when a title has no text of its own (every share of «Ideen», a fund the person added). */
export const ART_TEXT = {
  share: {
    was: 'A share is a small part of a firm. Its price follows what people expect of the firm’s profits.',
    bewegt: ['Results and outlook of the firm', 'Interest rates', 'Exchange rate to the franc', 'Mood on the markets'],
    links: [ESTV],
  },
  fund: {
    was: 'A fund or ETF holds many titles at once, mostly after an index. Its price moves with the titles in it; the yearly cost (TER) is taken from it.',
    bewegt: ['The titles in it', 'Exchange rate to the franc', 'Mood on the markets'],
    links: [JUSTETF, ESTV],
  },
  crypto: {
    was: 'A digital currency without a state or a bank behind it. Its price moves a lot more than shares.',
    bewegt: ['Demand and news', 'Interest rates', 'Rules of the states'],
    links: [],
  },
  metal: {
    was: 'A raw material, priced as a futures contract in dollars. Kursblick shows the price in the currency of the market.',
    bewegt: ['Supply and demand', 'Dollar stronger or weaker', 'Weather, harvests and wars'],
    links: [],
  },
  money: {
    was: 'The price of one unit of a foreign currency in francs.',
    bewegt: ['Interest rates of both central banks', 'Crises: the franc counts as a safe place', 'Interventions of the SNB'],
    links: [SNB],
  },
};

/** Titles with a text of their own: `gold`, `smi` and the Yahoo symbols of the suggestions. */
export const HINTERGRUND = {
  gold: {
    was: 'Gold pays no interest and no dividend. Its price is made in London and New York in dollars per ounce; Kursblick turns it into francs per kilogram.',
    bewegt: ['Dollar stronger: gold often weaker', 'Real interest low: gold often stronger', 'Crises and uncertainty', 'Purchases of central banks'],
    links: [{ name: 'World Gold Council', href: 'https://www.gold.org' }, { name: 'LBMA', href: 'https://www.lbma.org.uk' }, SNB],
  },
  smi: {
    was: 'The SMI holds the 20 largest Swiss firms, weighted by their size. Nestlé, Novartis and Roche make up a large part of it.',
    bewegt: ['Results of the large firms', 'Strong franc: harder for exporters', 'Interest rates of the SNB'],
    links: [SIX, SNB],
  },
  'SREN.SW': {
    was: 'Swiss Re insures insurers against large damage (storms, earthquakes, pandemics). Its profits depend on how many such events happen in a year.',
    bewegt: ['Natural disasters', 'Interest rates', 'Results and outlook of the firm'],
    links: [SIX, ESTV],
  },
  'NESN.SW': {
    was: 'Nestlé is the largest food firm of the world (coffee, pet food, water). It sells most of it outside Switzerland.',
    bewegt: ['Costs of raw materials (coffee, cocoa)', 'Strong franc: harder for exporters', 'Results and outlook of the firm'],
    links: [SIX, ESTV],
  },
  'NOVN.SW': {
    was: 'Novartis makes medicines. Its price depends a lot on new medicines and on patents that run out.',
    bewegt: ['New medicines and studies', 'Patents that run out', 'Prices of medicines in the USA'],
    links: [SIX, ESTV],
  },
  'RO.SW': {
    was: 'Roche makes medicines and tests for doctors and labs. Its price depends a lot on new medicines and studies.',
    bewegt: ['New medicines and studies', 'Patents that run out', 'Prices of medicines in the USA'],
    links: [SIX, ESTV],
  },
  'SCHN.SW': {
    was: 'Schindler builds lifts and escalators and services them for years after.',
    bewegt: ['Building in China and Europe', 'Results and outlook of the firm'],
    links: [SIX, ESTV],
  },
  'ABBN.SW': {
    was: 'ABB makes parts for power grids, motors and robots for industry.',
    bewegt: ['Power grids and electric cars', 'Industry worldwide', 'Results and outlook of the firm'],
    links: [SIX, ESTV],
  },
  'HOLN.SW': {
    was: 'Holcim makes cement and other building materials in many countries.',
    bewegt: ['Building worldwide', 'Energy prices', 'Results and outlook of the firm'],
    links: [SIX, ESTV],
  },
  'SI=F': {
    was: 'Silver is half precious metal, half raw material for industry (solar panels, electronics). Its price moves more than the price of gold.',
    bewegt: ['Demand of industry', 'Price of gold', 'Dollar stronger or weaker'],
    links: [{ name: 'The Silver Institute', href: 'https://www.silverinstitute.org' }],
  },
  'PL=F': {
    was: 'Most platinum comes from South Africa; a large part goes into the exhaust cleaners of diesel cars.',
    bewegt: ['Car industry', 'Mining in South Africa'],
    links: [{ name: 'World Platinum Investment Council', href: 'https://platinuminvestment.com' }],
  },
  'PA=F': {
    was: 'Palladium comes mostly from Russia and South Africa and goes into the exhaust cleaners of petrol cars.',
    bewegt: ['Car industry', 'Supply from Russia'],
    links: [],
  },
  'HG=F': {
    was: 'Copper is in every cable and motor. Its price is often read as a sign of how the world economy is doing.',
    bewegt: ['Building and industry in China', 'Power grids and electric cars'],
    links: [{ name: 'International Copper Study Group', href: 'https://icsg.org' }],
  },
  'CL=F': {
    was: 'WTI is the American oil price in dollars per barrel (159 litres).',
    bewegt: ['Decisions of the oil countries (OPEC+)', 'Wars and crises', 'World economy'],
    links: [{ name: 'IEA', href: 'https://www.iea.org' }],
  },
  'KC=F': {
    was: 'The price of Arabica coffee in New York, in US cents per pound.',
    bewegt: ['Harvests in Brazil and Vietnam', 'Weather and frost', 'Dollar stronger or weaker'],
    links: [{ name: 'International Coffee Organization', href: 'https://www.ico.org' }],
  },
  'CC=F': {
    was: 'The price of cocoa in New York in dollars per tonne. Most cocoa grows in Ivory Coast and Ghana.',
    bewegt: ['Harvests in West Africa', 'Weather and plant diseases'],
    links: [{ name: 'ICCO', href: 'https://www.icco.org' }],
  },
  URA: {
    was: 'An ETF of firms that mine and process uranium, the fuel of nuclear power plants.',
    bewegt: ['New and closed nuclear power plants', 'Price of uranium'],
    links: [{ name: 'World Nuclear Association', href: 'https://world-nuclear.org' }],
  },
  GDX: {
    was: 'An ETF of firms that mine gold. It usually moves like gold, but more strongly.',
    bewegt: ['Price of gold', 'Costs of the mines (energy, wages)'],
    links: [{ name: 'World Gold Council', href: 'https://www.gold.org' }],
  },
  'EURCHF=X': {
    was: 'What one euro costs in francs.',
    bewegt: ['Interest rates of the SNB and the ECB', 'Crises: the franc counts as a safe place', 'Interventions of the SNB'],
    links: [SNB, ECB],
  },
  'USDCHF=X': {
    was: 'What one US dollar costs in francs. It changes every price in dollars when you count it in francs (gold, US shares).',
    bewegt: ['Interest rates of the SNB and the Fed', 'Crises: the franc counts as a safe place'],
    links: [SNB, FED],
  },
  'GBPCHF=X': {
    was: 'What one British pound costs in francs.',
    bewegt: ['Interest rates of the SNB and the Bank of England', 'Politics in Britain'],
    links: [SNB],
  },
  'BTC-USD': {
    was: 'Bitcoin is the first and largest digital currency; there will never be more than 21 million. Its price is in dollars and moves a lot.',
    bewegt: ['Demand and news', 'Interest rates', 'Rules of the states'],
    links: [{ name: 'bitcoin.org', href: 'https://bitcoin.org' }],
  },
  'ETH-USD': {
    was: 'Ether is the currency of the Ethereum network, on which other programs and tokens run. Its price is in dollars and moves a lot.',
    bewegt: ['Use of the network', 'Price of Bitcoin', 'Rules of the states'],
    links: [{ name: 'ethereum.org', href: 'https://ethereum.org' }],
  },
  'CSSMI.SW': {
    was: 'An ETF that holds the 20 titles of the SMI, so it moves like the SMI.',
    bewegt: ['Results of the large Swiss firms', 'Strong franc: harder for exporters'],
    links: [SIX, JUSTETF, ESTV],
  },
  'CHSPI.SW': {
    was: 'An ETF of the SPI, about 200 Swiss firms, the small ones included.',
    bewegt: ['Results of the Swiss firms', 'Interest rates of the SNB'],
    links: [SIX, JUSTETF, ESTV],
  },
  'VWRL.SW': {
    was: 'An ETF of several thousand firms of the whole world, emerging countries included. About two thirds of it are US firms.',
    bewegt: ['World economy', 'Large US firms', 'Dollar stronger or weaker'],
    links: [JUSTETF, ESTV],
  },
  'SWDA.SW': {
    was: 'An ETF of the MSCI World: about 1400 large firms of the industrial countries, about two thirds from the USA.',
    bewegt: ['World economy', 'Large US firms', 'Dollar stronger or weaker'],
    links: [MSCI, JUSTETF, ESTV],
  },
};

/** The page of a symbol at Yahoo, where Kursblick gets its prices. */
export const yahooLink = (symbol) => ({ name: 'Yahoo Finance', href: `https://finance.yahoo.com/quote/${encodeURIComponent(symbol)}/` });

/**
 * The background of one title: its own text, else the text of its kind; the links, the Yahoo page last (not for gold and
 * the SMI, whose prices come from elsewhere). in: { id: 'gold' | 'smi' | …, symbol, art } → { was, bewegt, links } | null
 */
export function hintergrund({ id, symbol, art } = {}) {
  const own = HINTERGRUND[id] ?? (symbol ? HINTERGRUND[symbol] : null);
  const base = own ?? ART_TEXT[art] ?? null;
  if (!base) return symbol ? { was: '', bewegt: [], links: [yahooLink(symbol)] } : null;
  const links = [...base.links];
  if (symbol) links.push(yahooLink(symbol));
  return { was: base.was, bewegt: [...base.bewegt], links };
}

/** The close of every day as a map, and the change in % from one close to the next of the days both series have. */
function wechsel(a, b) {
  const mb = new Map(b.map((p) => [p[0], p[1]]));
  const out = [];
  let prev = null;
  for (const [day, va] of a) {
    const vb = mb.get(day);
    if (vb == null || !(va > 0) || !(vb > 0)) continue;
    if (prev) out.push({ day, a: (va / prev.va - 1) * 100, b: (vb / prev.vb - 1) * 100 });
    prev = { va, vb };
  }
  return out;
}

/**
 * «Bei dir zu sehen» (Idee 2): on the days of the last 12 months on which the reference moved more than `schwelle` %
 * (up or down), how often the title went the same way. Only an observation of the past, no forecast.
 * in: points [[day, close]] of the title and of the reference → { n, gleich, von } | null (fewer than `min` such days)
 */
export function gemeinsam(points, ref, { schwelle = 1, min = 5 } = {}) {
  if (!(points?.length > 2) || !(ref?.length > 2)) return null;
  const all = wechsel(points, ref);
  if (!all.length) return null;
  const von = backBy(all[all.length - 1].day, { n: 12, unit: 'm' });
  const tage = all.filter((x) => x.day > von && Math.abs(x.b) > schwelle);
  if (tage.length < min) return null;
  const gleich = tage.filter((x) => (x.a > 0 && x.b > 0) || (x.a < 0 && x.b < 0)).length;
  return { n: tage.length, gleich, von };
}
