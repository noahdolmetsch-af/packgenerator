/**
 * «Jedes Feld sein eigenes Symbol» (Noah «4a» 02.01.2027, Heute-Test mit echtem Backup): in the grid «Heute abhaken» four pairs of activities drew the
 * same symbol (Gym and Liegestütze, Laufen and Skitour, Rennen indoor and Stretching, Ski Piste and Kaltwasser whose stored symbol «waves» is no
 * symbol of the app and fell back to the heart). Pure and display only: the symbol the person chose stays stored (the editor keeps showing it);
 * the grid gives a second activity with the same symbol another one that fits its name, else a free one. The one whose name fits the symbol keeps it,
 * else the first in the grid. → Map(actId → symbol key)
 */
export const SYMBOLS = ['lotus', 'pushup', 'stretch', 'yoga', 'run', 'tennis', 'bike', 'hockey', 'climb', 'gym', 'spin', 'sauna', 'swim', 'walk', 'ski', 'leaf', 'moon', 'heart', 'work', 'race', 'friends'];
/** the words that say a symbol fits an activity (lower case, German and English) */
export const FITS = {
  pushup: /liegest|push|klimmz|pull.?up/,
  stretch: /stretch|dehn|mobil|faszi/,
  run: /lauf|run|jog/,
  walk: /spazier|wander|walk|hike/,
  gym: /gym|kraft|hantel|weight|fitness/,
  swim: /schwimm|swim|kalt|cold|wasser|bad/,
  ski: /ski|piste|schnee|snow/,
  spin: /indoor.?velo|spin|rolle|zwift|trainer/,
  moon: /nicker|nap|schlaf|sleep|detox/,
  friends: /freund|friend|familie|family|leute/,
  race: /rennen|race|wettkampf|contest/,
  leaf: /natur|wald|garten|nature|forest/,
  work: /arbeit|work|job/,
  climb: /klett|boulder|climb/,
  sauna: /sauna|dampf/,
  yoga: /yoga/,
  lotus: /medit|achtsam/,
  tennis: /tennis|padel/,
  hockey: /hockey|eishockey/,
  bike: /velo|rad|bike|cycl/,
};
/** what is taken for an activity that fits nothing: calm, neutral ones first */
const FALLBACK = ['leaf', 'race', 'gym', 'swim', 'ski', 'friends', 'work', 'moon', 'heart', 'walk'];

const norm = (s) => String(s ?? '').toLowerCase();
const fits = (key, name) => !!FITS[key]?.test(norm(name));

/** @param {{ act: { id: string, icon?: string } }[]} states in the order of the grid; @param {(s: any) => string} nameOf */
export function uniqueSymbols(states = [], nameOf = (s) => s.act.name) {
  const own = (s) => (SYMBOLS.includes(s.act.icon) ? s.act.icon : null); // an unknown key is no symbol: it is looked for again
  const out = new Map();
  const taken = new Set();
  // 1. per symbol: the activity whose name fits it keeps it, else the first one
  const groups = new Map();
  for (const s of states) if (own(s)) groups.set(own(s), [...(groups.get(own(s)) ?? []), s]);
  for (const [key, list] of groups) {
    const keeper = list.find((s) => fits(key, nameOf(s))) ?? list[0];
    out.set(keeper.act.id, key);
    taken.add(key);
  }
  // 2. the others: a symbol that fits their name, else a free one; when nothing is free they keep what they have
  const rest = states.filter((s) => !out.has(s.act.id));
  const pick = (s, byName) => {
    const name = nameOf(s);
    const hit = byName ? SYMBOLS.find((k) => !taken.has(k) && fits(k, name)) : FALLBACK.find((k) => !taken.has(k));
    if (!hit) return false;
    out.set(s.act.id, hit);
    taken.add(hit);
    return true;
  };
  const left = rest.filter((s) => !pick(s, true));
  for (const s of left) if (!pick(s, false)) out.set(s.act.id, own(s) ?? 'heart');
  return out;
}
