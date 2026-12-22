/**
 * Klicktest Tour-Reise 4.3: a debrief sentence in «Most often forgotten» («Bizeli zu kalt: wärmere Handschuhe und
 * Fleece-Jacke») is tied to the parts of the wardrobe it names. A part is found when every word of its name is the start of a
 * word of the sentence (so «Handschuhe warm» matches «wärmere handschuhe», but «Wärmepads» does not match «wärmere»). The most specific parts win, at most three.
 * Pure: no database, no text shown here.
 */
const flat = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
// What stands in brackets («Handschuhe warm (Abfahrt)») is a note, not a word of the name.
const words = (s) => flat(String(s ?? '').replace(/\([^)]*\)/g, ' ')).split(' ').filter((w) => w.length >= 3 && !/^\d+$/.test(w));

/** A sentence, not a thing: four words or more. */
export const isSentence = (name) => words(name).length >= 4 || flat(name).split(' ').length >= 4;

/**
 * partsIn(sentence, items, nameOf) → [{ item, words }]: the parts of `items` the sentence names (best first, at most `max`).
 * A part whose words are all contained in a better part is left out («Fleece» next to «Fleece-Jacke»).
 */
export function partsIn(sentence, items, nameOf = (i) => i.name, max = 3) {
  const sw = words(sentence);
  if (sw.length < 3) return [];
  const hit = [];
  for (const item of items ?? []) {
    const iw = words(nameOf(item));
    if (!iw.length) continue;
    if (iw.every((w) => sw.some((s) => s.startsWith(w)))) hit.push({ item, words: iw });
  }
  hit.sort((a, b) => b.words.length - a.words.length);
  const out = [];
  for (const h of hit) {
    if (out.some((o) => h.words.every((w) => o.words.some((x) => x.startsWith(w))))) continue;
    out.push(h);
    if (out.length >= max) break;
  }
  return out;
}

/**
 * What on the list this part could replace: an entry that starts with the same first word («Handschuhe dünn» for
 * «Handschuhe warm») and is not the part itself. → itemId or null.
 */
export function swapSource(part, entries, itemsById, nameOf = (i) => i.name) {
  const first = words(nameOf(part))[0];
  if (!first) return null;
  for (const e of entries ?? []) {
    if (e.itemId === part.id) continue;
    const it = itemsById[e.itemId];
    const w = it ? words(nameOf(it)) : [];
    if (w.length && w[0] === first && (w.length > 1 || words(nameOf(part)).length > 1)) return e.itemId;
  }
  return null;
}
