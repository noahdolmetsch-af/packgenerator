<script>
  /**
   * «Vereinfachen» 9 (Noah 01.12.2026, Steckbrief «Selten gebraucht»): Ich › Selten gebraucht (#/me/selten).
   * The functions you did not open for 90 days, from a counter that lives only on this device (lib/selten/nutzung.js).
   * «Nicht für mich» is the mark that already exists (Ruhiger › Ausgeblendet und aus): the app stops suggesting it. Nothing is deleted.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { localDay } from '../lib/localday.js';
  import { FEATURES, featureHref } from '../lib/features.js';
  import { NUTZUNG_KEY, nutzungOf, rareList, MIN_DAYS, DAYS } from '../lib/selten/nutzung.js';
  import { NOT_KEY, notForMeOf, setNotForMe } from '../lib/ruhig/weniger.js';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import { t } from '../lib/i18n.svelte.js';
  import { ChevronRight } from '@lucide/svelte';
  import '../lib/ich/ich.css';

  const STEP = 20;
  let data = $state(null);
  let shown = $state(STEP);
  const today = localDay();
  $effect(() => {
    const sub = liveQuery(async () => {
      const [row, not] = await Promise.all([db.table('meta').get(NUTZUNG_KEY), db.settings.get(NOT_KEY)]);
      return { rec: nutzungOf(row, today), has: !!row, not: notForMeOf(not?.value) };
    }).subscribe({ next: (v) => (data = v), error: () => (data = { rec: nutzungOf(null, today), has: false, not: {} }) });
    return () => sub.unsubscribe();
  });
  const list = $derived(data ? rareList({ rec: data.rec, today, features: FEATURES, notForMe: data.not }) : null);
  const items = $derived((list?.items ?? []).slice().sort((a, b) => t(a.feature.title).localeCompare(t(b.feature.title))));
  const day = (iso) => (iso ? `${iso.slice(8, 10).replace(/^0/, '')}.${iso.slice(5, 7).replace(/^0/, '')}.${iso.slice(0, 4)}` : '');

  // read and write in one step, so a visit noted at the same moment is not lost
  const change = (fn) =>
    db.transaction('rw', db.table('meta'), async () => {
      const cur = nutzungOf(await db.table('meta').get(NUTZUNG_KEY), today);
      await db.table('meta').put({ key: NUTZUNG_KEY, ...fn(cur) });
      return cur;
    });
  const setOn = (on) => change((cur) => ({ ...cur, on }));
  async function clear() {
    const before = await change((cur) => ({ ...cur, since: today, seen: {} }));
    offerDone(t('The counter is empty.'), () => change(() => before));
  }
  async function notForMe(r) {
    const name = t(r.feature.title);
    const before = data.not;
    await db.settings.put({ key: NOT_KEY, value: r.ids.reduce((m, id) => setNotForMe(m, id, '', today), before) });
    offerDone(t('{name} is not for you; it stays findable.', { name }), () => db.settings.put({ key: NOT_KEY, value: before }));
  }
</script>

<div class="ich-page selten" data-page="selten">
  <VeloHead crumbs={[{ label: t('Me|place'), href: '#/me' }]} title={t('Rarely used')} sub={t('What you have not opened for a long time, so you decide what stays in sight')} />
  {#if data && list}
    {#if !data.rec.on}
      <Empty text={t('Counting is off. Nothing is noted about which pages you open.')} action={{ label: t('Count my use'), onclick: () => setOn(true) }} />
    {:else if !list.ready}
      <Empty text={t('Counting since {day}. The first results come after {n} days, on {from}.', { day: day(list.since), n: MIN_DAYS, from: day(list.from) })} action={{ label: t('Stop counting'), onclick: () => setOn(false) }} />
    {:else if !items.length}
      <Empty text={t('You opened everything you can see within {n} days.', { n: DAYS })} action={{ label: t('Stop counting'), onclick: () => setOn(false) }} />
    {:else}
      <section class="ich-sec" data-selten-list aria-labelledby="se-h">
        <div class="ich-h"><div><h2 id="se-h">{t('Not opened for {n} days', { n: DAYS })} <small class="n num">{items.length}</small></h2><p class="ich-hs">{t('Counting since {day}. «Not for me» only stops suggestions; the page, its address and the search stay.', { day: day(list.since) })}</p></div></div>
        <ul class="card ich-list">
          {#each items.slice(0, shown) as r (r.feature.id)}
            <li class="se-row" data-selten-row={r.feature.id}>
              <a class="ich-row" href={featureHref(r.feature)}>
                <span class="ich-m"><b>{t(r.feature.title)}</b><small>{r.last ? t('Last opened {day}', { day: day(r.last) }) : t('Not opened since counting began')}{r.ids.length > 1 ? ` · ${t('{n} functions on this page', { n: r.ids.length })}` : ''}</small></span>
                <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
              </a>
              <button type="button" class="btn btn-link se-no" onclick={() => notForMe(r)}>{t('Not for me')}</button>
            </li>
          {/each}
        </ul>
        {#if items.length > shown}<p class="se-more"><button type="button" class="btn btn-link" onclick={() => (shown += STEP)}>{t('Show more')}</button></p>{/if}
      </section>
    {/if}
    <section class="ich-sec se-set" aria-labelledby="se-s">
      <div class="ich-h"><div><h2 id="se-s">{t('The counter')}</h2></div></div>
      <div class="card se-card">
        <label class="se-sw"><input type="checkbox" checked={data.rec.on} onchange={(e) => setOn(e.currentTarget.checked)} data-selten-on /> {t('Count my use')}</label>
        <p class="ich-help">{t('Only the last day you opened a page is noted, only on this device. It is not in the backup, not in the device sync and never leaves the device.')}</p>
        <button type="button" class="btn" onclick={clear} data-selten-clear>{t('Empty the counter')}</button>
        <p class="ich-help">{t('«Not for me» marks come back in')} <a href="#/me/ruhig">{t('Calm and personal')}</a>.</p>
      </div>
    </section>
  {/if}
</div>

<style>
  .selten .se-row {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .selten .se-row .ich-row {
    flex: 1;
    min-width: 0;
  }
  .selten .se-no {
    flex: none;
    min-height: var(--tap);
    padding-inline: var(--sp-2);
  }
  .selten .se-more {
    margin: var(--sp-2) 0 0;
  }
  .selten .se-card {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-3);
  }
  .selten .se-sw {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--tap);
  }
</style>
