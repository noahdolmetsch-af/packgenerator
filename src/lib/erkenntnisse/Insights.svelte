<script>
  import KlappZeile from '../ui/KlappZeile.svelte';
  /**
   * «Erkenntnisse» (Noah 19.10.2026 «4b» + «zusätzlich eine eigene Seite»): what goes together in your data,
   * one sentence each (erkenntnisse.js). In the Auswertung (compact: the three strongest and a link) and on
   * its own page Ich › Erkenntnisse (#/me/insights, everything, also what is still waiting for days).
   * Noah 19.10.2026 «2a 3a 4a und b möglich»: also weather and daylight, appointments per day and every own
   * number question; on the page each own question can be switched off.
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Lightbulb, HeartPulse, Hourglass, ChevronRight, ChevronDown, Lock, FlaskConical, Check, TrendingUp, Sparkles } from '@lucide/svelte';
  import { db } from '../db.js';
  import { historyQuery } from '../abdb.js';
  import { localDay } from '../localday.js';
  import { t, tn, num as fmt } from '../i18n.svelte.js';
  import ErkenntnisBeleg from './ErkenntnisBeleg.svelte';
  import { pairBeleg } from './beleg.js';
  import { insights, rhrHigh, lastDays, ownNumberQuestions, leversOf, leverId, soonOf, isLever, expMetricOf, certaintyOf, MIN_DAYS, SURE_DAYS, WINDOW_DAYS, OWN_OFF_KEY } from '../erkenntnisse.js';
  import { seriesOf } from './serie.js';
  import Sicherheit from '../flow/form/Sicherheit.svelte';
  import { keepDayWeather, loadDayData } from '../daydata.js';
  import { configOf } from '../abfragen.js';
  import { sentenceOf, xText, leverLine, tipOf, cap, SHORT, rangeText, valOf, askOfLever, lagAfter } from './words.js';
  import { bestBand, newThisWeek } from './muster.js';
  import Muster from './Muster.svelte';
  import { counterDays } from '../ruhig/herkunft.js';
  import { dmy } from '../ruhig/base.js';
  import { countedActs } from './aktiv.js';
  import { actName } from '../flow/ui.svelte.js';
  import MitOhne from './MitOhne.svelte';
  import { settingQ } from '../ruhig/store.js';
  import { EXP_KEY, expsOf, expState } from '../ruhig/versuche.js';
  import { startLeverTry } from '../weiss/hebeltest.js';
  import { lastDoneTry } from '../ruhig/nachpruefung.js';
  import VersuchErgebnis from '../ruhig/VersuchErgebnis.svelte';
  import { HOME_PLACE } from '../know.js';
  import { readRueck, rejectedIds } from '../weiss/rueckmeldung.js';
  import { loadWork, addDays as addDaysW } from '../arbeit/arbeit.js';
  import ArbeitQuelle from '../arbeit/ArbeitQuelle.svelte';
  import Jahresmuster from '../idealwoche/Jahresmuster.svelte';
  import { readRows as readPulse } from '../flow/medpuls.js';
  import '../abfragen/ab.css';

  let { compact = false, idp = 'ek' } = $props();
  // «Erkenntniskarten» (P1 Soll-Ist, Noah «3b» 16.12.2026): the same proof line as Stand, Wochenblick and Verlauf: how sure and the two groups
  const belegOf = (x) => {
    const b = pairBeleg(x);
    return b ? { ...b, level: certaintyOf(x), vars: { ...b.vars, x: xText(t, v, ownName, x.x, x.cut) } } : { key: '{n} days|beleg', vars: { n: x.n }, level: certaintyOf(x) };
  };
  const today = localDay();
  const hist = historyQuery();
  const healthQ = liveQuery(() => db.healthDays.toArray());
  const logQ = liveQuery(() => db.flowLog.where('actId').equals('meditation').toArray());
  const pulseQ = liveQuery(() => readPulse(db).catch(() => [])); // «Meditations-Puls» (Noah 21.12.2026 «5a»): the drop of the pulse in a meditation is a value here too
  let dayQ = $state(liveQuery(() => loadDayData(db)));
  const offQ = liveQuery(async () => (await db.settings.get(OWN_OFF_KEY))?.value ?? []);
  const placeQ = liveQuery(async () => !!(await db.settings.get(HOME_PLACE))?.value);
  // the activities of Aktiv as Analyse counts them (ticks plus Strava sports without a tick)
  const actsQ = liveQuery(() => countedActs(db));
  const expQ = settingQ(EXP_KEY);
  // «Arbeit» (Noah «1-5a» 19.12.2026, Frage 3a): the hours of work of the window (activity, calendar words, fixed lessons)
  const workQ = liveQuery(() => loadWork(db, addDaysW(today, -WINDOW_DAYS - 1), today, today));
  // the weather of the last days, quietly, at most once a day (daydata.js); when new days came, read them
  // again, because the first read can run before the weather is kept and then sometimes missed it
  onMount(() => void keepDayWeather(db).then((got) => got && (dayQ = liveQuery(() => loadDayData(db)))).catch(() => {}));
  /** Every own number question (scale or number), and those that count (not switched off). */
  const ownAll = $derived(ownNumberQuestions(configOf($hist?.cfg).own));
  const own = $derived(ownNumberQuestions(ownAll, $offQ ?? []));
  const series = $derived(
    seriesOf({ rows: $hist?.rows ?? [], health: $healthQ ?? [], log: $logQ ?? [], days: lastDays(today, WINDOW_DAYS + 1), weather: $dayQ?.weather, events: $dayQ?.events, outdoor: $dayQ?.outdoor, own, acts: $actsQ, work: $workQ, pulse: $pulseQ ?? [] }),
  );
  const all = $derived(insights(series, today, { own }));
  const shown = $derived(all.filter((x) => x.shown));
  /** Waiting: only pairs whose first value has data at all (no weather without a home place, no calendar without Google); soon: from 7 days; first: a first trend. */
  const soon = $derived(soonOf(all, series, today));
  const waiting = $derived(soon.waiting);
  // «Stimmt nicht» (Was die App über dich weiss): a lever you called wrong stays out here too; one quiet line says so and leads back
  const rueckQ = liveQuery(() => readRueck(db));
  const hiddenLevers = $derived(rejectedIds($rueckQ ?? {}, 'lever.'));
  const levers = $derived(leversOf(all, undefined, hiddenLevers));
  const span = lastDays(today, WINDOW_DAYS);
  /** What is new this week: shown today but not a week ago, or clearly stronger. */
  const fresh = $derived(compact ? [] : newThisWeek(series, today, { own }));
  /** The best range of x for the row that is open, and the days against its sentence. */
  const bandOf = (x) => bestBand(x, series, span);
  const counterOf = (x) => counterDays(x, series, span);
  /** The row that is open (its picture shows), «lev:<id>» for a lever. */
  let openId = $state('');
  const toggle = (id) => (openId = openId === id ? '' : id);

  async function toggleOwn(id, on) {
    await db.transaction('rw', db.settings, async () => {
      const off = new Set((await db.settings.get(OWN_OFF_KEY))?.value ?? []);
      if (on) off.delete(id);
      else off.add(id);
      await db.settings.put({ key: OWN_OFF_KEY, value: [...off] });
    });
  }
  const rhr = $derived(rhrHigh($healthQ ?? [], today));
  /** The newest recovery note of the series (form.js noteSeries) and its day, or null. */
  const lastNote = $derived.by(() => {
    const d = Object.keys(series?.recov ?? {}).sort().at(-1);
    return d ? { d, n: series.recov[d] } : null;
  });

  const v = (x) => fmt(x);
  /** The text of an own question or an activity as the user typed it (never through t()). */
  const ownName = (key) => (key.startsWith('act:') ? actName(($actsQ?.acts ?? []).find((a) => a.id === key.slice(4))) : (ownAll.find((q) => `own:${q.id}` === key)?.text ?? ''));
  const nameOf = (key) => (key.startsWith('own:') || key.startsWith('act:') ? ownName(key) : t(NAME[key]));
  const NAME = { hrv: 'HRV', sleepH: 'Sleep (Fitbit)', sleepFelt: 'Sleep felt', battery: 'Battery', mood: 'Mood', sat: 'Satisfaction', km: 'Bike km', med: 'Meditation', steps: 'Steps', rhr: 'Resting pulse', azm: 'Active zone minutes', tmax: 'Daily high', sunH: 'Sunshine', lightH: 'Daylight', rainMm: 'Rain', evts: 'Appointments', work: 'Work|act', strain: 'Demanding day', eat: 'Eating|insight', late: 'Late meal|insight', pulsdrop: 'Pulse drop in meditation', recov: 'Recovery note', 'combo:rest': 'Night and outdoors', 'combo:hard': 'Hard day, short night' };
  const sentence = (x) => sentenceOf(t, v, ownName, x);
  const list = $derived(compact ? shown.slice(0, 3) : shown);
  const leverText = (x) => leverLine(t, v, ownName, x);
  const withText = (x) => t('With {x}', { x: xText(t, v, ownName, x.x, x.cut) });

  /** The tries that run or wait (Eigene Experimente): a lever only starts one when none with the same question is open. */
  const exps = $derived(expsOf($expQ));
  const askOf = (x) => askOfLever(t, v, ownName, x);
  const openTry = (x) => exps.find((e) => e.q === askOf(x) && ['soon', 'running', 'review'].includes(expState(e, today)));
  let startedId = $state('');
  /** «Test 14 days»: a try with an end in Eigene Experimente, measured by the value of y (the look back compares the 14 days with the 14 before). */
  async function startTry(x) {
    if (openTry(x)) return;
    if (await startLeverTry({ q: askOf(x), change: t('Aim for: {x}', { x: xText(t, v, ownName, x.x, x.cut) }), today, metric: expMetricOf(x.y) })) startedId = x.id;
  }
</script>

{#snippet bandBlock(x)}
  {@const b = bandOf(x)}
  {#if b}
    <div class="band" data-best-band>
      <b>{t('Best range: {r}', { r: rangeText(t, v, x.x, b.from, b.to) })}</b>
      <small>{t('{y} {m} there, {o} in the other two thirds.', { y: nameOf(x.y), m: valOf(v, x.y, b.mean), o: valOf(v, x.y, b.rest) })}</small>
      <ul>
        {#each b.rows as r (r.from ?? 'lo')}
          <li class:best={r.from === b.from}><span>{rangeText(t, v, x.x, r.from, r.to)}</span><span class="num">{valOf(v, x.y, r.mean)} · {tn(r.n, '{n} day', '{n} days')}</span></li>
        {/each}
      </ul>
    </div>
  {/if}
{/snippet}

{#snippet counterBlock(x)}
  {@const c = counterOf(x)}
  {#if c.counter.length}
    <p class="counter" data-counter-days>
      {tn(c.counter.length, 'Against it: {n} day', 'Against it: {n} days')} {t('of {m}', { m: c.counter.length + c.fit.length })}
      <small>{c.counter.slice(0, 3).map((d) => dmy(d.day)).join(', ')}{c.counter.length > 3 ? ' …' : ''}</small>
      <a href="#/me/ruhig/herkunft?open=counter">{t('All counter-examples')}</a>
    </p>
  {/if}
{/snippet}

{#snippet detail(x)}
  <div class="detail" data-insight-detail={x.id}>
    <MitOhne row={x} yName={t(SHORT[x.y])} withText={withText(x)} withoutText={t('Otherwise')} />
    {@render bandBlock(x)}
    {@render counterBlock(x)}
    {#if isLever(x.x)}
      {#if openTry(x) || startedId === x.id}
        <p class="tried" data-try-running><Check size={16} aria-hidden="true" /><span>{t('Your try runs.')} <a href="#/me/ruhig/versuche">{t('Open the try')}</a></span></p>
      {:else if lastDoneTry(exps, askOf(x), today)}
        <VersuchErgebnis e={lastDoneTry(exps, askOf(x), today)} />
      {:else}
        <button type="button" class="btn" onclick={() => startTry(x)} data-try-start><FlaskConical size={16} aria-hidden="true" />{t('Test it for 14 days')}</button>
        <p class="ich-hs">{t('Starts a try with an end in «Experiment mit Ende». After 14 days the app shows the result next to the 14 days before.')}</p>
      {/if}
    {/if}
  </div>
{/snippet}

<section class="ich-sec ek" aria-labelledby="{idp}-h" data-section="insights">
  {#if compact}<div class="ich-h"><div><h2 id="{idp}-h">{t('Insights')}</h2><p class="ich-hs">{t('what goes together in your data, the last {n} days', { n: WINDOW_DAYS })}</p></div></div>{/if}
  {#if rhr}
    <div class="card pad note" data-rhr-high>
      <HeartPulse size={20} aria-hidden="true" />
      <p>{t('Your resting pulse has been above your normal ({n}) for {d} days: {list}. Maybe keep an eye on recovery.', { n: v(rhr.normal), d: rhr.last.length, list: rhr.last.join(', ') })}</p>
    </div>
  {/if}
  {#if fresh.length}
    <div class="card pad fresh" data-fresh>
      <b class="wh"><Sparkles size={16} aria-hidden="true" /> {t('New this week')}</b>
      <ul class="wl">
        {#each fresh as x (x.id)}<li data-fresh-item={x.id}><span><b>{sentence(x)}</b></span><small class="num">{x.fresh === 'stronger' ? t('clearer than a week ago') : t('found this week')}</small></li>{/each}
      </ul>
    </div>
  {/if}
  {#if !compact && levers.length}
    <div class="card pad lev" data-levers>
      <b class="wh">{t('Your strongest levers')}</b>
      <p class="ich-hs">{t('What you can do yourself, and what it went with in your last {n} days. Tap one to see the days.', { n: WINDOW_DAYS })}</p>
      <ol class="ins">
        {#each levers as x (x.id)}
          <li data-lever={x.id}>
            <TrendingUp size={16} aria-hidden="true" />
            <div class="rowc">
              <button type="button" class="row" aria-expanded={openId === `lev:${x.id}`} onclick={() => toggle(`lev:${x.id}`)}>
                <span><b>{leverText(x)}</b><small>{tipOf(t, ownName, x)} · {tn(x.n, '{n} day', '{n} days')}</small></span>
                <ChevronDown size={16} aria-hidden="true" class="chev" />
              </button>
              {#if openId === `lev:${x.id}`}{@render detail(x)}{/if}
            </div>
          </li>
        {/each}
      </ol>
    </div>
  {/if}
  {#if !compact && hiddenLevers.size}<p class="ich-hs" data-levers-hidden>{tn(hiddenLevers.size, '{n} lever left out because you said «Does not fit».', '{n} levers left out because you said «Does not fit».')} <a href="#/me/weiss">{t('What the app knows about you')}</a></p>{/if}
  {#if !compact}<div class="ich-h"><div><h2 id="{idp}-h">{t('All that goes together')}</h2><p class="ich-hs">{t('what goes together in your data, the last {n} days', { n: WINDOW_DAYS })}</p></div></div>{/if}
  {#if list.length}
    <ul class="card pad ins">
      {#each list as x (x.id)}
        <li data-insight={x.id}>
          <Lightbulb size={16} aria-hidden="true" />
          {#if compact}
            <span><b>{sentence(x)}</b><small class="num">{tn(x.n, '{n} day', '{n} days')} · {nameOf(x.x)} → {nameOf(x.y)}</small><ErkenntnisBeleg b={belegOf(x)} /></span>
          {:else}
            <div class="rowc">
              <button type="button" class="row" aria-expanded={openId === x.id} onclick={() => toggle(x.id)}>
                <span><b>{sentence(x)}</b><small class="num">{tn(x.n, '{n} day', '{n} days')} · {nameOf(x.x)} → {nameOf(x.y)}</small><ErkenntnisBeleg b={belegOf(x)} /></span>
                <ChevronDown size={16} aria-hidden="true" class="chev" />
              </button>
              {#if openId === x.id}{@render detail(x)}{/if}
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {:else}
    <p class="card pad wait" data-insights-none><Hourglass size={16} aria-hidden="true" /><span>{t('Nothing clear yet. Insights show from {n} days with both values.', { n: MIN_DAYS })}</span></p>
  {/if}
  {#if !compact && waiting.length}
    <div class="card pad soon" data-soon>
      <b class="wh"><Hourglass size={16} aria-hidden="true" /> {soon.soon.length ? tn(soon.soon.length, 'Soon visible: {n} link', 'Soon visible: {n} links') : t('Still collecting days')}</b>
      {#if soon.first}
        <p class="first" data-soon-first>{t('A first trend, not sure yet:')} <b>{sentence(soon.first)}</b> <small class="num">({tn(soon.first.n, '{n} day', '{n} days')})</small> <Sicherheit level="few" /></p>
      {/if}
      <details class="wd" data-waiting-all>
        <KlappZeile>{t('Everything that is still collecting days')}</KlappZeile>
        <ul class="wl">
          {#each waiting as x (x.id)}<li data-waiting={x.id}><span>{nameOf(x.x)} → {nameOf(x.y)}{#if x.lag}{' '}· {lagAfter(t, x.lag)}{/if}</span><small class="num">{t('{n} of {m} days', { n: x.n, m: MIN_DAYS })}</small></li>{/each}
        </ul>
      </details>
    </div>
  {/if}
  {#if !compact}<Muster {series} {today} />{/if}
  {#if !compact}<Jahresmuster {today} />{/if}
  {#if !compact}
    <div class="card pad src" data-insights-sources>
      <b class="wh">{t('Also compared')}</b>
      <p class="ich-hs">{t('The weather and daylight of each day at your home place, and how many appointments your Google calendar had. Both are kept quietly on this device.')}</p>
      <p class="ich-hs">{t('The minutes outdoors of your outdoor challenge (Strava, watch and by hand, the same as on Today) are compared with your mood, satisfaction and battery of the same day.')}</p>
      <p class="ich-hs" data-recov-note>{t('The recovery note: one value from 0 to 100 for each day, made from your resting pulse, your HRV and the night\'s sleep against your own last 12 months (60 means resting pulse and HRV as usual for you and 7 h 30 of sleep). Every lever above is compared with it on the day after, and it is compared with how you feel. It exists on almost every day the watch delivered, also where you gave no answer.')}{#if lastNote}{' '}{t('Latest note: {n} on {d}.', { n: v(lastNote.n), d: dmy(lastNote.d) })}{/if}</p>
      <p class="ich-hs" data-guard-note>{t('Two days or three days later, and two things together (a long night and an hour outdoors, a demanding day and a short night): these are compared too, but they show only with a strict check: at least 30 days, a clear link, the same direction in the first and in the second half of the period, and for two things together better than each of them alone and than neither.')}</p>
      <p class="ich-hs">{t('Every activity you tick in Aktiv (training, sauna, cold water, friends, meditation, habits) is compared with your sleep, resting pulse, HRV, battery and mood, on the day and the day after. An activity needs 6 ticked days first.')}</p>
      <ArbeitQuelle />
      {#if $placeQ === false}<p class="ich-hs" data-insights-noplace>{t('No home place yet: set it under Me › Settings › Home place, then the weather is compared too.')}</p>{/if}
      {#if ownAll.length}
        <b class="wh">{t('Your own questions')}</b>
        <p class="ich-hs">{t('Every own question with a number or a scale is compared with your mood and battery. Switch one off if it does not belong here.')}</p>
        <ul class="wl">
          {#each ownAll as q (q.id)}
            <li>
              <label class="ownrow" data-insights-own={q.id}>
                <span>{q.text}</span>
                <span class="ab-sw"><input type="checkbox" role="switch" checked={!($offQ ?? []).includes(q.id)} onchange={(e) => toggleOwn(q.id, e.currentTarget.checked)} /></span>
              </label>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  {/if}
  {#if !compact}
    <details class="wd how" data-insights-how>
      <KlappZeile>{t('How it is counted')}</KlappZeile>
      <p class="ich-hs">{t('The app looks at the last {n} days and at the days that have both values. From {m} days it says whether the two go up and down together (rank correlation); it shows a sentence only when they do so clearly enough.', { n: WINDOW_DAYS, m: MIN_DAYS })}</p>
      <p class="ich-hs">{t('Lots of data: it goes together clearly and the sentence rests on at least {n} days. Little data: it goes together, but less clearly or on fewer days. Too little data: first days only, nothing to say yet.', { n: SURE_DAYS })}</p>
    </details>
  {/if}
  <p class="local"><Lock size={16} aria-hidden="true" /><span>{t('Going together is not a cause. Only to look at, never a diagnosis. Everything stays on the device.')}</span></p>
  {#if compact}<a class="btn" href="#/me/insights" data-insights-all>{t('All insights')}<ChevronRight size={16} aria-hidden="true" /></a>{/if}
</section>

<style>
  .ins :global(.sg) {
    margin-top: 6px;
    width: fit-content;
  }
  .how {
    margin: 0 0 8px;
  }
  .pad {
    padding: 14px 16px;
  }
  .note {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    margin-bottom: 10px;
  }
  .note :global(svg),
  .ins :global(svg) {
    flex: none;
    margin-top: 3px;
  }
  .note p {
    margin: 0;
    overflow-wrap: break-word;
  }
  .ins,
  .wl {
    margin: 0;
    list-style: none;
  }
  .ins li {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .ins li:first-child {
    border-top: 0;
  }
  .ins li span {
    display: grid;
    gap: 2px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .ins b {
    font-weight: 500;
  }
  .ins small,
  .wl small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .lev,
  .soon {
    display: grid;
    gap: 6px;
    margin-bottom: 10px;
  }
  .fresh {
    display: grid;
    gap: 6px;
    margin-bottom: 10px;
  }
  .band {
    display: grid;
    gap: 4px;
    width: 100%;
    max-width: 420px;
  }
  .band small,
  .counter small {
    color: var(--ink-3);
  }
  .band ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .band li {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding: 3px 6px;
    border-radius: 6px;
    font-size: var(--fs-small);
  }
  .band li.best {
    background: var(--accent-soft);
    font-weight: 600;
  }
  .lev p,
  .soon p {
    margin: 0;
  }
  .lev .ins {
    padding: 0;
  }
  .rowc {
    flex: 1;
    min-width: 0;
  }
  .row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    width: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
    min-height: 32px;
  }
  .row span {
    display: grid;
    gap: 2px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .row :global(.chev) {
    flex: none;
    margin-top: 3px;
    color: var(--ink-3);
    transition: transform 0.15s;
  }
  .row[aria-expanded='true'] :global(.chev) {
    transform: rotate(180deg);
  }
  .row:focus-visible {
    outline: 2px solid var(--focus);
    outline-offset: 2px;
  }
  .detail {
    display: grid;
    gap: 8px;
    padding: 4px 0 8px;
    justify-items: start;
  }
  .detail p {
    margin: 0;
  }
  .tried {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .first {
    color: var(--ink-2);
  }
  .wait {
    display: flex;
    gap: 8px;
    align-items: center;
    color: var(--ink-3);
  }
  .wh {
    font-weight: 600;
  }
  .wl {
    padding: 0;
  }
  .wl li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 6px 0;
    border-top: 1px solid var(--line);
    overflow-wrap: break-word;
  }
  .src {
    display: grid;
    gap: 6px;
    margin-bottom: 10px;
  }
  .src p {
    margin: 0;
  }
  .ownrow {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    width: 100%;
    overflow-wrap: break-word;
  }
  .local {
    display: flex;
    gap: 8px;
    align-items: center;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ek :global(.btn) {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
</style>
