// «Aufräumen» der Vorlagen und Bausteine (Noah «1-5a» 19.12.2026, Packvorlagen auffindbar). The app finds, by general rules
// (never by anyone's names), what makes templates and building blocks hard to read, and offers one step for each:
//   name    a building block that only lives on items (no name of its own, shows its technical key) gets a name
//   drop    such a block for a temperature range with a single item (the weather rules already bring warm or cool
//           clothes), or a block whose name looks like a test (or is one long word), is taken away; the items stay
//   split   a block that holds exactly what two or more other blocks hold is taken away; the templates take those parts
//   merge   two templates of the same area with (almost) the same items become one; trips made from either stay
//   tpldel  a template whose name says «test» is deleted; trips made from it stay
//   tplname a template with a technical name (words joined by «-» or written together) gets a readable one
//   tpldesc a template whose description is English gets a German one made from its frame (days, night, items)
// Items are never deleted. Every step is undone with the snapshot it returns (undoBulk).
import { allSets, isBuiltIn, SETS_KEY } from '../sets.js';
import { isInventory, isOldSetKey } from '../gear.js';
import { STANDARD } from '../blocks2026.js';
import { TEMPLATES_KEY, templateEntries, templateWeight, tplDomain, linkEntries, isLinked } from '../templates.js';
import { domainName } from '../domains.js';
import { sportLabel } from '../sports.js';
import { tplSport } from './kinds.js';
import { nightName } from '../context.js';
import { t, tn, num } from '../i18n.svelte.js';

/** «u-kit-10-20-c-mildes-kit» → «10–20 °C mildes kit»: a readable start for a name (the person can change it). */
export function humanize(key) {
  let s = String(key ?? '').replace(/^u-/, '').replace(/^kit-/, '');
  s = s.replace(/(\d+)-(\d+)-c\b/g, '$1–$2 °C').replace(/\b(uber|über)-(\d+)-c\b/g, 'über $2 °C').replace(/\bunter-(\d+)-c\b/g, 'unter $1 °C');
  s = camel(s.replace(/-+/g, ' ')).replace(/\s+/g, ' ').trim();
  return s ? s[0].toUpperCase() + s.slice(1) : String(key ?? '');
}

/** A range of temperatures in a key or name («10-20-c», «über 25 °C», «unter-4-c»). */
export const isTempRange = (s) => /\d+\s*[-–]\s*\d+\s*-?\s*°?\s*c\b/i.test(String(s ?? '')) || /\b(uber|über|unter)\s*-?\s*\d+\s*-?\s*°?\s*c\b/i.test(String(s ?? ''));

/** A template name made of words joined by «-» («favorites-tested-bikepacking-gear»). */
export const isSlugName = (name) => /^[a-z0-9]+(?:-[a-z0-9]+){2,}$/.test(String(name ?? '').trim());

// the prefix of the app's own test data (tests/e2e fixtures), not part of the name a person gave
const FIXTURE = /^test_data_[a-z]+_\s*/i;
// «DailyTest» → «Daily Test»: words written together
const camel = (s) => s.replace(/([a-zäöü])([A-ZÄÖÜ])/g, '$1 $2');
/** A word of the name starts with «test» (not «tested», «testing»): «Test-Baustein», «DailyTest», «TestVorl47». */
export function looksLikeTest(name) {
  const s = String(name ?? '').trim().replace(FIXTURE, '');
  return !!s && camel(s).toLowerCase().split(/[\s\-–_.,·/]+/).some((w) => w.startsWith('test') && !/^test(ed|ing|er)/.test(w));
}
/** A block name that is one long word without a space or «-» («KITEveryRideInDezember…»): left over from a test. */
const longWord = (name) => {
  const s = String(name ?? '').trim().replace(FIXTURE, '');
  return !/[\s-]/.test(s) && s.length >= 20;
};
/** A technical template name: words joined by «-» or written together («WinterRideWithRain/Snow»). */
export const isTechName = (name) => {
  const s = String(name ?? '').trim().replace(FIXTURE, '');
  return isSlugName(s) || (!/\s/.test(s) && s.length >= 16 && /[a-z][A-Z]/.test(s));
};

const EN = new Set(['the', 'and', 'with', 'for', 'to', 'of', 'up', 'about', 'in', 'on', 'rides', 'ride', 'days', 'day', 'sleeping', 'everyday', 'short', 'long', 'like', 'plus', 'no', 'one', 'as', 'light', 'or', 'weather', 'bags', 'side', 'tent', 'cooking', 'comfort', 'off', 'climbing', 'event', 'race', 'possible', 'outside', 'indoors', 'changeable', 'mid']);
const DE = new Set(['und', 'mit', 'für', 'der', 'die', 'das', 'nicht', 'ein', 'eine', 'bis', 'oder', 'tage', 'tag', 'nacht', 'ohne']);
/** An English text: at least three common English words and fewer German ones. */
export function looksEnglish(text) {
  const words = String(text ?? '').toLowerCase().split(/[^a-zäöüß]+/).filter(Boolean);
  const en = words.filter((w) => EN.has(w)).length;
  const de = words.filter((w) => DE.has(w)).length;
  return en >= 3 && en > de;
}

/** A German description made from the frame of a template: «Bikepacking · 2 Tage · 39 Teile · etwa 6,2 kg · mit Biwak, Licht». Only what is known. */
export function describe(tpl, items = [], setsValue = []) {
  const parts = [];
  const sport = tplSport(tpl);
  parts.push(sport ? sportLabel(sport, t) : t(domainName(tplDomain(tpl))));
  if (tpl?.days != null) parts.push(tn(Math.max(1, Number(tpl.days) || 1), '{n} day', '{n} days'));
  if (tpl?.overnight !== undefined) parts.push(tpl.overnight === 'outdoor' || tpl.overnight === 'lodging' ? t(nightName(tpl)) : t('no night'));
  parts.push(tn(templateEntries(tpl, items, setsValue).length, '{n} item', '{n} items'));
  const { g } = templateWeight(tpl, items, setsValue);
  if (g > 0) parts.push(t('about {kg} kg', { kg: num(Math.round(g / 100) / 10) }));
  const sets = allSets(setsValue);
  const names = (tpl?.blocks ?? []).filter((k) => k !== STANDARD).map((k) => sets.find((x) => x.key === k)?.name).filter(Boolean).slice(0, 3);
  if (names.length) parts.push(t('with {names}', { names: names.join(', ') }));
  return parts.join(' · ');
}

const inv = (items) => items.filter((i) => isInventory(i));
const idsOf = (list) => new Set(list.map((i) => i.id));
const same = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));

/**
 * Everything to tidy, in the order it is best done (blocks first, then templates).
 * → [{ id, kind, … }]; kind and fields as in the head of this file.
 */
export function cleanupFindings({ items = [], setsValue = [], templates = [], trips = [] } = {}) {
  const own = inv(items);
  const sets = allSets(setsValue);
  const known = new Set([...sets.map((s) => s.key), STANDARD]);
  const presets = sets.some((s) => s.preset);
  const out = [];

  // Blocks that only live on items.
  const loose = new Map();
  for (const i of own) for (const k of i.sets ?? []) if (!known.has(k) && !isBuiltIn(k) && !isOldSetKey(k)) loose.set(k, (loose.get(k) ?? 0) + 1);
  for (const [key, n] of [...loose].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (presets && n === 1 && isTempRange(key)) out.push({ id: `drop:${key}`, kind: 'drop', key, name: humanize(key), n, why: 'temp' });
    else out.push({ id: `name:${key}`, kind: 'name', key, name: humanize(key), n });
  }

  // Own blocks: a test, or one that is the sum of others.
  const mine = sets.filter((s) => !s.builtIn && !s.preset);
  const members = new Map(mine.map((s) => [s.key, idsOf(own.filter((i) => i.sets?.includes(s.key)))]));
  for (const s of mine) if (looksLikeTest(s.name) || longWord(s.name)) out.push({ id: `drop:${s.key}`, kind: 'drop', key: s.key, name: s.name, n: members.get(s.key).size, why: 'test' });
  for (const s of mine) {
    const all = members.get(s.key);
    if (all.size < 4 || looksLikeTest(s.name) || longWord(s.name)) continue;
    const parts = mine.filter((p) => p.key !== s.key && members.get(p.key).size && members.get(p.key).size < all.size && [...members.get(p.key)].every((id) => all.has(id)));
    const union = new Set(parts.flatMap((p) => [...members.get(p.key)]));
    if (parts.length >= 2 && same(union, all))
      out.push({ id: `split:${s.key}`, kind: 'split', key: s.key, name: s.name, n: all.size, parts: parts.map((p) => ({ key: p.key, name: p.name })), tpls: templates.filter((x) => isLinked(x) && x.blocks?.includes(s.key)).map((x) => x.id) });
  }

  // Templates.
  const live = templates.filter((x) => !x.archivedAt);
  const used = (x) => trips.filter((tr) => tr.templateId === x.id).length;
  // a test template goes also when it is archived (it still shows under «Archived»)
  const tests = new Set(templates.filter((x) => looksLikeTest(x.name)).map((x) => x.id));
  for (const x of templates) if (tests.has(x.id)) out.push({ id: `tpldel:${x.id}`, kind: 'tpldel', tplId: x.id, name: x.name, trips: used(x) });
  const rest = live.filter((x) => !tests.has(x.id));
  const content = new Map(rest.map((x) => [x.id, new Set(templateEntries(x, items, setsValue).map((e) => e.itemId))]));
  const merged = new Set();
  for (let a = 0; a < rest.length; a++)
    for (let b = a + 1; b < rest.length; b++) {
      const A = rest[a];
      const B = rest[b];
      if (merged.has(A.id) || merged.has(B.id) || tplDomain(A) !== tplDomain(B)) continue;
      const ca = content.get(A.id);
      const cb = content.get(B.id);
      if (!ca.size || !cb.size) continue;
      const inter = [...ca].filter((id) => cb.has(id)).length;
      if (inter / (ca.size + cb.size - inter) < 0.9) continue;
      const [keep, drop] = used(B) > used(A) ? [B, A] : [A, B];
      merged.add(A.id).add(B.id);
      out.push({ id: `merge:${keep.id}:${drop.id}`, kind: 'merge', keepId: keep.id, dropId: drop.id, keepName: keep.name, dropName: drop.name, name: [keep.name, drop.name].sort((p, q) => p.length - q.length)[0], trips: used(drop) });
    }
  for (const x of templates) if (!tests.has(x.id) && isTechName(x.name)) out.push({ id: `tplname:${x.id}`, kind: 'tplname', tplId: x.id, name: x.name, suggested: humanize(x.name) });
  for (const x of rest) if (looksEnglish(x.note)) out.push({ id: `tpldesc:${x.id}`, kind: 'tpldesc', tplId: x.id, name: x.name, note: x.note, suggested: describe(x, items, setsValue) });
  return out;
}

// ——— applying one finding (database) ———

const readSets = async (db) => (await db.settings.get(SETS_KEY)) ?? null;
const readTpls = async (db) => (await db.settings.get(TEMPLATES_KEY)) ?? null;
const nameTakenIn = (value, name, except) => allSets(value).some((s) => s.key !== except && s.name.toLowerCase() === name.toLowerCase());

/**
 * Do one step. name: the name the person typed (name, merge, tplname) or the text (tpldesc).
 * → { snap } for undoBulk, or { error: 'empty' | 'taken' | 'gone' }.
 */
export async function applyFinding(db, f, { name = '' } = {}) {
  const clean = String(name ?? '').trim();
  return db.transaction('rw', db.items, db.settings, db.trips, async () => {
    const setsRec = await readSets(db);
    const tplRec = await readTpls(db);
    const setsValue = setsRec?.value ?? [];
    const list = tplRec?.value ?? [];
    const items = await db.items.toArray();
    const putTpls = (value) => db.settings.put({ ...(tplRec ?? {}), key: TEMPLATES_KEY, value });

    if (f.kind === 'name') {
      if (!clean) return { error: 'empty' };
      if (nameTakenIn(setsValue, clean, f.key)) return { error: 'taken' };
      await db.settings.put({ key: SETS_KEY, value: [...setsValue.filter((s) => s.key !== f.key), { key: f.key, name: clean }] });
      return { snap: { sets: setsRec } };
    }
    if (f.kind === 'drop' || f.kind === 'split') {
      const carry = items.filter((i) => i.sets?.includes(f.key));
      const now = new Date().toISOString();
      // the templates holding the block keep exactly their items (split: with the part blocks instead)
      const parts = f.kind === 'split' ? (f.parts ?? []).map((p) => p.key) : [];
      const nextTpls = list.map((x) => {
        if (!isLinked(x) || !x.blocks?.includes(f.key)) return x;
        const keep = templateEntries(x, items, setsValue);
        const { [f.key]: _, ...without } = x.without ?? {};
        const blocks = [...new Set(x.blocks.flatMap((k) => (k === f.key ? parts : [k])))];
        return linkEntries({ ...x, blocks, without }, keep, items, setsValue);
      });
      const tplsChanged = nextTpls.some((x, n) => x !== list[n]);
      await db.settings.put({ key: SETS_KEY, value: setsValue.filter((s) => s.key !== f.key) });
      if (carry.length) await db.items.bulkPut(carry.map((i) => ({ ...i, sets: i.sets.filter((k) => k !== f.key), updatedAt: now })));
      if (tplsChanged) await putTpls(nextTpls);
      return { snap: { sets: setsRec, items: carry, ...(tplsChanged ? { templates: tplRec } : {}) } };
    }
    if (f.kind === 'tpldel') {
      if (!list.some((x) => x.id === f.tplId)) return { error: 'gone' };
      await putTpls(list.filter((x) => x.id !== f.tplId));
      return { snap: { templates: tplRec } };
    }
    if (f.kind === 'merge') {
      const keep = list.find((x) => x.id === f.keepId);
      if (!keep || !list.some((x) => x.id === f.dropId)) return { error: 'gone' };
      if (!clean) return { error: 'empty' };
      if (list.some((x) => x.id !== f.keepId && x.id !== f.dropId && x.name.toLowerCase() === clean.toLowerCase())) return { error: 'taken' };
      await putTpls(list.filter((x) => x.id !== f.dropId).map((x) => (x.id === f.keepId ? { ...x, name: clean, updatedAt: new Date().toISOString() } : x)));
      const moved = (await db.trips.toArray()).filter((tr) => tr.templateId === f.dropId);
      if (moved.length) await db.trips.bulkPut(moved.map((tr) => ({ ...tr, templateId: f.keepId })));
      return { snap: { templates: tplRec, trips: moved } };
    }
    if (f.kind === 'tplname' || f.kind === 'tpldesc') {
      if (!list.some((x) => x.id === f.tplId)) return { error: 'gone' };
      if (!clean) return { error: 'empty' };
      if (f.kind === 'tplname' && list.some((x) => x.id !== f.tplId && x.name.toLowerCase() === clean.toLowerCase())) return { error: 'taken' };
      const field = f.kind === 'tplname' ? 'name' : 'note';
      await putTpls(list.map((x) => (x.id === f.tplId ? { ...x, [field]: clean, updatedAt: new Date().toISOString() } : x)));
      return { snap: { templates: tplRec } };
    }
    return { error: 'gone' };
  });
}

/**
 * Impeccable Vorlagen 01.01.2027 (Noah «2a»): take over several English descriptions in one step, one Undo for all.
 * list: [{ tplId, text }] (the suggestion, or what the person typed). Only a template that is still there and still has its English
 * description is changed; the rest is left alone. → { snap, n } for undoBulk, or { error: 'gone' } when nothing could change.
 */
export async function applyDescriptions(db, list = []) {
  return db.transaction('rw', db.settings, async () => {
    const rec = await readTpls(db);
    const all = rec?.value ?? [];
    const text = new Map(list.map((x) => [x.tplId, String(x.text ?? '').trim()]).filter(([, v]) => v));
    const now = new Date().toISOString();
    let n = 0;
    const next = all.map((x) => {
      const v = text.get(x.id);
      if (!v || !looksEnglish(x.note)) return x;
      n++;
      return { ...x, note: v, updatedAt: now };
    });
    if (!n) return { error: 'gone' };
    await db.settings.put({ ...(rec ?? {}), key: TEMPLATES_KEY, value: next });
    return { snap: { templates: rec }, n };
  });
}
