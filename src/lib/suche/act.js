/**
 * «Suche als Alleskönner» (Noah 21.10.2026 «1-8 alle»): what a spoken (or typed) sentence does in the app.
 * actionOf() reads one part (say.js rules + the search commands), runActions() writes them all and gives
 * back one Undo for everything. Ideas 1 (say → entry), 7 (several in one sentence), 8 (remind).
 */
import { db } from '../db.js';
import { t, tn, num, lang } from '../i18n.svelte.js';
import { commandActions } from '../search.js';
import { recordCare, undoCare } from '../home/care-tap.js';
import { newNote, guessBike, rideContext } from '../notes.js';
import { QUESTION, answerRow, stampOf } from '../abfragen.js';
import { saveAnswers, deleteAnswer } from '../abdb.js';
import { WEIGHT_KEY as BODY_KEY } from '../review/actdata.js';
import { WEIGHT_KEY as ENTRIES_KEY } from '../weight.js';
import { addTodo } from '../merkendb.js';
import { addList, changeList, uid } from '../listsdb.js';
import { addPoint } from '../ownlists.js';
import { dayLabel } from '../merken/when.js';
import { valueOf, remindOf, planOf, weatherOf, listOf } from './say.js';
import { tourOf, detailsOf } from './satztour.js';
import { ticksOf } from './satztick.js';
import { tick, removeEntry } from '../flowdb.js';
import { starsAfterTick } from '../flow/starcheck.js';
import { WRITES } from './logic.js';

/** One part of a sentence → an action, or null. writes: it changes data (and can run together with others). */
/** The person's activities as the sentence rules read them: { id, names } (the name and its German name; paused ones stay out). */
const nameIn = (a) => (a ? (lang.v === 'de' && a.nameDe ? a.nameDe : a.name) || '' : '');
export const actNames = (acts = []) => acts.filter((a) => a?.id && !a.paused).map((a) => ({ id: a.id, names: [a.name, a.nameDe].filter(Boolean) }));

export function actionOf(text, { today, bikes = [], acts = [] } = {}) {
  const l = listOf(text);
  if (l) return { ...l, writes: true };
  const tk = ticksOf(text, actNames(acts), today); // «30 Min Gym, danach Sauna» (Noah 10.12.2026)
  if (tk) return { ...tk, rows: tk.rows.map((r) => ({ ...r, name: nameIn(acts.find((x) => x.id === r.actId)) })), writes: true };
  const v = valueOf(text);
  if (v) return { ...v, writes: true };
  const r = remindOf(text, today);
  if (r) return { ...r, writes: true };
  const p = planOf(text, today);
  if (p) return { ...p, ...detailsOf(text), writes: false };
  const w = weatherOf(text);
  if (w) return { ...w, writes: false };
  const tour = tourOf(text, today); // «3 Tage Bikepacking im Engadin, Regen» (Noah 10.12.2026)
  if (tour) return { ...tour, writes: false };
  const cmds = commandActions(text, { bikes });
  if (cmds.length === 1 && WRITES.includes(cmds[0].cmd.kind) && (cmds[0].cmd.kind !== 'note' || String(cmds[0].cmd.text ?? '').trim())) return { kind: 'cmd', cmd: cmds[0].cmd, title: cmds[0].title, writes: true };
  return null;
}

/** The short line for an action («Gewicht 72 kg», «Erinnerung Fr.: Reifen pumpen»). */
export function actionLabel(a, today) {
  if (a.kind === 'value' && a.qid === 'koerper.waage') return t('Weight {v} kg', { v: num(a.value) });
  if (a.kind === 'value' && a.qid === 'koerper.ruhepuls') return t('Resting heart rate {v}', { v: a.value });
  if (a.kind === 'value') return t('Sleep {v} of 10', { v: a.value });
  if (a.kind === 'remind' && !a.due) return t('To-do: {text}', { text: a.text });
  if (a.kind === 'remind') return t('Reminder {day}: {text}', { day: dayLabel(a.due, today), text: a.text });
  if (a.kind === 'list') return tn(a.points.length, 'List «{name}» with {n} point', 'List «{name}» with {n} points', { name: a.name || t('New list') });
  if (a.kind === 'weather') return a.place ? t('Weather in {place}', { place: a.place }) : t('Weather|page');
  if (a.kind === 'ticks') {
    const names = a.rows.map((r) => (r.min ? t('{name} {n} min', { name: r.name, n: num(r.min) }) : r.name)).join(' · ');
    const lead = a.day === today ? t('Tick today: {list}', { list: names }) : t('Tick yesterday: {list}', { list: names });
    return a.unknown?.length ? t('{lead} (not understood: {x})', { lead, x: a.unknown.join(', ') }) : lead;
  }
  if (a.kind === 'plan') return a.title ? t('Plan «{name}»', { name: a.title }) : t('Help me plan');
  if (a.cmd?.kind === 'note') return t('Note saved in the Inbox: «{text}»', { text: String(a.cmd.text).trim() });
  return a.title ?? '';
}

/** Several things in one sentence (7): every part must be something that writes, else null. */
export function actionsOf(text, parts, opts) {
  if (parts.length < 2) return null;
  const acts = parts.map((p) => actionOf(p, opts));
  return acts.every((a) => a?.writes) ? acts : null;
}

const plain = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));

async function writeOne(a, { today, bikes = [], trips = [], acts = [], made = [] }) {
  if (a.kind === 'value') {
    const q = QUESTION[a.qid];
    const before = await Promise.all([db.settings.get(BODY_KEY), db.settings.get(ENTRIES_KEY), db.flowChecks.get(today)]).then((x) => x.map(plain));
    const row = answerRow(q, a.value, { at: stampOf() });
    if (!row) return null;
    await saveAnswers([row]);
    return async () => {
      await deleteAnswer(row.id);
      const [body, entries, check] = before;
      await (body ? db.settings.put(body) : db.settings.delete(BODY_KEY));
      await (entries ? db.settings.put(entries) : db.settings.delete(ENTRIES_KEY));
      await (check ? db.flowChecks.put(check) : db.flowChecks.delete(today));
    };
  }
  if (a.kind === 'list') {
    const r = await addList(db, { name: a.name || t('New list'), check: true });
    if (!r) return null;
    made.push(r.list.id);
    if (a.points.length) await changeList(db, r.list.id, (l) => a.points.reduce((acc, tx) => addPoint(acc, tx, { id: uid('pt') }), l));
    return r.undo; // puts back the lists as they were before, so the points go too
  }
  if (a.kind === 'remind') {
    const r = await addTodo(db, { text: a.text, ...(a.due ? { due: a.due, remind: { at: '08:00' } } : {}), src: 'search' });
    return r?.undo ?? null;
  }
  if (a.kind === 'ticks') {
    const made = [];
    const won = [];
    for (const r of a.rows) {
      const act = acts.find((x) => x.id === r.actId);
      if (!act) continue;
      made.push(await tick(db, act, { day: a.day, ...(r.min ? { min: r.min } : {}) }));
      try {
        won.push(...(await starsAfterTick(db, act, today)).fresh); // a star is a bonus: the tick itself is saved
      } catch {
        /* no star check this time */
      }
    }
    if (!made.length) return null;
    return async () => {
      for (const e of made) await removeEntry(db, e.id);
      if (won.length) await db.flowStars.bulkDelete(won.map((s) => s.id));
    };
  }
  if (a.kind === 'cmd' && a.cmd.kind === 'note') {
    const id = `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    const text = String(a.cmd.text).trim();
    const riding = rideContext(trips, today);
    await db.notes.put(newNote({ text, page: 'search', tripId: riding?.tripId ?? null, bikeId: guessBike(text, bikes), day: riding?.day ?? null }, { id }));
    return () => db.notes.delete(id);
  }
  if (a.kind === 'cmd') {
    const r = await recordCare(a.cmd.bikeId, a.cmd.kind, today);
    return r ? () => undoCare(r.undo) : null;
  }
  return null;
}

/** Writes every action; → { lines, undo } (undo takes all of them back, the last first). */
export async function runActions(acts, ctx) {
  const undos = [];
  const lines = [];
  const made = []; // ids of the lists made
  for (const a of acts) {
    const u = await writeOne(a, { ...ctx, made });
    if (!u) continue;
    undos.push(u);
    lines.push(actionLabel(a, ctx.today));
  }
  return {
    lines,
    listId: made[0] ?? null,
    undo: async () => {
      for (const u of undos.reverse()) await u();
    },
  };
}
