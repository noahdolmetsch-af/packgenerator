/**
 * «Englisch in der deutschen App» (Klicktest Tour-Reise 4.2, Noah «a) Einmal pro Gruppe + Auf Deutsch» 22.12.2026):
 * the tips from imported lists (Excel, source «Hope 1000 (2025)») are English and stood under every row they belong to,
 * three times the same sentence. Now the same tip is one line under the bag with its source and the things it is for,
 * and a button translates it on the device (Chrome's own translator, free, nothing leaves the phone) and saves it.
 * Pure: the tips and the bag in, the groups out.
 */

const EN = new Set('the and to for with too must never only every instead bring carry buy eat use not before after more less much of in on at is are it your you be do dont no one two three each all any'.split(' '));
const DE = new Set('der die das und mit für nicht ein eine einen zu bei im den dem ist sind auch nur immer nie kein mehr weniger oder von auf nach vor als wenn dass ohne statt viel zuviel'.split(' '));

/** A tip that is written in English (a few common words are enough; short texts count as German). */
export function looksEnglish(text) {
  const words = String(text ?? '').toLowerCase().match(/[a-zäöüéè']+/g) ?? [];
  if (words.length < 4) return false;
  const en = words.filter((w) => EN.has(w.replace(/'/g, ''))).length;
  const de = words.filter((w) => DE.has(w)).length;
  return en >= 2 && en > de;
}

/** «Hope 1000 (2025); Hope 1000 (2026)» → «Hope 1000 · 2025, 2026»; a source without a year stays as it is. */
export function sourceText(source) {
  const parts = String(source ?? '').split(/;\s*/).map((s) => s.trim()).filter(Boolean);
  const byName = new Map();
  for (const p of parts) {
    const m = p.match(/^(.*?)\s*\((\d{4})\)$/);
    const name = m ? m[1] : p;
    const years = byName.get(name) ?? [];
    if (m && !years.includes(m[2])) years.push(m[2]);
    byName.set(name, years);
  }
  return [...byName].map(([n, ys]) => (ys.length ? `${n} · ${ys.sort().join(', ')}` : n)).join(' · ');
}

/**
 * The tips of one bag that are better said once: the same tip on two or more rows, or an English tip that was not translated yet.
 * badges: { [itemId]: [{ key: 'tip', text, rule, source, ruleDe }] } (packBadges); returns
 * [{ rule, text, source, itemIds, names, english }] in the order of the first row.
 */
export function tipGroups(entries, badges, nameOf) {
  const by = new Map();
  for (const e of entries ?? []) {
    const b = (badges?.[e.itemId] ?? []).find((x) => x.key === 'tip');
    if (!b) continue;
    const key = b.rule ?? b.text;
    const g = by.get(key) ?? { rule: key, text: b.text, source: b.source ?? '', itemIds: [], names: [], english: !b.ruleDe && looksEnglish(key) };
    g.itemIds.push(e.itemId);
    g.names.push(nameOf(e.itemId));
    by.set(key, g);
  }
  return [...by.values()].filter((g) => g.itemIds.length >= 2 || g.english);
}
