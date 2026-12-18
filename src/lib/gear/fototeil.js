/**
 * «Teil per Foto» (Noah 17.12.2026 «1a 2b 3a 4a 5a»): a new item starts with a photo. The app reads the
 * photo on the device (bar code, printed text) and only SUGGESTS: brand, model, item number, battery size,
 * category. Nothing is set that the person did not see; every field stays editable.
 * Pure functions, tested in tests/fototeil.test.js. The reading itself (BarcodeDetector, tesseract) lives
 * in FotoTeil.svelte, so this file has no browser parts.
 */
import { newItem } from '../gearimport.js';
import { cleanCode, itemsWithCode } from '../tools/barcode.js';
import { suggestValues } from './suggestvalues.js';
import { CATEGORY } from '../gear.js';

/** The photo kept on the item: small (about 600 px, 40 KB), so the backup stays small even with hundreds of items. */
export const ITEM_PHOTO_MAX = 600;
export const ITEM_PHOTO_QUALITY = 0.78;
/** The photo the reading looks at (bigger, so fine print and bar codes stay readable); it is not stored. */
export const READ_MAX = 1600;

/** Brands that are common in bike, outdoor and sport kit. Own brands (from the person's gear) come first. */
export const KNOWN_BRANDS = [
  'Ortlieb', 'Apidura', 'Topeak', 'Garmin', 'Wahoo', 'Petzl', 'Black Diamond', 'Sigma', 'Lezyne', 'Exposure', 'Osprey', 'Patagonia', 'Rapha', 'Assos',
  'Gore', 'Endura', 'Specialized', 'Shimano', 'SRAM', 'Schwalbe', 'Continental', 'Park Tool', 'Anker', 'Sea to Summit', 'Salomon', 'Fenix', 'Silca', 'Decathlon',
  'Vaude', 'Deuter', 'Mammut', 'Arc\'teryx', 'Fjällräven', 'Jack Wolfskin', 'Buff', 'Smartwool', 'Icebreaker', 'Giro', 'POC', 'Oakley', 'Bosch', 'Fitbit', 'Suunto',
  'Coros', 'Polar', 'Cateye', 'Busch & Müller', 'Supernova', 'Knog', 'Blackburn', 'Brooks', 'Pelago', 'Restrap', 'Revelate', 'Tailfin', 'Camelbak', 'Nalgene', 'Esbit', 'MSR',
];

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const norm = (s) => clean(s).toLowerCase();

/** The brands to look for: own brands first (as typed by the person), then the known list, without doubles. */
export function brandList(items = []) {
  const seen = new Set();
  const out = [];
  for (const b of [...items.map((i) => clean(i?.brand)), ...KNOWN_BRANDS]) {
    if (b.length < 2 || seen.has(b.toLowerCase())) continue;
    seen.add(b.toLowerCase());
    out.push(b);
  }
  return out;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * What the printed text says: { brand, model, artNo, mah, weightG } (only what was found).
 * text: the result of the text reading (any case, any line breaks). items: own gear, for own brands.
 * weightG is what is PRINTED (a hint); it is never saved as a weighed weight.
 */
export function readLabel(text, items = []) {
  const raw = String(text ?? '');
  const out = {};
  if (clean(raw).length < 3) return out;
  const lines = raw.split(/\r?\n/).map(clean).filter(Boolean);

  // brand: the longest listed brand that stands as a word in the text
  const brands = brandList(items).sort((a, b) => b.length - a.length);
  for (const b of brands) {
    if (new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(b)}($|[^\\p{L}\\p{N}])`, 'iu').test(raw)) {
      out.brand = b;
      break;
    }
  }

  // model: the rest of the line that carries the brand, else the line below it
  if (out.brand) {
    const re = new RegExp(escapeRe(out.brand), 'i');
    const at = lines.findIndex((l) => re.test(l));
    const rest = at >= 0 ? clean(lines[at].replace(re, '')).replace(/^[-–:·|,.\s]+|[-–:·|,.\s]+$/g, '') : '';
    const cand = rest.length >= 2 ? rest : clean(lines[at + 1] ?? '');
    if (cand.length >= 2 && cand.length <= 40 && !/mah|wh\b|\bkg\b/i.test(cand)) out.model = cand;
  }

  // item number: after «Art.-Nr.», «Item no.», «Ref.», «SKU», «P/N», «Model»
  const art = raw.match(/(?:art\.?\s*-?\s*(?:nr\.?|no\.?)|item\s*(?:no\.?|number|#)|artikel\s*-?\s*nr\.?|\bref\.?|\bsku\b|p\/n|part\s*(?:no\.?|number))\s*[:#.]?\s*([A-Z0-9][A-Z0-9\-./]{2,23})/i);
  if (art) out.artNo = art[1].replace(/[.\-/]+$/, '');

  // battery: «5000 mAh», «3 200 mAh», «3.200 mAh»
  const mah = raw.match(/(\d{1,2}[ .'’]?\d{3}|\d{3,5})\s*mAh/i);
  if (mah) {
    const n = Number(mah[1].replace(/[^0-9]/g, ''));
    if (n >= 100 && n <= 60000) out.mah = n;
  }

  // printed weight: «Gewicht 1,0 kg», «Weight: 280 g», «Net wt 90g»
  const w = raw.match(/(?:gewicht|weight|net\s*wt\.?|poids)\s*[:.]?\s*(\d+(?:[.,]\d+)?)\s*(kg|g)\b/i);
  if (w) {
    const v = Number(w[1].replace(',', '.'));
    const g = Math.round(/kg/i.test(w[2]) ? v * 1000 : v);
    if (g >= 1 && g <= 50000) out.weightG = g;
  }
  return out;
}

/** A bar code in the photo: the first reading, cleaned. hits: what BarcodeDetector.detect gave. */
export const codeOf = (hits) => cleanCode(hits?.find?.((h) => h?.rawValue)?.rawValue ?? '');

/**
 * The category to suggest: { category, why } or null. why: 'brand' (your other items of this brand are
 * mostly in one category), 'name' (own similar item or a typical device), 'text' (the printed text names a typical device).
 */
export function suggestCategory({ name = '', brand = '', text = '' } = {}, items = []) {
  const b = norm(brand);
  if (b) {
    const count = new Map();
    for (const it of items) if (norm(it?.brand) === b && it.category && CATEGORY[it.category]) count.set(it.category, (count.get(it.category) ?? 0) + 1);
    const top = [...count.entries()].sort((x, y) => y[1] - x[1])[0];
    if (top) return { category: top[0], why: 'brand' };
  }
  const s = suggestValues(name, items);
  if (s?.values?.category) return { category: s.values.category, why: 'name' };
  const sText = suggestValues(clean(text).slice(0, 300), items);
  if (sText?.from === 'device' && sText.values?.category) return { category: sText.values.category, why: 'text' };
  return null;
}

const tokens = (s) => norm(s).split(/[^a-zäöüß0-9]+/).filter((w) => w.length >= 3);

/**
 * Things you may own already: the same bar code, else the same brand and model, else the same brand and
 * the same name. → [{ item, why: 'code' | 'model' | 'name' }]. Gone and wished items do not count.
 */
export function findOwned({ code = '', brand = '', model = '', name = '' } = {}, items = []) {
  const live = items.filter((i) => i && i.ownership !== 'gone' && i.ownership !== 'wishlist');
  const out = [];
  const seen = new Set();
  const add = (item, why) => {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      out.push({ item, why });
    }
  };
  if (cleanCode(code)) for (const i of itemsWithCode(live, code)) add(i, 'code');
  const b = norm(brand);
  const m = norm(model);
  if (b && m) for (const i of live) if (norm(i.brand) === b && norm(i.model) === m) add(i, 'model');
  const nameT = tokens(name);
  if (b && nameT.length >= 2) {
    for (const i of live) {
      if (norm(i.brand) !== b) continue;
      const have = new Set(tokens(i.name));
      if (nameT.every((w) => have.has(w))) add(i, 'name');
    }
  }
  return out;
}

/** The suggested name when nothing was typed: brand and model, if both were read. */
export const nameFrom = ({ brand = '', model = '' } = {}) => (clean(brand) && clean(model) ? clean(`${brand} ${model}`) : '');

/**
 * The record to store for a «Teil per Foto». form: { name, brand, model, artNo, category, photo, code, mah }.
 * Needs a name (the only must). Everything else may stay empty, the item shows up under «Angaben fehlen».
 */
export function fotoItem(form, all = [], now = new Date().toISOString()) {
  const name = clean(form?.name);
  if (!name) throw new Error('name missing');
  const base = newItem({ name, category: form.category || '' }, all, now);
  const item = { ...base, brand: clean(form.brand), model: clean(form.model), sources: 'photo' };
  if (clean(form.artNo)) item.artNo = clean(form.artNo);
  if (cleanCode(form.code)) item.barcode = cleanCode(form.code);
  if (form.photo) item.photo = form.photo;
  if (Number(form.mah) > 0) item.mah = Math.round(Number(form.mah));
  return item;
}
