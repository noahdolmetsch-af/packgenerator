<script>
  /**
   * «Zusammenlegen?» on Aktiv (Noah 27.11.2026 «3a», thread «Fehlende Gym-Einheiten»): the same sport twice in the list (Gym as the standard
   * sport and as an own one, Eishockey twice) shows one quiet line under the tiles with «Merge …» and «Keep as is». Nothing is merged by
   * itself. The sport with more ticks stays and the other goes into it; the window (MergeSheet) says what moves, and Undo follows. The same
   * hint and the same two buttons stand on «Meine Aktivitäten» (MySports.svelte); «Keep as is» counts for both places (flow.similarOk).
   */
  import { liveQuery } from 'dexie';
  import { Lightbulb } from '@lucide/svelte';
  import { db } from '../db.js';
  import { normAct } from '../flow.js';
  import { similarNames } from './similar.js';
  import { mergeActs, undoMerge, mergeCounts } from './zusammen.js';
  import MergeSheet from './MergeSheet.svelte';
  import { actName } from './ui.svelte.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { t } from '../i18n.svelte.js';

  const SIMILAR_KEY = 'flow.similarOk';
  const q = liveQuery(async () => {
    const [acts, ok] = await Promise.all([db.flowActs.toArray(), db.settings.get(SIMILAR_KEY)]);
    const ticks = Object.fromEntries(await Promise.all(acts.map(async (a) => [a.id, await db.flowLog.where('actId').equals(a.id).count()])));
    return { acts: acts.map(normAct), ok: ok?.value ?? [], ticks };
  });
  const d = $derived($q);
  const groups = $derived(d ? similarNames(d.acts.filter((a) => !a.paused).map((a) => ({ id: a.id, name: actName(a) })), d.ok).filter((g) => g.ids.length === 2) : []);
  const byId = (id) => d?.acts.find((a) => a.id === id);

  let merging = $state(null); // { from, into, counts }
  /** The sport with more ticks stays; at a tie the first of the list. */
  async function openMerge(g) {
    const [a, b] = g.ids;
    const [from, into] = (d.ticks[b] ?? 0) > (d.ticks[a] ?? 0) ? [a, b] : [b, a];
    merging = { from: byId(from), into, counts: await mergeCounts(db, from) };
  }
  async function doMerge(intoId) {
    const { from } = merging;
    const into = byId(intoId);
    merging = null;
    const saved = await mergeActs(db, from.id, intoId);
    if (!saved) return;
    offerDone(t('«{name}» merged into «{into}».', { name: actName(from), into: into ? actName(into) : '' }), () => undoMerge(db, saved));
  }
  async function keep(key) {
    const now = (await db.settings.get(SIMILAR_KEY))?.value ?? [];
    await db.settings.put({ key: SIMILAR_KEY, value: [...new Set([...now, key])] });
  }
</script>

{#each groups as g (g.key)}
  <p class="dz" data-doppelt={g.key}>
    <Lightbulb size={16} aria-hidden="true" />
    <span>{t('«{name}» is in your list twice.', { name: g.name })}
      <button type="button" class="btn btn-link" data-doppelt-merge onclick={() => openMerge(g)}>{t('Merge …|sport')}</button>
      <button type="button" class="btn btn-link" data-doppelt-keep onclick={() => keep(g.key)}>{t('Keep as is|sport')}</button>
    </span>
  </p>
{/each}

{#if merging}
  <MergeSheet
    fromName={actName(merging.from)}
    targets={(d?.acts ?? []).filter((x) => x.id !== merging.from.id).map((x) => ({ id: x.id, name: actName(x) }))}
    into={merging.into}
    counts={merging.counts}
    onconfirm={doMerge}
    onclose={() => (merging = null)} />
{/if}

<style>
  .dz {
    display: flex;
    align-items: flex-start;
    gap: var(--sp-2);
    margin: 0;
    padding: 0 var(--sp-1);
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .dz :global(svg) {
    flex: none;
    margin-top: 2px;
    color: var(--accent);
  }
  .dz span {
    min-width: 0;
  }
</style>
