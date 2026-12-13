/**
 * «Kursblick» Ideen (Noah «1-4a 5b» 13.12.2026): the branches the app suggests to look at, each with a few well-known firms.
 * A start, no advice: every firm can be followed (put into the Märkte list), tried in the example portfolio or ignored,
 * and the person can follow any other firm by its symbol in Märkte. Symbols are Yahoo's («.T» Tokyo, «.HK» Hong Kong,
 * «.KS» Seoul, «.TW» Taipei, «.SW» Zurich, «.AS» Amsterdam, «.DE» Xetra, «.PA» Paris, «.ST» Stockholm).
 * A title the price service does not know shows «no price» instead of a row of numbers; nothing breaks.
 * Names are proper names and stay as they are; the branch names go through t() (`name`, English key).
 * `art`: 'share' or 'fund' (a kind of the Märkte list). `land`: the English name of the country for t().
 */

export const BRANCHEN = [
  {
    key: 'ki',
    name: 'AI and chips',
    titel: [
      { symbol: 'NVDA', name: 'Nvidia', land: 'USA', art: 'share' },
      { symbol: '2330.TW', name: 'TSMC', land: 'Taiwan', art: 'share' },
      { symbol: 'ASML.AS', name: 'ASML', land: 'Netherlands', art: 'share' },
      { symbol: '000660.KS', name: 'SK hynix', land: 'South Korea', art: 'share' },
      { symbol: '8035.T', name: 'Tokyo Electron', land: 'Japan', art: 'share' },
      { symbol: 'AVGO', name: 'Broadcom', land: 'USA', art: 'share' },
    ],
  },
  {
    key: 'asien',
    name: 'Asian tech',
    titel: [
      { symbol: '0700.HK', name: 'Tencent', land: 'Hong Kong', art: 'share' },
      { symbol: '9988.HK', name: 'Alibaba', land: 'Hong Kong', art: 'share' },
      { symbol: '005930.KS', name: 'Samsung', land: 'South Korea', art: 'share' },
      { symbol: '6758.T', name: 'Sony', land: 'Japan', art: 'share' },
      { symbol: '1810.HK', name: 'Xiaomi', land: 'Hong Kong', art: 'share' },
      { symbol: '3690.HK', name: 'Meituan', land: 'Hong Kong', art: 'share' },
    ],
  },
  {
    key: 'cloud',
    name: 'Cloud and software',
    titel: [
      { symbol: 'MSFT', name: 'Microsoft', land: 'USA', art: 'share' },
      { symbol: 'ORCL', name: 'Oracle', land: 'USA', art: 'share' },
      { symbol: 'SAP.DE', name: 'SAP', land: 'Germany', art: 'share' },
      { symbol: 'CRM', name: 'Salesforce', land: 'USA', art: 'share' },
      { symbol: 'NOW', name: 'ServiceNow', land: 'USA', art: 'share' },
      { symbol: 'TEMN.SW', name: 'Temenos', land: 'Switzerland', art: 'share' },
    ],
  },
  {
    key: 'roboter',
    name: 'Robots and automation',
    titel: [
      { symbol: '6954.T', name: 'Fanuc', land: 'Japan', art: 'share' },
      { symbol: '6861.T', name: 'Keyence', land: 'Japan', art: 'share' },
      { symbol: 'ISRG', name: 'Intuitive Surgical', land: 'USA', art: 'share' },
      { symbol: 'ABBN.SW', name: 'ABB', land: 'Switzerland', art: 'share' },
    ],
  },
  {
    key: 'gesund',
    name: 'Health and pharma',
    titel: [
      { symbol: 'NOVN.SW', name: 'Novartis', land: 'Switzerland', art: 'share' },
      { symbol: 'RO.SW', name: 'Roche', land: 'Switzerland', art: 'share' },
      { symbol: 'LONN.SW', name: 'Lonza', land: 'Switzerland', art: 'share' },
      { symbol: 'LLY', name: 'Eli Lilly', land: 'USA', art: 'share' },
      { symbol: 'NVO', name: 'Novo Nordisk', land: 'Denmark', art: 'share' },
    ],
  },
  {
    key: 'energie',
    name: 'Energy and uranium',
    titel: [
      { symbol: 'URA', name: 'Uranium ETF', land: 'USA', art: 'fund' },
      { symbol: 'CCJ', name: 'Cameco', land: 'Canada', art: 'share' },
      { symbol: 'NEE', name: 'NextEra Energy', land: 'USA', art: 'share' },
      { symbol: 'ICLN', name: 'Clean energy ETF', land: 'USA', art: 'fund' },
    ],
  },
  {
    key: 'schweiz',
    name: 'Swiss quality',
    titel: [
      { symbol: 'NESN.SW', name: 'Nestlé', land: 'Switzerland', art: 'share' },
      { symbol: 'SIKA.SW', name: 'Sika', land: 'Switzerland', art: 'share' },
      { symbol: 'GIVN.SW', name: 'Givaudan', land: 'Switzerland', art: 'share' },
      { symbol: 'LOGN.SW', name: 'Logitech', land: 'Switzerland', art: 'share' },
      { symbol: 'SCHN.SW', name: 'Schindler', land: 'Switzerland', art: 'share' },
    ],
  },
  {
    key: 'luxus',
    name: 'Luxury and consumer',
    titel: [
      { symbol: 'MC.PA', name: 'LVMH', land: 'France', art: 'share' },
      { symbol: 'RMS.PA', name: 'Hermès', land: 'France', art: 'share' },
      { symbol: 'CFR.SW', name: 'Richemont', land: 'Switzerland', art: 'share' },
      { symbol: 'UHR.SW', name: 'Swatch', land: 'Switzerland', art: 'share' },
    ],
  },
  {
    key: 'ruestung',
    name: 'Defence and space',
    titel: [
      { symbol: 'RHM.DE', name: 'Rheinmetall', land: 'Germany', art: 'share' },
      { symbol: 'LMT', name: 'Lockheed Martin', land: 'USA', art: 'share' },
      { symbol: 'SAAB-B.ST', name: 'Saab', land: 'Sweden', art: 'share' },
      { symbol: 'RKLB', name: 'Rocket Lab', land: 'USA', art: 'share' },
    ],
  },
  {
    key: 'finanz',
    name: 'Banks and payments',
    titel: [
      { symbol: 'UBSG.SW', name: 'UBS', land: 'Switzerland', art: 'share' },
      { symbol: 'ZURN.SW', name: 'Zurich Insurance', land: 'Switzerland', art: 'share' },
      { symbol: 'V', name: 'Visa', land: 'USA', art: 'share' },
      { symbol: 'JPM', name: 'JPMorgan', land: 'USA', art: 'share' },
    ],
  },
];

export const brancheVon = (key) => BRANCHEN.find((b) => b.key === key) ?? BRANCHEN[0];
export const alleSymbole = () => [...new Set(BRANCHEN.flatMap((b) => b.titel.map((x) => x.symbol)))];
