<script>
  /**
   * «Wochen-Challenges» (Noah «13» «15» 09.12.2026): «Frühaufsteher» and «Zone-2-Woche» as a goal per week (challenges/woche.js). Ideas to take over (number changeable,
   * nothing starts by itself) and the running ones with this week's count and the weeks reached. Reads the units of the shared week calculation and the zones of
   * the shared week zones; where a training has no real start time or no pulse curve, it adds nothing (nothing is guessed, the line says so).
   */
  import { liveQuery } from 'dexie';
  import { CalendarClock, Sunrise, HeartPulse } from '@lucide/svelte';
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import { loadWeekData } from '../training/wochenzahlen.js';
  import { weekCalc } from '../weekcalc.js';
  import { zonesOf, ownOf, ZONES_KEY, OWN_ZONES_KEY, LEGACY_ZONES_KEY } from '../training.js';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { WOCHE_KEY, KINDS, wocheOf, newWoche, stand } from './woche.js';
  import { t } from '../i18n.svelte.js';
  // `part` (Noah «3a» 01.01.2027): 'running' = only the running ones (page «Running now», no heading); 'ideas' = only the ideas to start; 'all' = both. `onrunning(n)` tells the page.
  let { today, part = 'all', onrunning = null } = $props();

  const q = liveQuery(async () => {
    const list = wocheOf((await db.settings.get(WOCHE_KEY))?.value);
    if (!list.some((c) => !c.stopped)) return { list, data: null, bounds: null };
    const data = await loadWeekData(db, today);
    const set = Object.fromEntries((await db.settings.where('key').anyOf([ZONES_KEY, OWN_ZONES_KEY, LEGACY_ZONES_KEY]).toArray()).map((s) => [s.key, s.value]));
    return { list, data, bounds: zonesOf(set[ZONES_KEY], ownOf(set[OWN_ZONES_KEY], set[LEGACY_ZONES_KEY])).bounds };
  });
  const state = $derived($q ?? { list: [], data: null, bounds: null });
  const running = $derived(state.list.filter((c) => !c.stopped));
  const weekSrc = $derived.by(() => {
    const cache = new Map();
    return (monday, upto) => {
      const k = `${monday}${upto}`;
      if (!cache.has(k)) cache.set(k, { sessions: state.data ? weekCalc(state.data, monday, upto).items.sessions : [], acts: state.data?.acts ?? [], bounds: state.bounds });
      return cache.get(k);
    };
  });
  const rows = $derived(running.map((c) => ({ c, s: state.data ? stand(c, weekSrc, today) : null })));
  $effect(() => {
    onrunning?.(running.length);
  });
  const idle = $derived(Object.keys(KINDS).filter((k) => !running.some((c) => c.kind === k)));
  let goals = $state({ early: KINDS.early.goal, zone2: KINDS.zone2.goal });

  const NAME = { early: 'Early riser', zone2: 'Zone 2 week' };
  const idea = (k) => (k === 'early' ? t('{n} trainings before 8 in one week', { n: goals.early }) : t('{n} minutes easy (zone 2) in one week, with few hard minutes', { n: goals.zone2 }));
  const line = (c, s) => (c.kind === 'early' ? t('{n} of {total} trainings before 8 this week', { n: s.now.have, total: c.goal }) : t('{n} of {total} min in zone 2 this week', { n: s.now.have, total: c.goal }));

  const write = (list) => putSetting(db, WOCHE_KEY, list.length ? list : null);
  async function start(kind) {
    const all = wocheOf((await db.settings.get(WOCHE_KEY))?.value);
    const c = newWoche({ kind, goal: goals[kind], today });
    if (c) await write([...all, c]);
  }
  // Delete (the menu «…»): the challenge goes, your trainings stay; asks first and offers Undo
  async function remove(c) {
    if ((await askDelete({ title: t('Delete this challenge?'), text: t('Your trainings stay.') })) !== 'delete') return;
    const before = wocheOf((await db.settings.get(WOCHE_KEY))?.value);
    await deleteWithUndo({
      run: async () => (await write(before.filter((x) => x.id !== c.id)), before),
      undo: (saved) => write(saved),
      text: t('Challenge deleted.'),
      name: t('Challenge|sport'),
    });
  }
  async function stop(c) {
    const before = wocheOf((await db.settings.get(WOCHE_KEY))?.value);
    await deleteWithUndo({
      run: async () => (await write(before.map((x) => (x.id === c.id ? { ...x, stopped: true } : x))), before),
      undo: (saved) => write(saved),
      text: t('Challenge stopped.'),
      name: t('Challenge|sport'),
    });
  }
</script>

{#snippet runCards()}
  {#each rows as { c, s } (c.id)}
    <div class="cc wcard" data-woche-card={c.kind}>
      <div class="top">
        <b>{t(NAME[c.kind])}</b>
        <ItemMenu name={t(NAME[c.kind])} verbs={{ remove: () => remove(c) }}>
          <button type="button" class="btn sm" onclick={() => stop(c)}>{t('End|challenge')}</button>
        </ItemMenu>
      </div>
      {#if s}
        <p class="now" data-woche-now>{line(c, s)}</p>
        <div class="bar" role="img" aria-label={line(c, s)}><i style="width:{Math.min(100, Math.round((s.now.have / c.goal) * 100))}%"></i></div>
        {#if s.now.blocked}<p class="quiet" data-woche-blocked>{t('The minutes are there, but {n} hard minutes are over the limit of {max}: this week does not count.', { n: s.now.hard, max: c.hardMax })}</p>{:else if s.now.reached}<p class="quiet">{t('This week is reached.')}</p>{/if}
        <p class="quiet" data-woche-weeks>{t('Weeks reached: {n} of {of}', { n: s.weeks, of: s.of })}</p>
        {#if c.kind === 'early'}<p class="quiet">{t('Only trainings with a known start time count (watch or Strava).')}</p>{:else}<p class="quiet">{t('Only trainings with a pulse curve add minutes. Hard means zones 4 and 5, at most {max} min a week.', { max: c.hardMax })}</p>{/if}
      {/if}
    </div>
  {/each}
{/snippet}
{#snippet ideaRows()}
  {#each idle as k (k)}
    <div class="cc row" data-woche-idea={k}>
      <span class="nm">{#if k === 'early'}<Sunrise size={16} aria-hidden="true" />{:else}<HeartPulse size={16} aria-hidden="true" />{/if}<span><b>{t(NAME[k])}</b><small>{idea(k)}</small></span></span>
      <label class="num"><span class="sr">{k === 'early' ? t('Trainings per week') : t('Minutes per week')}</span><input class="inp" type="number" inputmode="numeric" min={KINDS[k].min} max={KINDS[k].max} step={k === 'early' ? 1 : 10} bind:value={goals[k]} /></label>
      <button type="button" class="btn sm hi" onclick={() => start(k)} data-woche-start={k}>{t('Start|week')}</button>
    </div>
  {/each}
{/snippet}

{#if part === 'running'}
  {@render runCards()}
{:else if part !== 'ideas' || idle.length}
  <section class="blk" aria-labelledby="ch-woche" data-woche>
    <h2 id="ch-woche" class="sh"><CalendarClock size={16} aria-hidden="true" />{t('Week challenges')}</h2>
    {#if part === 'all'}{@render runCards()}{/if}
    {@render ideaRows()}
  </section>
{/if}

<style>
  .blk {
    display: grid;
    gap: 10px;
  }
  .sh {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: var(--fs-body);
    color: var(--ink-2);
  }
  .cc {
    padding: 12px 16px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .wcard {
    display: grid;
    gap: 6px;
  }
  .top,
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
    flex-wrap: wrap;
  }
  .now {
    margin: 0;
    font-weight: 600;
  }
  .bar {
    height: 8px;
    border-radius: 999px;
    background: var(--card-line);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--hi);
  }
  .nm {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex: 1 1 200px;
  }
  .nm :global(svg) {
    flex-shrink: 0;
  }
  .nm span {
    display: grid;
    gap: 2px;
  }
  .nm small,
  .quiet {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .num .inp {
    width: 5.5em;
  }
</style>
