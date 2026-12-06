/**
 * «Kursblick» Neue Titel entdecken (Noah 30.11.2026 «ETFs, Metalle, Rohstoffe, Tech»): suggestions by kind that the
 * person can add to the Märkte list with one tap. Pure, tested in tests/kurse-entdecken.test.js. The symbols are Yahoo's
 * (like the standard list in maerkte.js); the app cannot check a price here, a title without a price says so in its row.
 * Everything is a suggestion: an added title can be renamed, moved and deleted like any other. No advice, only a start.
 *
 * `name` is a proper name (company, fund) or has `std`, the English text for t(). `gruppe` is the group of the standard
 * list the title goes to (it goes to «No group» when the person has deleted that group).
 */

/** The kinds the person can discover. `name` is the English text for t(). */
export const ENTDECKEN_ARTEN = [
  { key: 'etf', name: 'ETFs|kurs' },
  { key: 'metall', name: 'Metals|kurs' },
  { key: 'rohstoff', name: 'Raw materials|kurs' },
  { key: 'tech', name: 'Tech|kurs' },
];

export const ENTDECKEN = {
  etf: [
    { name: 'iShares Core S&P 500', symbol: 'CSSPX.SW', art: 'fund', gruppe: 'fonds' },
    { name: 'iShares NASDAQ 100', symbol: 'CSNDX.SW', art: 'fund', gruppe: 'fonds' },
    { name: 'iShares Emerging Markets IMI', symbol: 'EIMI.SW', art: 'fund', gruppe: 'fonds' },
    { name: 'Vanguard Total World', symbol: 'VT', art: 'fund', gruppe: 'fonds' },
    { name: 'Vanguard S&P 500', symbol: 'VOO', art: 'fund', gruppe: 'fonds' },
    { name: 'Invesco QQQ', symbol: 'QQQ', art: 'fund', gruppe: 'fonds' },
  ],
  metall: [
    { std: 'Gold (ETF)|kurs', symbol: 'GLD', art: 'fund', gruppe: 'metalle' },
    { std: 'Silver miners (ETF)|kurs', symbol: 'SIL', art: 'fund', gruppe: 'metalle' },
    { std: 'Copper miners (ETF)|kurs', symbol: 'COPX', art: 'fund', gruppe: 'metalle' },
    { std: 'Platinum (ETF)|kurs', symbol: 'PPLT', art: 'fund', gruppe: 'metalle' },
    { std: 'Palladium (ETF)|kurs', symbol: 'PALL', art: 'fund', gruppe: 'metalle' },
    { std: 'Aluminium|kurs', symbol: 'ALI=F', art: 'metal', gruppe: 'metalle' },
  ],
  rohstoff: [
    { std: 'Oil (Brent)|kurs', symbol: 'BZ=F', art: 'metal', gruppe: 'metalle' },
    { std: 'Natural gas|kurs', symbol: 'NG=F', art: 'metal', gruppe: 'metalle' },
    { std: 'Wheat|kurs', symbol: 'ZW=F', art: 'metal', gruppe: 'metalle' },
    { std: 'Corn|kurs', symbol: 'ZC=F', art: 'metal', gruppe: 'metalle' },
    { std: 'Sugar|kurs', symbol: 'SB=F', art: 'metal', gruppe: 'metalle' },
    { std: 'Cotton|kurs', symbol: 'CT=F', art: 'metal', gruppe: 'metalle' },
  ],
  tech: [
    { name: 'Apple', symbol: 'AAPL', art: 'share', gruppe: 'aktien' },
    { name: 'Microsoft', symbol: 'MSFT', art: 'share', gruppe: 'aktien' },
    { name: 'Nvidia', symbol: 'NVDA', art: 'share', gruppe: 'aktien' },
    { name: 'Alphabet', symbol: 'GOOGL', art: 'share', gruppe: 'aktien' },
    { name: 'Amazon', symbol: 'AMZN', art: 'share', gruppe: 'aktien' },
    { name: 'Logitech', symbol: 'LOGN.SW', art: 'share', gruppe: 'aktien' },
    { name: 'Temenos', symbol: 'TEMN.SW', art: 'share', gruppe: 'aktien' },
    { name: 'ASML', symbol: 'ASML.AS', art: 'share', gruppe: 'aktien' },
  ],
};

/** The suggestions of one kind that the person does not follow yet (by symbol), in the order above. */
export function nochNicht(state, kind) {
  const have = new Set((state?.titel ?? []).map((x) => x.symbol));
  return (ENTDECKEN[kind] ?? []).filter((x) => !have.has(x.symbol));
}

/** How many suggestions of each kind are left: { etf: 3, … }. */
export const uebrig = (state) => Object.fromEntries(ENTDECKEN_ARTEN.map((a) => [a.key, nochNicht(state, a.key).length]));
