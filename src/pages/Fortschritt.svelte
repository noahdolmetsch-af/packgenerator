<script>
  /**
   * «Mein Fortschritt» (Noah 21.12.2026 «1a», Klicktest Auswerten live, Vorschlag C1): #/auswerten/fortschritt, a tab of Verlauf. Up to eight lines of
   * the progress that was spread over six places: hours and metres against the same days last year, watt per heartbeat on calm rides, the pace of calm
   * runs, the easy part of the pulse time, resting pulse, HRV and VO₂max. Each line says «now against before», ONE word for the direction and how many
   * units or days stand behind it. Only looking: no line is rated, nothing is advised. The rules are in lib/auswerten/fortschritt.js and use the
   * places that already count (wochenzahlen.js, sportverlauf.js, the catalogue of Analyse).
   */
  import { liveQuery } from 'dexie';
  import { ChevronRight, TrendingUp } from '@lucide/svelte';
  import AreaTile from '../lib/ui/AreaTile.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import { db } from '../lib/db.js';
  import { readLite } from '../lib/actlite.js';
  import { analyseData } from '../lib/analyse/data.svelte.js';
  import { analyseGroups, itemsByKey } from '../lib/analyse/catalog.js';
  import { numHref } from '../lib/analyse/zahlweg.js';
  import { loadSportUnits } from '../lib/training/wochenzahlen.js';
  import { rideHmByDay } from '../lib/flow/msdata.js';
  import { zones } from '../lib/strava/zones.svelte.js';
  import { fortschritt } from '../lib/auswerten/fortschritt.js';
  import { addDays } from '../lib/analyse.js';
  import { localDay } from '../lib/localday.js';
  import { hoursMin } from '../lib/charts/exact.js';
  import { t, tn, num } from '../lib/i18n.svelte.js';

  const today = localDay();
  const data = analyseData({ from: () => addDays(today, -400) });
  const groups = $derived(analyseGroups({ table: data.table, weights: data.weights, ctx: data.ctx, acts: data.acts, log: data.log, ownKeys: data.ownKeys, period: 30 }));
  const byKey = $derived(itemsByKey(groups));
  const q = liveQuery(async () => {
    const [su, rows, set] = await Promise.all([loadSportUnits(db), readLite(db, (T) => T.toArray()), db.settings.get('strava')]);
    return { units: su.move, rows, hm: rideHmByDay(rows, set?.value?.ignore) };
  });
  const src = $derived($q);
  const lines = $derived(
    src && !data.loading
      ? fortschritt({ today, units: src.units, hm: src.hm, rows: src.rows, z2top: zones.bounds?.[1] ?? null, bounds: zones.bounds ?? null, get: (key) => (d) => byKey.get(key === 'vo2' ? 'vo2max' : key)?.get?.(d) ?? null })
      : null,
  );

  const pace = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')} min/km`;
  /** key → the title, how a value reads, where the numbers are */
  const LINE = {
    hours: { name: () => t('Time in motion this year'), fmt: (v) => hoursMin(v), more: () => ({ href: '#/auswerten/sportjahr', label: t('Sports year') }), against: () => t('the same days last year') },
    climb: { name: () => t('Metres climbed by bike this year'), fmt: (v) => `${num(v)} m`, more: () => ({ href: '#/auswerten/sportjahr/bike', label: t('Bike year') }), against: () => t('the same days last year') },
    watt: { name: () => t('Watt per heartbeat on calm rides'), fmt: (v) => num(v), more: () => ({ href: '#/auswerten/sportjahr/bike', label: t('Bike year') }), against: () => t('the 90 days before') },
    pace: { name: () => t('Pace of calm runs'), fmt: pace, more: () => ({ href: '#/auswerten/sportjahr/run', label: t('Run year') }), against: () => t('the half year before') },
    easy: { name: () => t('Easy part of the pulse time (zones 1 and 2)'), fmt: (v) => `${num(v)} %`, more: () => ({ href: '#/flow/form', label: t('Form and recovery') }), against: () => t('the 90 days before') },
    rhr: { name: () => t('Resting pulse, mean of 4 weeks'), fmt: (v) => `${num(v)} bpm`, more: () => ({ href: numHref({ key: 'rhr' }), label: t('Resting pulse') }), against: () => t('the 4 weeks before') },
    hrv: { name: () => t('HRV, mean of 4 weeks'), fmt: (v) => `${num(v)} ms`, more: () => ({ href: numHref({ key: 'hrv' }), label: t('HRV') }), against: () => t('the 4 weeks before') },
    vo2: { name: () => t('VO₂max, mean of a month'), fmt: (v) => num(v), more: () => ({ href: numHref({ key: 'vo2max' }), label: t('VO₂max') }), against: () => t('the month 3 months ago') },
  };
  const wordOf = (l) => (l.key === 'pace' ? (l.word === 'up' ? t('faster') : l.word === 'down' ? t('slower') : t('the same')) : l.word === 'up' ? t('higher') : l.word === 'down' ? t('lower') : t('the same'));
  const basisOf = (l) => {
    const v = { a: num(l.nNow), b: num(l.nBefore) };
    if (l.basis === 'rides') return t('{a} against {b} rides', v);
    if (l.basis === 'runs') return t('{a} against {b} runs', v);
    if (l.basis === 'days') return t('{a} against {b} days with a value', v);
    if (l.basis === 'values') return t('{a} against {b} measurements', v);
    return t('{a} against {b} units', v);
  };
</script>

<div class="fo" data-page="fortschritt" data-fortschritt>
  <header class="ph">
    <h1 class="title"><AreaTile place="analysis" />{t('My progress')}</h1>
    <p class="sub">{t('What changed in your training and your body: now against before, one word each. Only to look at, nothing is rated.')}</p>
  </header>

  {#if !lines}
    <p class="load" role="status">{t('Counting …')}</p>
  {:else if !lines.length}
    <Empty icon={TrendingUp} title={t('Not enough to compare yet')} text={t('A line shows up as soon as there are enough units or days on both sides. Connect Strava or Fitbit, or tick off your sports for a few weeks.')} action={{ label: t('See where your numbers come from'), href: '#/auswerten/quellen' }} />
  {:else}
    <ul class="ls">
      {#each lines as l (l.key)}
        {@const c = LINE[l.key]}
        {@const m = c.more()}
        <li class="card ln" data-fortschritt-line={l.key} data-word={l.word}>
          <div class="hd">
            <h2>{c.name()}</h2>
            <span class="w w-{l.word}" data-fortschritt-word>{wordOf(l)}</span>
          </div>
          <p class="v num"><b>{c.fmt(l.now)}</b> <span>{t('against {b} in {when}', { b: c.fmt(l.before), when: c.against() })}</span></p>
          <p class="bs"><span>{basisOf(l)}</span> · <a href={m.href}>{m.label} ›</a></p>
        </li>
      {/each}
    </ul>
    <p class="cap">{t('The word only says in which direction the number moved, never whether that is good or bad. A line stays away when there is too little data on one side.')}</p>
  {/if}

  <!-- «Als Nächstes» -->
  <section class="next" aria-labelledby="fo-next-h">
    <h2 id="fo-next-h" class="nh">{t('What next?')}</h2>
    <p class="nl">
      <a href="#/auswerten/sportjahr" data-fortschritt-sportjahr>{t('Sports year')} <ChevronRight size={14} aria-hidden="true" /></a>
      <a href="#/auswerten/fragen" data-fortschritt-fragen>{t('Questions|tab')} <ChevronRight size={14} aria-hidden="true" /></a>
    </p>
  </section>
</div>

<style>
  .fo {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    min-width: 0;
  }
  .ph .sub {
    margin: var(--sp-1) 0 0;
    color: var(--ink-3);
    font: 400 var(--fs-body) / 1.45 var(--font-body);
  }
  .load,
  .cap {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ls {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  @media (min-width: 900px) {
    .ls {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .ln {
    display: grid;
    gap: var(--sp-1);
    min-width: 0;
    padding: var(--sp-3) var(--sp-4);
  }
  .hd {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .hd h2 {
    margin: 0;
    font-size: var(--fs-body);
    font-weight: 500;
  }
  .w {
    flex: none;
    padding: 2px 10px;
    border-radius: 999px;
    background: var(--l2-soft);
    color: var(--ink);
    font-size: var(--fs-small);
  }
  .v {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .v span {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .bs {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .next .nh {
    margin: 0 0 var(--sp-1);
    font-size: var(--fs-small);
    color: var(--ink-3);
    font-weight: 500;
  }
  .nl {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-3);
    margin: 0;
  }
  .nl a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
  }
</style>
