<script>
  /**
   * «Eigene Challenge in einem Satz» (Noah «17» 09.12.2026): one line like «5 × Gym im Dezember»; the app shows what it understood (count, sport, period)
   * and only a tap on «Create» starts it (Alles ist ein Vorschlag). The challenge is the counter challenge of that sport (challenge.js newActChallenge,
   * counted from the ticks of the sport, a star when reached), so it also shows on the page of the sport. Below: the counter challenges that run now.
   * Rules: challenges/satz.js. No account, no AI, nothing leaves the device.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { normAct } from '../flow.js';
  import { putSetting } from '../flowdb.js';
  import { actName } from '../flow/ui.svelte.js';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { CHALLENGES_KEY, challengesOf, newActChallenge, challengesFor, actCount } from '../challenge.js';
  import { parseSatz, findAct } from './satz.js';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { t, locale } from '../i18n.svelte.js';
  // `part` (Noah «3a» 01.01.2027): 'running' = only the counter challenges that run now (they stand in «Running now»); 'new' = only the card for starting
  // (without those rows); 'all' = both. `fold`: the sentence and `after` stand behind one closed line «More ways»; `ask` (the question every 10 days) comes first in it and `foldOpen` opens the line while it is due, so the question is seen. `onrunning(n)` tells the page how many run.
  // `title` + `before` + `after`: the page Challenges puts the three ways to start (window, sentence, Draussen) into ONE card under one heading
  // (Noah «jetzt» 11.12.2026, Fund F-17); without them the card stands alone with its own heading.
  let { today, title = null, before = null, after = null, part = 'all', fold = false, foldOpen = false, ask = null, onrunning = null } = $props();

  const q = liveQuery(async () => ({
    acts: (await db.flowActs.toArray()).map(normAct),
    log: await db.flowLog.toArray(),
    all: challengesOf((await db.settings.get(CHALLENGES_KEY))?.value),
  }));
  const data = $derived($q ?? { acts: [], log: [], all: [] });
  let text = $state('');
  let chosen = $state('');
  const day = (x) => new Date(`${x}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' });

  const got = $derived(text.trim() ? parseSatz(text, today) : null);
  const match = $derived(got ? findAct(got.what, data.acts, actName) : {});
  const act = $derived(match.act ?? data.acts.find((a) => a.id === chosen) ?? null);
  const pickable = $derived(match.options ?? data.acts.filter((a) => !a.paused));

  async function create() {
    if (!got || !act) return;
    const c = { ...newActChallenge({ act, times: got.times, until: got.until, today }), from: got.from };
    await putSetting(db, CHALLENGES_KEY, [...data.all, c]);
    text = '';
    chosen = '';
  }
  // the counter challenges that run now (not stopped, not over, not reached)
  const running = $derived(
    data.all
      .filter((c) => c.actId && !c.stopped && c.until >= today && actCount(c, data.log) < c.times)
      .map((c) => ({ c, act: data.acts.find((a) => a.id === c.actId), n: actCount(c, data.log) })),
  );
  $effect(() => {
    onrunning?.(running.length);
  });
  // Delete (the menu «…»): the challenge goes with its star, the ticks stay; asks first and offers Undo
  async function remove(c) {
    if ((await askDelete({ title: t('Delete this challenge?'), text: t('Its star goes with it. Your ticks stay.') })) !== 'delete') return;
    const before = data.all;
    const sid = `ch.${c.id}:1`;
    await deleteWithUndo({
      run: async () => {
        const star = await db.flowStars.get(sid);
        await putSetting(db, CHALLENGES_KEY, before.filter((x) => x.id !== c.id));
        await db.flowStars.delete(sid);
        return { before, star };
      },
      undo: async (saved) => (await putSetting(db, CHALLENGES_KEY, saved.before), saved.star && (await db.flowStars.put(saved.star))),
      text: t('Challenge deleted.'),
      name: t('Challenge|sport'),
    });
  }
  async function stop(c) {
    const before = data.all;
    await deleteWithUndo({
      run: async () => (await putSetting(db, CHALLENGES_KEY, before.map((x) => (x.id === c.id ? { ...x, stopped: true } : x))), before),
      undo: (saved) => putSetting(db, CHALLENGES_KEY, saved),
      text: t('Challenge stopped.'),
      name: t('Challenge|sport'),
    });
  }
</script>

{#snippet satzbody()}
    <label class="in">
      <span class={before ? 'lbl' : 'sr'}>{before ? t('A challenge in one sentence') : t('Your sentence')}</span>
      <input class="inp" type="text" bind:value={text} placeholder={t('For example 5 × gym in December')} autocomplete="off" data-satz-input />
    </label>
    {#if text.trim() && !got}
      <p class="quiet" data-satz-none>{t('I need a number, for example «5 ×», then the sport and when.')}</p>
    {:else if got}
      <div class="pv" data-satz-preview>
        {#if act}
          <p class="mean">
            <b>{t('{n} × {sport}', { n: got.times, sport: actName(act) })}</b>
            {#if got.from === today}{t('until {day}', { day: day(got.until) })}{:else}{t('from {from} until {day}', { from: day(got.from), day: day(got.until) })}{/if}
          </p>
          {#if got.assumed}<p class="quiet">{t('No time named: until the end of the month.')}</p>{/if}
        {:else}
          <p class="quiet">{pickable.length > 1 && match.options ? t('Several sports fit. Which one?') : got.what ? t('I do not know a sport «{name}». Which one?', { name: got.what }) : t('Which sport?')}</p>
        {/if}
        {#if !match.act && pickable.length}
          <div class="opts">
            {#each pickable as a (a.id)}<button type="button" class="btn sm" class:hi={chosen === a.id} aria-pressed={chosen === a.id} onclick={() => (chosen = a.id)}>{actName(a)}</button>{/each}
          </div>
        {/if}
        <button type="button" class="btn hi" disabled={!act} onclick={create} data-satz-create>{t('Create|challenge')}</button>
      </div>
    {:else}
      <p class="quiet">{t('Count, sport and time in one line. Nothing starts before you tap «Create».')}</p>
    {/if}
{/snippet}
{#snippet runrows()}
  {#each running as r (r.c.id)}
    <div class="cc row" data-satz-running={r.c.id}>
      <span class="nm">{t('{n} × {sport}', { n: r.c.times, sport: r.act ? actName(r.act) : r.c.what })}<small>{t('{n} of {total} until {day}', { n: r.n, total: r.c.times, day: day(r.c.until) })}</small></span>
      <ItemMenu name={t('{n} × {sport}', { n: r.c.times, sport: r.act ? actName(r.act) : r.c.what })} verbs={{ remove: () => remove(r.c) }}>
        <button type="button" class="btn sm" onclick={() => stop(r.c)}>{t('End|challenge')}</button>
      </ItemMenu>
    </div>
  {/each}
{/snippet}

{#if part === 'running'}
  {@render runrows()}
{:else}
<section class="blk" aria-labelledby="ch-satz" data-satz>
  <h2 id="ch-satz" class="sh">{title ?? t('A challenge in one sentence')}</h2>
  <div class="cc box">
    {#if before}{@render before()}{/if}
    {#if fold}
      <details class="mehr" data-mehr-wege open={foldOpen}>
        <KlappZeile data-mehr-wege-toggle>{t('More ways')}</KlappZeile>
        <div class="mehrin">
          {#if ask}{@render ask()}{/if}
          {@render satzbody()}
          {#if after}{@render after()}{/if}
        </div>
      </details>
    {:else}
      {@render satzbody()}
      {#if after}{@render after()}{/if}
    {/if}
  </div>
  {#if part === 'all'}{@render runrows()}{/if}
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
  .box,
  .pv {
    display: grid;
    gap: 8px;
  }
  .in {
    display: block;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
  }
  .nm {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .nm small,
  .quiet {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .mean {
    margin: 0;
  }
  .mehrin {
    display: grid;
    gap: 8px;
    padding-top: 4px;
  }
  .opts {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
</style>
