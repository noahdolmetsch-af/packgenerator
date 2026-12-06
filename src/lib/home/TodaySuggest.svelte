<script>
  /**
   * v0.102.0 «Vorschlag und Challenge» on Heute (D1b, Noah «d1-d5 freigeben», 12.10.2026: «Heute baden
   * oder Sauna?» always, with alternatives, and any of them as a challenge). Reads and writes the
   * records of lib/challenge.js (settings, they travel in the backup); a challenge reached is marked
   * at once and celebrated on the tile and under «Important today».
   * «Jedes Ding hat ein ⋯» (Noah 06.12.2026 «1b 2a 3a 4b»): every word has the menu of the app: change, replace with …, delete
   * (the three Standard words too; «Standard words back» brings them again); up to 12 words. A change moves the ticks and the
   * running challenge along; every change and delete offers Undo (ui/itemverbs.js, ui/ItemMenu.svelte).
   */
  import { Waves, RotateCcw } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import SuggestTile from '../ui/SuggestTile.svelte';
  import ChallengeSheet from '../ui/ChallengeSheet.svelte';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import ReplaceSheet from '../ui/ReplaceSheet.svelte';
  import { askDelete } from '../ui/ask.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { wordIdeas } from '../ui/wordideas.js';
  import { CHALLENGES_KEY, suggestKey, suggestOf, pickOption, addOption, replaceOption, renameInChallenges, removeOption, restoreStandard, missingStandard, hasHistory, isFull, toggleTick, tickedToday, challengesOf, newChallenge, countOf, activeFor, stepChallenges, freshDone, monthEnd } from '../challenge.js';
  import { flowQuery } from '../flow/data.svelte.js';
  import { flowStates } from '../flow.js';
  import { actName } from '../flow/ui.svelte.js';
  import { hakenNames, inGrid } from './haken.js';
  import { t, lang } from '../i18n.svelte.js';

  // Every tick stands once (Noah 05.12.2026 «1a»): with `haken` (the block «Tick off today» is on the wall) a choice that is also a field of the
  // block is not offered a second time. The one chosen right now stays: its tick and its challenge belong to this tile.
  let { today, haken = false } = $props();
  const fq = $derived(flowQuery(today));
  const names = $derived(haken && $fq ? hakenNames(flowStates($fq.acts, $fq.log, today, $fq.tripDays), actName) : new Set());
  const KEY = suggestKey('today');
  const q = liveQuery(async () => {
    const [s, c] = await Promise.all([db.settings.get(KEY), db.settings.get(CHALLENGES_KEY)]);
    return { s: suggestOf(s?.value), list: challengesOf(c?.value) };
  });
  const s = $derived($q?.s ?? suggestOf(null));
  const list = $derived($q?.list ?? []);
  // the alternatives of the start are English keys (t), own ones stay as typed
  const label = (x) => t(x);
  const options = $derived(s.options.filter((o) => o === s.pick || !inGrid(names, label(o))));
  const done = $derived(!!s.pick && tickedToday(s, s.pick, today));
  const running = $derived(s.pick ? activeFor(list, s.pick, today) : null);
  const challenge = $derived(running ? { ...running, n: countOf(running, s) } : null);
  const reached = $derived(freshDone(list, today).find((c) => c.area === 'today' && c.what === s.pick) ?? null);
  let sheet = $state(false);

  const saveS = (next) => putSetting(db, KEY, next);

  // ---- «Jedes Ding hat ein ⋯»: change, replace, delete a word, and Standard words back ----
  let renaming = $state(null); // the word that is being changed
  let replacing = $state(null); // the word that is being replaced
  const rows = async () => {
    const [a, b] = await Promise.all([db.settings.get(KEY), db.settings.get(CHALLENGES_KEY)]);
    return { rawS: a?.value ?? null, rawC: b?.value ?? null };
  };
  /** Put the two records back as they were (Undo of a change or a delete). */
  const restore = async ({ rawS, rawC }) => {
    await putSetting(db, KEY, rawS);
    await putSetting(db, CHALLENGES_KEY, rawC);
  };
  const undoOf = (before) => async () => restore(before);
  /** A word becomes another (change or replace): the ticks and the running challenge go along. */
  async function swapWord(from, to) {
    const before = await rows();
    const cur = suggestOf(before.rawS);
    const next = replaceOption(cur, from, to);
    if (next === cur) return false;
    await saveS(next);
    if (Array.isArray(before.rawC)) await putSetting(db, CHALLENGES_KEY, renameInChallenges(before.rawC, 'today', from, to));
    offerDone(t('«{from}» is now «{to}».', { from: label(from), to: to.trim() }), undoOf(before));
    return true;
  }
  async function removeWord(o) {
    const before = await rows();
    const cur = suggestOf(before.rawS);
    if (hasHistory(cur, challengesOf(before.rawC), 'today', o)) {
      const a = await askDelete({
        title: t('Delete «{what}»?', { what: label(o) }),
        text: t('It is no longer offered. Your ticks stay saved and come back with Undo or when you type the word again.'),
        stays: t('Your ticks and a running challenge'),
      });
      if (a !== 'delete') return;
    }
    await saveS(removeOption(cur, o));
    offerDone(t('«{what}» deleted.', { what: label(o) }), undoOf(before));
  }
  const wordVerbs = (o) => ({ rename: () => (renaming = o), replace: () => (replacing = o), remove: () => removeWord(o) });
  async function standardBack() {
    const before = await rows();
    await saveS(restoreStandard(suggestOf(before.rawS)));
    offerDone(t('The Standard words are back.'), undoOf(before));
  }
  const cardActions = $derived(missingStandard(s).length && !isFull(s) ? [{ name: t('Standard words back'), explain: t('Swim, Sauna and walk by the lake, as far as they are missing'), icon: RotateCcw, run: standardBack }] : []);

  // the ideas for «Replace with …»: the person's own activities and the ideas for rest and fun, not those already on the tile
  const actsQ = liveQuery(() => db.flowActs.toArray());
  const ideas = $derived(wordIdeas({ acts: $actsQ ?? [], german: lang.v === 'de', taken: [...s.options, ...s.options.map(label)] }));
  // Fix 14.10.: a quick second tap read the old record (the tile shows the saved one a moment later) and
  // ticked again; now a tap waits for the one before and toggles what is saved
  let ticking = false;
  async function tick() {
    if (ticking) return;
    ticking = true;
    try {
      const cur = suggestOf((await db.settings.get(KEY))?.value);
      const next = toggleTick(cur, s.pick, today);
      await saveS(next);
      const r = stepChallenges(list, { today: next }, today);
      if (r.reached.length) await putSetting(db, CHALLENGES_KEY, r.list);
    } finally {
      ticking = false;
    }
  }
  async function saveChallenge({ times, until }) {
    const next = running ? list.map((c) => (c.id === running.id ? { ...c, times, until } : c)) : [...list, newChallenge({ what: s.pick, times, until, today })];
    await putSetting(db, CHALLENGES_KEY, stepChallenges(next, { today: s }, today).list);
  }
  const stop = () => putSetting(db, CHALLENGES_KEY, list.map((c) => (c.id === running?.id ? { ...c, stopped: true } : c)));
</script>

<SuggestTile icon={Waves} id="sg-today" title={t('Swim or sauna today?')} {options} pick={s.pick} {done} {label} {wordVerbs} full={isFull(s)} {cardActions} emptyNote={s.options.length ? '' : t('Every word is gone. Add your own or bring the Standard words back.')} {challenge} {reached} onpick={(o) => saveS(pickOption(s, o))} onadd={(o) => saveS(addOption(s, o))} ontick={tick} onchallenge={() => (sheet = true)} />
<ChallengeSheet bind:open={sheet} what={s.pick ? label(s.pick) : ''} times={running?.times ?? 10} until={running?.until ?? monthEnd(today)} min={today} running={!!running} onsave={saveChallenge} onstop={stop} />

{#if renaming}
  <RenameSheet kicker={t('Suggestion for today')} title={t('Change «{what}»', { what: label(renaming) })} value={label(renaming)} max={40} hint={t('Your ticks and your challenge go along.')} onsave={(v) => swapWord(renaming, v)} onclose={() => (renaming = null)} />
{/if}
{#if replacing}
  <ReplaceSheet what={label(replacing)} {ideas} hint={t('Your ticks and your challenge go along.')} onsave={(v) => swapWord(replacing, v)} onclose={() => (replacing = null)} />
{/if}
