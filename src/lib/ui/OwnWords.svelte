<script>
  /**
   * «Jedes Ding hat ein ⋯» (Noah 06.12.2026 «1b 2a 3a 4b»): the menu for the own words of the suggestion tiles of Aktiv and
   * Meditation (record { pick, own: [words], ticks } in settings «suggest.<area>»; the other words are the app's suggestions of the
   * day and have no menu). Change, replace with … and delete, with Undo; the ticks and the running challenge go along.
   * Holds the two windows; the page asks for the verbs: <SuggestTile wordVerbs={(o) => words?.verbs(o)} … /> and
   * <OwnWords bind:this={words} area="aktiv" {taken} />.
   *
   * area: 'aktiv' | 'med' (the challenge area and the key suggest.<area>); taken: [words] on the tile now (not offered again).
   */
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import RenameSheet from './RenameSheet.svelte';
  import ReplaceSheet from './ReplaceSheet.svelte';
  import { askDelete } from './ask.js';
  import { offerDone } from './rename.svelte.js';
  import { CHALLENGES_KEY, suggestKey, replaceOwn, removeOwn, renameInChallenges, challengesOf } from '../challenge.js';
  import { liveQuery } from 'dexie';
  import { wordIdeas } from './wordideas.js';
  import { t, lang } from '../i18n.svelte.js';

  let { area, taken = [] } = $props();
  const actsQ = liveQuery(() => db.flowActs.toArray());
  const ideas = $derived(wordIdeas({ acts: $actsQ ?? [], german: lang.v === 'de', taken }));
  const KEY = $derived(suggestKey(area));
  let renaming = $state(null);
  let replacing = $state(null);

  const rows = async () => {
    const [a, b] = await Promise.all([db.settings.get(KEY), db.settings.get(CHALLENGES_KEY)]);
    return { rawS: a?.value ?? null, rawC: b?.value ?? null };
  };
  const undoOf = (before) => async () => {
    await putSetting(db, KEY, before.rawS);
    await putSetting(db, CHALLENGES_KEY, before.rawC);
  };
  const ownOf = (v) => ({ pick: typeof v?.pick === 'string' ? v.pick : null, own: Array.isArray(v?.own) ? v.own : [], ticks: v?.ticks && typeof v.ticks === 'object' ? v.ticks : {} });

  async function swap(from, to) {
    const before = await rows();
    const cur = ownOf(before.rawS);
    const next = replaceOwn(cur, from, to);
    if (next === cur) return false;
    await putSetting(db, KEY, { ...(before.rawS ?? {}), ...next });
    if (Array.isArray(before.rawC)) await putSetting(db, CHALLENGES_KEY, renameInChallenges(before.rawC, area, from, to));
    offerDone(t('«{from}» is now «{to}».', { from, to: to.trim() }), undoOf(before));
    return true;
  }
  async function remove(o) {
    const before = await rows();
    const cur = ownOf(before.rawS);
    const history = (cur.ticks[o]?.length ?? 0) > 0 || challengesOf(before.rawC).some((c) => c.area === area && c.what === o && !c.stopped);
    if (history) {
      const a = await askDelete({
        title: t('Delete «{what}»?', { what: o }),
        text: t('It is no longer offered. Your ticks stay saved and come back with Undo or when you type the word again.'),
        stays: t('Your ticks and a running challenge'),
      });
      if (a !== 'delete') return;
    }
    await putSetting(db, KEY, { ...(before.rawS ?? {}), ...removeOwn(cur, o) });
    offerDone(t('«{what}» deleted.', { what: o }), undoOf(before));
  }

  /** The verbs of a word: the own words only; the app's suggestions have none. */
  export function verbs(o, own = []) {
    return own.includes(o) ? { rename: () => (renaming = o), replace: () => (replacing = o), remove: () => remove(o) } : {};
  }
</script>

{#if renaming}
  <RenameSheet kicker={t('Suggestion for today')} title={t('Change «{what}»', { what: renaming })} value={renaming} max={40} hint={t('Your ticks and your challenge go along.')} onsave={(v) => swap(renaming, v)} onclose={() => (renaming = null)} />
{/if}
{#if replacing}
  <ReplaceSheet what={replacing} {ideas} hint={t('Your ticks and your challenge go along.')} onsave={(v) => swap(replacing, v)} onclose={() => (replacing = null)} />
{/if}
