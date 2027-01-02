/**
 * «Liste einfügen» (Noah «1a» 01.01.2027, Paket 2): the parts of a setup come in as one pasted list, one part per line, as you wrote them
 * next to the video. A line may hold the name, the bag and the weight in any order of the extras:
 *
 *   Lenkertasche:                  a line that ends with «:» (or starts with #) names the bag of the lines below it
 *   Powerbank 240 g                name and weight
 *   Zelt; Satteltasche; 850 g      name; bag; weight (separated by ; | or a tab)
 *   - Kocher, 1,2 kg               bullets and numbers at the start are dropped; kg is taken as 1000 g
 *
 * The area of «Bestes Material» is taken from a piece in Material with the same name, else left empty. Pure.
 * Tested in tests/rennsetup-mehr.test.js.
 */
import { fold } from '../gearimport.js';
import { bereichOfCategory } from '../bestes/bereiche.js';

const WEIGHT = /(\d+(?:[.,]\d+)?)\s*(kg|g)\b/gi;
const BULLET = /^\s*(?:[-*•·–]|\d+[.)])\s+/;

function weightOf(text) {
  let last = null;
  for (const m of text.matchAll(WEIGHT)) last = m;
  if (!last) return { g: null, rest: text };
  const n = Number(last[1].replace(',', '.'));
  const g = Math.round(last[2].toLowerCase() === 'kg' ? n * 1000 : n);
  return { g: g > 0 ? g : null, rest: (text.slice(0, last.index) + text.slice(last.index + last[0].length)).trim() };
}

/** text → { rows: [{ name, bag, g, area }], bags: [name] }. `items`: the pieces of Material (for the area). */
export function parseListe(text, items = []) {
  const rows = [];
  let bag = '';
  for (const raw of `${text ?? ''}`.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const head = line.match(/^#+\s*(.+?)\s*:?$/) ?? (line.endsWith(':') && !WEIGHT.test(line) ? line.match(/^(.+?):$/) : null);
    WEIGHT.lastIndex = 0;
    if (head) {
      bag = head[1].trim().slice(0, 40);
      continue;
    }
    const { g, rest } = weightOf(line.replace(BULLET, ''));
    const bits = rest.split(/\s*[;|\t]\s*|\s+[–-]\s+|,\s+(?=\D)/).map((x) => x.replace(/^[,:;\s]+|[,:;\s]+$/g, '')).filter(Boolean);
    const name = (bits[0] ?? '').slice(0, 80);
    if (!name) continue;
    const mine = items.find((i) => fold(i.name) === fold(name));
    rows.push({ name, bag: (bits[1] ?? bag).slice(0, 40), g, area: (mine && bereichOfCategory(mine.category)) || '' });
  }
  return { rows, bags: [...new Set(rows.map((r) => r.bag).filter(Boolean))] };
}
