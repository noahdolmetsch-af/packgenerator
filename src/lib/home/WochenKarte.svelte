<script>
  /**
   * «Wochenrückblick» as a card on Heute (Noah 10.11.2026 «1b»; Noah 19.11.2026 «3a»: the window «Your week in review» stays).
   * From Sunday 17:00 until Monday 12:00 (it also carries what the window «Your week in review» showed, Noah 22.11.2026 Schritt F: the surprises of the week): the finished week in three numbers, on Sundays the own tasks that slide to Monday,
   * and the way on to the review and to «Woche planen». «Not today» puts it away until tomorrow; the main button until
   * next Sunday. A line «New in the app» counts the changes of the week and links to «What is new» (Noah 21.11.2026 «4a»). Nothing is loaded outside its time. The rules are in home/wochenkarte.js, the numbers in weekreview.js.
   */
  import { liveQuery } from 'dexie';
  import { ChevronRight, CalendarCheck, BookOpen } from '@lucide/svelte';
  import { ops } from '../bedienung.svelte.js'; // «Deine Woche als Geschichte» (UX mutiger, Probe 4): its one line on Sunday, behind its switch
  import { storyHref } from '../woche/geschichte.js';
  import { db } from '../db.js';
  import { weekQuery } from '../woche/load.js';
  import { buildWeek, PLANNED_KEY } from '../woche.js';
  import { weekClose } from '../woche/abschluss.js';
  import { SLEEP_Q, MOOD_Q, weekFive, weekSums, hasAnything, diffText } from '../weekreview.js';
  import { dayDots, usualWeek } from '../weekrhythm.js';
  import { normAct, tripDays } from '../flow.js';
  import { isMedAct } from '../flow/hobby/medstart.js';
  import { OUTDOOR_KEY, outdoorOf, withWatch } from '../outdoor.js';
  import { weekStand } from './wochenstand.js';
  import { PLAN_KEY, planOf, shiftDay } from '../training.js';
  import { dauerSek } from '../dauer.js';
  import { homeTrips } from './heute.js';
  import { dayOfStamp as dayOf } from './windows.js';
  import { CARD_KEY, cardShown, cardAway, cardDone, cardNumbers, cardOpen, cardNews } from './wochenkarte.js';
  import { NEWS_INDEX_ALL } from '../whatsnew.js';
  import { NEWS_HREF } from '../know/wasneu.js';
  import { weekSources } from '../weeksources.js';
  import { hfvTable, HFV_LOOK_DAYS } from './hfv.js'; // «HFV in den Vordergrund» idea 3: one line about the week's HRV
  import { weekHfv } from '../auswerten/hfv.js';
  import { addDays } from '../health.js';
  import WeekWhere from '../flow/WeekWhere.svelte';
  import SurpriseLines from '../wohl/SurpriseLines.svelte'; // Paket P #256: surprises of the week (carried here from the Sunday window, Schritt F)
  import { t, tn, num } from '../i18n.svelte.js';
  import { readLite } from '../actlite.js';
  import { templateHealth } from '../tpl/gesundheit.js';
  import { TEMPLATES_KEY } from '../templates.js';
  import { SETS_KEY } from '../sets.js';

  let { now } = $props();
  const today = $derived(dayOf(now));
  const recQ = liveQuery(async () => (await db.settings.get(CARD_KEY))?.value ?? {});
  const rec = $derived($recQ);
  const week = $derived(rec ? cardShown(rec, now) : null);
  // «Wöchentlich» (Noah 13.12.2026 «1-5a», Teil 2c): the card says whether «Woche planen» was finished for the coming week (the phone message of Sunday 18:00 stays away then)
  const plannedQ = liveQuery(async () => (await db.settings.get(PLANNED_KEY))?.value ?? null);
  const planned = $derived(week && typeof $plannedQ === 'string' ? $plannedQ >= shiftDay(week.monday, 7) : false);

  // everything once, only inside the card's time (a person's data is small; the week only picks from it)
  const dataQ = $derived(
    week
      ? liveQuery(async () => {
          const [acts, flowActs, log, checks, answers, plan, trips, outdoor, tplRec, setsRec, gearItems] = await Promise.all([
            readLite(db, (T) => T.toArray()),
            db.flowActs.toArray(),
            db.flowLog.toArray(),
            db.flowChecks.toArray(),
            db.abAnswers.where('qid').anyOf([SLEEP_Q, MOOD_Q]).toArray(),
            db.settings.get(PLAN_KEY),
            db.trips.toArray(),
            db.settings.get(OUTDOOR_KEY),
            db.settings.get(TEMPLATES_KEY),
            db.settings.get(SETS_KEY),
            db.items.toArray(),
          ]);
          const hfvRows = db.healthDays ? await db.healthDays.where('date').between(addDays(today, -HFV_LOOK_DAYS - 7), today, true, true).toArray() : [];
          const more = await weekSources(db, today); // rides, usual durations and Fitbit days of the shared week calculation (weekcalc.js)
          return { ...more, templates: tplRec?.value ?? [], setsValue: setsRec?.value ?? [], gearItems, tripsAll: trips, hfvRows, acts, flowActs: flowActs.map(normAct), log, checks, answers, sessions: planOf(plan?.value), outdoor: outdoorOf(outdoor?.value), tripDays: tripDays(homeTrips(trips), today) };
        })
      : null,
  );
  const data = $derived(dataQ ? $dataQ : null);
  const srcQ = $derived(week?.isSunday ? weekQuery(today) : null);
  const src = $derived(srcQ ? $srcQ : null);

  const five = $derived(data && week ? weekFive(data, week.monday, today) : []);
  const nums = $derived(cardNumbers(five));
  const hoursRow = $derived(five.find((f) => f.key === 'hours'));
  const kmRow = $derived(five.find((f) => f.key === 'km'));
  const calc = $derived(data && week ? weekSums(data, week.monday, shiftDay(week.monday, 6)) : null);
  const dots = $derived(calc && week ? dayDots(calc, week.monday, today) : null);
  const usual = $derived(data && week ? usualWeek(data, week.monday, shiftDay(week.monday, 6)) : null);
  // «Wochenstand» (Noah 24.11.2026 «1-3»): one quiet line, Outdoors and meditation of the finished week, only to look at
  const stand = $derived(data && week ? weekStand({ rec: data.outdoor, acts: withWatch(data.acts, data.health), log: data.log, medIds: data.flowActs.filter(isMedAct).map((a) => a.id), restIds: data.flowActs.filter((a) => a.ring === 'rest').map((a) => a.id), monday: week.monday, sunday: week.sunday }) : null);
  const hw = $derived(data && week ? weekHfv(hfvTable(data.hfvRows), week.monday, shiftDay(week.monday, 6)) : null);
  let whereOpen = $state(false);
  const open = $derived(src && week?.isSunday ? cardOpen(weekClose(buildWeek({ ...src, forecast: null, monday: week.monday, today }).days, week.monday, today)) : { n: 0, titles: [] });
  const news = $derived(week ? cardNews(NEWS_INDEX_ALL, week) : 0);
  // «Vorlagen-Gesundheit» (Noah «alles verbessern» 01.01.2027): one quiet line when a template is long unused or holds items you let go
  const health = $derived(data && week ? templateHealth(data.templates, data.tripsAll ?? [], data.gearItems, data.setsValue, today) : null);
  const any = $derived(!!data && !!week && hasAnything(data, week.monday));
  const show = $derived(!!week && !!data && (any || open.n > 0));

  const NAME = { hours: 'Hours|five', km: 'Bike', n: 'Sessions' };
  const valueOf = (f) => (f.key === 'hours' ? `${dauerSek(f.value)}` : f.key === 'km' ? `${num(f.value)} km` : num(f.value));
  const changeOf = (f) => {
    if (!f.diff) return t('same as the week before');
    return t('{diff} against the week before', { diff: `${diffText(f.diff, { seconds: f.key === 'hours', fmt: num })}${f.key === 'km' ? ' km' : ''}` });
  };

  const put = (value) => db.settings.put({ key: CARD_KEY, value: JSON.parse(JSON.stringify(value)) });
  const away = () => put(cardAway(rec, now));
  const opened = () => put(cardDone(rec, week));
</script>

{#if show}
  <section class="wk" aria-labelledby="wk-h" data-section="week-card">
    <p class="when">{week.isSunday ? t('Weekly review · Sunday') : t('Weekly review · Monday')}</p>
    <h2 id="wk-h">{t('Your week in three numbers')}</h2>
    {#if any && ops.wochengeschichte}<p class="ln story"><a href={storyHref(week.monday)} onclick={opened} data-wk-story><BookOpen size={16} aria-hidden="true" />{t('Your week as a story')}<ChevronRight size={14} aria-hidden="true" /></a></p>{/if}
    {#if any}
      <ul class="nums">
        {#each nums as f (f.key)}
          <li data-wk-num={f.key}><b>{valueOf(f)}</b><small>{t(NAME[f.key])}</small><i>{changeOf(f)}</i>{#if f.key === 'hours' && hoursRow?.ca}<i data-wk-ca>{t('of it «ca.» {h} h', { h: dauerSek(hoursRow.ca) })}</i>{/if}</li>
        {/each}
      </ul>
      {#if dots}
        <p class="ln dotsrow" data-wk-days>
          <span class="dots" aria-hidden="true">{#each dots.dots as d (d.day)}<i class:on={d.active} class:fut={d.future} data-wk-day={d.day} data-on={d.active ? '1' : '0'}></i>{/each}</span>
          <span>{tn(dots.of, 'Active on {n} of {m} day.', 'Active on {n} of {m} days.', { n: dots.active, m: dots.of })}</span>
        </p>
      {/if}
      {#if stand?.outdoor || stand?.med || stand?.rest}
        <p class="ln" data-wk-stand>
          {#if stand.outdoor}<span data-wk-stand-out>{tn(stand.outdoor.of, 'Outdoors on {n} of {m} day', 'Outdoors on {n} of {m} days', { n: stand.outdoor.days, m: stand.outdoor.of })}</span>{/if}
          {#if stand.outdoor && stand.med}{' · '}{/if}
          {#if stand.med}<span data-wk-stand-med>{tn(stand.med.days, 'Meditation on {n} day', 'Meditation on {n} days')}</span>{/if}
          {#if (stand.outdoor || stand.med) && stand.rest}{' · '}{/if}
          {#if stand.rest}<span data-wk-stand-rest>{tn(stand.rest.days, 'Rest on {n} day', 'Rest on {n} days')}</span>{/if}
        </p>
      {/if}
      {#if hw}
        <p class="ln" data-wk-hfv>{hw.place === 'above' ? t('HRV this week: {v} ms on average, above your usual range ({lo}–{hi}).', { v: num(hw.v), lo: num(hw.lo), hi: num(hw.hi) }) : hw.place === 'below' ? t('HRV this week: {v} ms on average, below your usual range ({lo}–{hi}).', { v: num(hw.v), lo: num(hw.lo), hi: num(hw.hi) }) : t('HRV this week: {v} ms on average, in your usual range ({lo}–{hi}).', { v: num(hw.v), lo: num(hw.lo), hi: num(hw.hi) })}</p>
      {/if}
      {#if usual}
        <p class="ln" data-wk-usual>{t('Your usual week: {h} h, {km} km, {n} sessions.', { h: dauerSek(usual.secs), km: num(usual.km), n: num(Math.round(usual.n)) })}</p>
      {/if}
      {#if calc?.nCa}
        <p class="ln" data-wk-nodur>{tn(calc.nCa, '{n} session has no duration, counted with its usual one.', '{n} sessions have no duration, counted with their usual one.')} <a href="#/flow/sports">{t('Add the duration')}</a></p>
      {/if}
      {#if kmRow?.other?.n}
        <p class="ln" data-wk-other>{tn(kmRow.other.n, 'Running, hiking and the like: {km} km in {n} session.', 'Running, hiking and the like: {km} km in {n} sessions.', { km: num(kmRow.other.km) })}</p>
      {/if}
      {#if kmRow?.waiting}
        <p class="ln" data-wk-waiting>{tn(kmRow.waiting, '{n} ride waits in «Zum Prüfen» and is counted.', '{n} rides wait in «Zum Prüfen» and are counted.')}</p>
      {/if}
      {#if kmRow?.watch?.n}
        <p class="ln" data-wk-watch>{tn(kmRow.watch.n, '{n} workout of the watch is in it ({h} h).', '{n} workouts of the watch are in it ({h} h).', { h: dauerSek(kmRow.watch.min * 60) })}</p>
      {/if}
    {/if}
    {#if any && calc}<p class="ln"><button type="button" class="where" onclick={() => (whereOpen = true)} data-wk-where-open>{t('Where from?')}</button></p>{/if}
    {#if any}<SurpriseLines {today} />{/if}
    {#if health?.n}
      <p class="ln" data-wk-tpl>{[health.stale.length ? tn(health.stale.length, '{n} template not used for a year', '{n} templates not used for a year') : '', health.gone.length ? tn(health.gone.length, '{n} template holds items you let go', '{n} templates hold items you let go') : ''].filter(Boolean).join(' · ')} · <a href="#/pack/templates">{t('Templates')}</a></p>
    {/if}
    {#if open.n > 0}
      <p class="ln" data-wk-open><b>{t('Slides to Monday:')}</b> {open.n === 1 ? t('1 open task') : t('{n} open tasks', { n: open.n })}{#if open.titles.length}{' '}({open.titles.join(', ')}){/if}</p>
    {/if}
    {#if news > 0}
      <p class="ln" data-wk-news><b>{t('New in the app:')}</b> {news === 1 ? t('1 change this week') : t('{n} changes this week', { n: news })} · <a href={NEWS_HREF}>{t('What is new')}</a></p>
    {/if}
    <p class="ln" data-wk-planned={planned ? '1' : '0'}>{week.isSunday ? (planned ? t('Next week is planned.') : t('Next week is not planned yet.')) : planned ? t('This week is planned.') : t('This week is not planned yet.')}</p>
    <div class="acts">
      {#if any}<a class="btn hi" href="#/auswerten/woche" onclick={opened} data-wk-go>{t('Open the review')}<ChevronRight size={16} aria-hidden="true" /></a>{/if}
      <a class="btn" href="#/week" onclick={opened} data-wk-plan><CalendarCheck size={16} aria-hidden="true" />{week.isSunday ? t('Plan next week') : t('Plan the week')}</a>
      <button type="button" class="btn q" onclick={away} data-wk-today>{t('Not today|mask')}</button>
    </div>
  </section>
  {#if whereOpen && calc}<WeekWhere {calc} onclose={() => (whereOpen = false)} />{/if}
{/if}

<style>
  .wk {
    display: grid;
    gap: 10px;
    margin: 0 0 14px;
    padding: 14px 16px;
    border: 1px solid var(--ok);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: 0 0 0 2px var(--ok-soft);
  }
  .when {
    margin: 0;
    font-size: var(--fs-label);
    font-weight: 700;
    color: var(--ok);
  }
  h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .nums {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .nums li {
    display: grid;
    gap: 2px;
    align-content: start;
    min-width: 0;
    padding: 8px 10px;
    border-radius: 10px;
    background: var(--paper-2);
  }
  .nums b {
    font-size: var(--fs-section);
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
    overflow-wrap: break-word;
  }
  .nums small {
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .nums i {
    font-size: var(--fs-small);
    font-style: normal;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .ln {
    margin: 0;
    font-size: var(--fs-body);
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .story a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    color: var(--ok);
    font-weight: 600;
  }
  [data-wk-stand] span {
    white-space: nowrap;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .dotsrow {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .dots {
    display: inline-flex;
    gap: 5px;
    flex: none;
  }
  .dots i {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid var(--line);
  }
  .dots i.on {
    background: var(--ok);
    border-color: var(--ok);
  }
  .dots i.fut {
    border-style: dashed;
    opacity: 0.55;
  }
  .where {
    padding: 0;
    min-height: 32px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .btn.q {
    color: var(--ink-3);
    border-color: var(--line);
  }
</style>
