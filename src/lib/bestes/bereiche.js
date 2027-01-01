/**
 * «Bestes Material» (Noah «1a 2a 3a 4a 5a» 01.01.2027, `docs/decisions/rennsetups-bestes-material.md`): the eight areas Noah named
 * (Schlafen, Kochen, Kleider, Taschen, Elektronik, Hygiene, Reparatur, Riding Gear). They are a view on the 15 categories of Material
 * (`STD_CATEGORIES` in `src/lib/gear.js`); nothing is stored twice. «Riding Gear» is what you wear on the bike (ride clothes, shoes),
 * «Kleider» is what you wear off the bike or against rain and cold. Lights belong to Electronics.
 *
 * Pure. The labels are English keys for t(); the German ones are in `src/lib/i18n/de/rennsetups.js`.
 */

/** key, name (t key), cats: the categories of Material it covers, make: the category a new piece gets. */
export const BEREICHE = Object.freeze([
  { key: 'sleep', name: 'Sleeping|bestes', cats: ['sleep'], make: 'sleep' },
  { key: 'cook', name: 'Cooking|bestes', cats: ['cook'], make: 'cook' },
  { key: 'clothes', name: 'Clothes|bestes', cats: ['offbike', 'rain'], make: 'offbike' },
  { key: 'bags', name: 'Bags|bestes', cats: ['bags'], make: 'bags' },
  { key: 'elec', name: 'Electronics|bestes', cats: ['elec', 'light'], make: 'elec' },
  { key: 'hyg', name: 'Hygiene|bestes', cats: ['hyg'], make: 'hyg' },
  { key: 'repair', name: 'Repair|bestes', cats: ['tools', 'bike'], make: 'tools' },
  { key: 'ride', name: 'Riding gear|bestes', cats: ['onbike', 'shoes'], make: 'onbike' },
]);
export const BEREICH = Object.freeze(Object.fromEntries(BEREICHE.map((b) => [b.key, b])));
export const isBereich = (key) => Object.hasOwn(BEREICH, key);

/** The area a category of Material belongs to, or null (food, documents, comfort: no area of the eight). */
export const bereichOfCategory = (cat) => BEREICHE.find((b) => b.cats.includes(cat))?.key ?? null;
/** The category a new piece of this area gets in Material. */
export const categoryOfBereich = (key) => BEREICH[key]?.make ?? 'lux';
