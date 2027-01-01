/**
 * «Meine Werkstatt» (Noah «1a» 01.01.2027): the bike shop is a thing with a phone, a mail and an address, not only a line of text on a
 * visit. The details are kept in the settings record `shops` (a list, so backup and sync carry them); a visit keeps its shop as the name
 * it was written with, and a shop is found by that name (upper and lower case do not matter). A shop that only stands on visits has no
 * record yet: it shows in the list too, and «Change» makes the record.
 */
import { visitTotal } from '../workshop.js';

export const SHOPS_KEY = 'shops';
export const nameKey = (s) => String(s ?? '').trim().toLowerCase();
export const newShopId = () => `shop-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** The saved record of a shop by the name written on a visit; null when there is none. */
export const shopByName = (saved = [], name) => (nameKey(name) ? (saved ?? []).find((s) => nameKey(s.name) === nameKey(name)) ?? null : null);

/**
 * Every shop: the saved ones and the names found on visits → [{ key, name, record (or null), visits, chf, last }],
 * the one with the most visits first. `chf`: what the visits with a price cost in all (visits without a price count 0).
 */
export function shopsOf(saved = [], visits = []) {
  const by = new Map();
  const at = (name) => {
    const k = nameKey(name);
    if (!by.has(k)) by.set(k, { key: k, name: String(name).trim(), record: null, visits: 0, chf: 0, last: '' });
    return by.get(k);
  };
  for (const s of saved ?? []) if (nameKey(s.name)) Object.assign(at(s.name), { record: s, name: String(s.name).trim() });
  for (const v of visits ?? []) {
    if (!nameKey(v.shop)) continue;
    const x = at(v.shop);
    x.visits += 1;
    x.chf += visitTotal(v) ?? 0;
    if (String(v.date ?? '') > x.last) x.last = String(v.date);
  }
  return [...by.values()].sort((a, b) => b.visits - a.visits || a.name.localeCompare(b.name));
}

const digits = (p) => String(p ?? '').replace(/[^\d+]/g, '');
/** `tel:` link of a phone number as typed; '' when there is none. */
export const telHref = (phone) => (digits(phone).length >= 3 ? `tel:${digits(phone)}` : '');
/** `mailto:` link with subject and text (the order); '' without a usable address. */
export const mailHref = (email, subject = '', body = '') => {
  const a = String(email ?? '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a)) return '';
  const q = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join('&');
  return `mailto:${a}${q ? `?${q}` : ''}`;
};
/** A link to the address on a map (OpenStreetMap search); '' without an address. */
export const mapHref = (address) => (String(address ?? '').trim() ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(String(address).trim())}` : '');
