/**
 * «Quick Links» (Noah 28.10.2026 «1a 2a 3a 4a 5a», 6–20): your shortcuts to the functions of the app,
 * in groups you name yourself. Step 1: the page and its place in the bar, 20 suggested pins to start,
 * own groups (add, rename, delete, order), pins with an own name and a note.
 *
 * Every pin points at a function of the catalogue (features.js); a tap goes there (goFeature).
 * Step 3 (Noah «18a»): a pin can also hold a view, a page with its filter (`href`, `title` as shown then).
 * Noah «13» (replaced 06.12.2026 «3a»): a phone and a computer keep one list together (`QUICK_ALL`, in the backup and synced).
 * The order of the list is the order of `pins`: a new favourite stands first (Noah «1a»); a group is only a label and a filter (Noah «2a»).
 *
 * Group and pin names: a suggested group keeps its English key in `std` and is shown through t();
 * a name the person typed sits in `name` and is never translated (app rule «Gruppen überall»).
 * Pure functions (tests/quicklinks.test.js); Quick.svelte saves.
 */
import { FEATURE } from '../features.js';

/**
 * «Favoriten verlässlich» (Noah «1a 2a 3a 4a 5a» 06.12.2026, `docs/decisions/favoriten-verlaesslich.md`): ONE list for the phone and the computer,
 * in one settings record. The two records of the earlier versions (`QUICK_KEYS`) stay where they are (the backup of an older version holds only
 * those); as long as the shared record does not exist, both are read as one (`quickFrom`) and the first save writes it.
 */
export const QUICK_ALL = 'quickLinks.all';
/** The two records of the earlier versions, one per kind of device (read only, for the first merge). */
export const QUICK_KEYS = { phone: 'quickLinks.phone', computer: 'quickLinks.computer' };

/** Noah «4a»; «Schnell öffnen» on Heute (Noah 01.11.2026 «4a»): about a dozen favourites from the 400 functions, by situation (English keys of the group names). */
export const STARTER = [
  { std: 'Before the trip', pins: ['f.quickstart', 'f.wear', 'f.dreams'] },
  { std: 'On the way|quick', pins: ['f.live', 'note', 'f.sos'] },
  { std: 'After the trip', pins: ['f.upload', 'f.heatmap'] },
  { std: 'Bike|quick', pins: ['care', 'km', 'f.partwear', 'f.problem'] },
  { std: 'Active and everyday', pins: ['f.tick'] },
];

/** The kind of this device: a finger (phone, tablet) or a mouse (computer). */
export function deviceKind(w = typeof window === 'undefined' ? null : window) {
  try {
    return w?.matchMedia?.('(pointer: coarse)').matches ? 'phone' : 'computer';
  } catch {
    return 'computer';
  }
}
export const otherKind = (kind) => (kind === 'phone' ? 'computer' : 'phone');

let seq = 0;
/** A new id (time + counter, so two made in the same millisecond differ). */
export const newId = (p = 'q') => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

/** The suggestions as a fresh record. */
export function starter() {
  const groups = STARTER.map((g, i) => ({ id: `s${i + 1}`, std: g.std, name: '' }));
  const pins = STARTER.flatMap((g, i) => g.pins.filter((f) => FEATURE[f]).map((f) => ({ id: `p-${f}`, feature: f, group: `s${i + 1}`, name: '', note: '' })));
  return { groups, pins };
}

const str = (v, max = 80) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** A stored record made safe; nothing stored yet: the suggestions. Pins of a function that no longer exists are left out. */
export function cleanQuick(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.groups) || !Array.isArray(raw.pins)) return starter();
  const groups = raw.groups.filter((g) => g && typeof g.id === 'string' && g.id).map((g) => ({ id: g.id, std: str(g.std), name: str(g.name, 60) }));
  const ids = new Set(groups.map((g) => g.id));
  const pins = raw.pins
    .filter((p) => p && typeof p.id === 'string' && (FEATURE[p.feature] || isView(p)))
    .map((p) => ({
      id: p.id,
      ...(FEATURE[p.feature] ? { feature: p.feature } : { feature: '', href: p.href, title: str(p.title, 80) }),
      group: ids.has(p.group) ? p.group : '',
      ...(/^\d{4}-\d{2}-\d{2}$/.test(p.at) ? { at: p.at } : {}),
      name: str(p.name, 60),
      note: str(p.note, 120),
    }));
  return { groups, pins };
}

const keyOf = (p) => (p.feature ? `f:${p.feature}` : `v:${p.href}`);
/**
 * Two lists as one (the phone and the computer of the earlier versions): everything of `a` as it is, then what only `b` has (a function or a view
 * counts once, however it was pinned). Groups by their id. Pure, and the same whichever device computes it, as long as `a` and `b` are in the same order.
 */
export function mergeQuick(a, b) {
  const groups = [...a.groups, ...b.groups.filter((g) => !a.groups.some((x) => x.id === g.id))];
  const have = new Set(a.pins.map(keyOf));
  const ids = new Set(a.pins.map((p) => p.id));
  const extra = b.pins.filter((p) => !have.has(keyOf(p))).map((p) => (ids.has(p.id) ? { ...p, id: `${p.id}-2` } : p));
  return cleanQuick({ groups, pins: [...a.pins, ...extra] });
}

/**
 * The list as the app reads it: the shared record when it exists, else the two old records as one (the computer's first, so both devices
 * compute the same), else the suggestions. rows: { all, computer, phone } = the stored values (undefined when missing).
 */
export function quickFrom({ all, computer, phone } = {}) {
  if (all) return cleanQuick(all);
  const old = [computer, phone].filter(Boolean).map(cleanQuick);
  return old.length ? old.reduce(mergeQuick) : starter();
}

/** The shown name of a group (tr: t()); a typed name is never translated. '' is «Without a group». */
export const groupLabel = (g, tr = (s) => s) => (g ? g.name || tr(g.std) : tr('Without a group|quick'));
/** A pin of a view: an address of the app (no outside link). */
const isView = (p) => typeof p.href === 'string' && /^#\/[^\s]{0,300}$/.test(p.href);
/** The shown name of a pin: your own name, else the function's, else the view's title as shown then. */
export const pinLabel = (p, tr = (s) => s) => p.name || (p.feature ? tr(FEATURE[p.feature]?.title ?? '') : p.title || p.href);

/** The pins of a group, in their order ('' = without a group). */
export const pinsIn = (s, gid) => s.pins.filter((p) => p.group === gid);
/** Is a function pinned already? */
export const isPinned = (s, feature) => !!feature && s.pins.some((p) => p.feature === feature);

/** The groups that hold pins, as filter chips: [{ id ('' = without a group), count }], yours in order, «Without a group» last. */
export function groupChips(s) {
  return [...s.groups.map((g) => ({ id: g.id, count: pinsIn(s, g.id).length })), { id: '', count: pinsIn(s, '').length }].filter((c) => c.count > 0);
}
/** The pins a filter shows: `null` = all of them, else the pins of that group ('' = without a group). */
export const pinsFor = (s, filter) => (filter == null ? flatPins(s) : pinsIn(s, filter));

/** The groups as the page shows them: yours in order, «Without a group» last when it holds pins. */
export function shownGroups(s) {
  return [...s.groups, ...(pinsIn(s, '').length ? [null] : [])];
}

/** Pin a function (as the first of the list; `gid`: a group, '' = without a group). Already pinned: nothing changes. */
export function addPin(s, feature, gid = '', at = null) {
  if (!FEATURE[feature] || isPinned(s, feature)) return s;
  const group = gid === '' || s.groups.some((g) => g.id === gid) ? gid : '';
  return { ...s, pins: [{ id: newId('p'), feature, group, name: '', note: '', ...(at ? { at } : {}) }, ...s.pins] };
}
/** Is this view (address with its filter) pinned? */
export const isViewPinned = (s, href) => s.pins.some((p) => !p.feature && p.href === href);
/** Pin a view: the address with its filter and the title it shows (as the first of the list). Already pinned: nothing changes. */
export function addView(s, href, title, gid = '', at = null) {
  if (!isView({ href }) || isViewPinned(s, href)) return s;
  const group = gid === '' || s.groups.some((g) => g.id === gid) ? gid : '';
  return { ...s, pins: [{ id: newId('v'), feature: '', href, title: str(title, 80), group, name: '', note: '', ...(at ? { at } : {}) }, ...s.pins] };
}
export const removeView = (s, href) => ({ ...s, pins: s.pins.filter((p) => p.feature || p.href !== href) });
export const removePin = (s, id) => ({ ...s, pins: s.pins.filter((p) => p.id !== id) });
/** Change a pin: { name, note, group }; an empty name brings back the function's own name. */
export function editPin(s, id, patch = {}) {
  return {
    ...s,
    pins: s.pins.map((p) => {
      if (p.id !== id) return p;
      const n = { ...p };
      if ('name' in patch) n.name = str(patch.name, 60);
      if ('note' in patch) n.note = str(patch.note, 120);
      if ('group' in patch) n.group = patch.group === '' || s.groups.some((g) => g.id === patch.group) ? patch.group : p.group;
      return n;
    }),
  };
}
/** Move a pin inside its group from place `from` to place `to` (places as the group shows them). */
export function movePin(s, gid, from, to) {
  const inG = pinsIn(s, gid);
  if (from === to || from < 0 || to < 0 || from >= inG.length || to >= inG.length) return s;
  const order = [...inG];
  const [x] = order.splice(from, 1);
  order.splice(to, 0, x);
  let k = 0;
  return { ...s, pins: s.pins.map((p) => (p.group === gid ? order[k++] : p)) };
}

export function addGroup(s, name) {
  const n = str(name, 60);
  if (!n) return s;
  return { ...s, groups: [...s.groups, { id: newId('g'), std: '', name: n }] };
}
/** Rename a group; an empty name brings a suggested group back to its own name. */
export function renameGroup(s, id, name) {
  const n = str(name, 60);
  return { ...s, groups: s.groups.map((g) => (g.id === id && (n || g.std) ? { ...g, name: n } : g)) };
}
/** Delete a group; its pins go to group `to` (null or '': «Without a group»). No pin is deleted. */
export function deleteGroup(s, id, to = '') {
  const dest = to && to !== id && s.groups.some((g) => g.id === to) ? to : '';
  return { groups: s.groups.filter((g) => g.id !== id), pins: s.pins.map((p) => (p.group === id ? { ...p, group: dest } : p)) };
}
export function moveGroup(s, from, to) {
  if (from === to || from < 0 || to < 0 || from >= s.groups.length || to >= s.groups.length) return s;
  const groups = [...s.groups];
  const [x] = groups.splice(from, 1);
  groups.splice(to, 0, x);
  return { ...s, groups };
}

/**
 * The functions a search in «Add a pin» finds: every word in the title, the text or the words
 * (tr: t(), so German titles match too). Empty search: none (the page shows the groups instead).
 */
export function findForPin(all, q, tr = (s) => s) {
  const words = String(q ?? '').toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return all.filter((f) => {
    const hay = [f.title, tr(f.title), f.text, tr(f.text), f.words].join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** All pins in the order the person sees them: the order of the list (a new favourite first). A group is a label, it does not change the order. */
export const flatPins = (s) => [...s.pins];

/** Move a pin to the place `to` of the list (Heute and the page show the same list; the pin keeps its group). */
export function moveFlat(s, from, to) {
  if (from === to || from < 0 || to < 0 || from >= s.pins.length || to >= s.pins.length) return s;
  const pins = [...s.pins];
  const [x] = pins.splice(from, 1);
  pins.splice(to, 0, x);
  return { ...s, pins };
}
