/**
 * «Packvorlagen auffindbar» Schritt 5 (Noah «Ja, so umsetzen» 19.12.2026): «Vorlage», «Set» and «Baustein» find the reusable packing list
 * in one order: first the page Vorlagen, then «Neue Vorlage», then Bausteine (and Automatik, where the blocks' rules live). Hits that only
 * share the word but mean something else (the note templates under Woche › Notizen, the templates of the input bar, the part templates of
 * bike care, the tennis flyer, meditation) go away for these bare words; a search with a second word («Notiz Vorlage») still finds them.
 * Pure (no database, no screen); tested in tests/vorlagenfamilie.test.js. Titles are English keys for t().
 */
import { fold } from '../search.js';

/** The pages of the family, by address. `sub` is the place it is shown under. */
export const FAMILY = {
  templates: { id: 'templates', title: 'Templates', href: '#/pack/templates' },
  newTemplate: { id: 'tpl-new', title: 'New template', sub: 'Templates', href: '#/pack/templates/new' },
  blocks: { id: 'blocks', title: 'Building blocks', sub: 'Templates|tab', href: '#/blocks' },
  auto: { id: 'auto', title: 'Automatic|tab', sub: 'Templates|tab', href: '#/blocks/automatik' },
};

/** The words (folded, one word alone) and the order of the family they ask for. */
const ORDERS = [
  { words: ['vorlage', 'vorlagen', 'template', 'templates', 'set', 'sets', 'packset', 'packsets', 'packvorlage', 'packvorlagen', 'tourvorlage', 'tourvorlagen'], order: ['templates', 'newTemplate', 'blocks', 'auto'] },
  // «Der genaue Name gewinnt» (12.12.2026): «Baustein» names the page Bausteine, so it stays first; then the rest of the family
  { words: ['baustein', 'bausteine', 'block', 'blocks'], order: ['blocks', 'auto', 'templates', 'newTemplate'] },
  { words: ['automatik', 'automatic', 'regel', 'regeln', 'rule', 'rules'], order: ['auto', 'blocks'] },
];

/** The functions that say «Vorlage» but are no packing list. */
export const NOT_PACK = ['f.noteforms', 'f.noteformats', 'f.inputtemplates', 'f.parttemplate', 'f.tennisflyer', 'f.medopen'];

/** The order of the family the search asks for, or null (more than one word, or another word). */
export function familyOf(q) {
  const words = fold(q).trim().split(/\s+/).filter(Boolean);
  if (words.length !== 1) return null;
  return ORDERS.find((o) => o.words.includes(words[0]))?.order ?? null;
}

const path = (h) => String(h ?? '').split('?')[0];

/**
 * The page rows of a search, with the family first in its order. A missing family row is added (title through `tr`); the other rows stay
 * after it only when their name holds the word (a mention in the words of a page, like «Meditation · mehr» for «Vorlagen», goes).
 * The rule words («Regel») keep every other row: they are not about templates.
 */
export function familyPages(rows, q, tr = (s) => s) {
  const order = familyOf(q);
  if (!order) return rows;
  const byPath = new Map();
  for (const r of rows) if (r.href && !byPath.has(path(r.href))) byPath.set(path(r.href), r); // the first row of an address (Vorlagen before «Vorlagen · Mitnehmen»)
  const lead = order.map((k) => {
    const f = FAMILY[k];
    const have = byPath.get(f.href);
    return have ?? { id: f.id, title: tr(f.title), sub: f.sub ? tr(f.sub) : '', href: f.href, action: null };
  });
  const taken = new Set(lead.map((r) => r.href)); // the same page under another chip (Vorlagen from «Mitnehmen») stays, after the family
  const word = fold(q).trim();
  const keepAll = order[0] === 'auto';
  const rest = rows.filter((r) => !taken.has(r.href) && (keepAll || fold(r.title).includes(word.replace(/s$/, ''))));
  return [...lead, ...rest];
}

/** The functions of a search (the catalogue, or the rows under «Ich» with `idOf`) without those that only share the word «Vorlage» (for the bare family words). */
export function familyFeatures(rows, q, idOf = (r) => r.featureId) {
  const order = familyOf(q);
  if (!order || order[0] === 'auto') return rows;
  return rows.filter((r) => !NOT_PACK.includes(idOf(r)));
}
