<script>
  /**
   * «Meine ideale Woche» (Noah «1-5a» 19.12.2026, Frage 5a, Thread «Lücken in meinen Daten erfassen»): Auswerten › Gut tut (#/me/idealwoche).
   * The week your own data says does you good, from the 12 months up to the end of the last month (new once a month), the rules behind it with
   * their numbers («Warum so», each with «Woher kommt die Zahl?»), and one button that puts the rest day and the long ride into the week plan
   * (with Undo). Only that button writes; the rest only reads. Rules in lib/idealwoche/rechnen.js.
   */
  import { liveQuery } from 'dexie';
  import { Moon, Bike, Flame, CalendarRange, ChevronRight } from '@lucide/svelte';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import PasstHier from '../lib/ui/PasstHier.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import KlappZeile from '../lib/ui/KlappZeile.svelte';
  import { db } from '../lib/db.js';
  import { loadTable } from '../lib/messwerte-data.js';
  import { localDay } from '../lib/localday.js';
  import { t, num, locale } from '../lib/i18n.svelte.js';
  import { dauer } from '../lib/dauer.js';
  import { WEEKPLAN_KEY, planOf, isSummer } from '../lib/training/wochenplan.js';
  import { takeIdeal } from '../lib/idealwoche/uebernehmen.js';
  import { UNIT_NAME } from '../lib/training/wochenplan-text.js';
  import { dayLong } from '../lib/erkenntnisse/words.js';
  import { windowOf, inWindow, bedRule, rideRule, hardRule, bikeWeeks, weekdays, idealWeek, HARD_AZM, HARD_RIDE_H } from '../lib/idealwoche/rechnen.js';
  import { MIN_NIGHTS } from '../lib/auswerten/muster.js';
  import '../lib/ich/ich.css';

  const today = localDay();
  const win = windowOf(today);
  const summer = isSummer(today);
  const season = summer ? 'summer' : 'winter';
  const q = liveQuery(async () => {
    const [table, plan] = await Promise.all([loadTable(db), db.settings.get(WEEKPLAN_KEY)]);
    return { table: inWindow(table, win.from, win.to), raw: plan?.value ?? null };
  });
  const r = $derived.by(() => {
    if (!$q) return null;
    const tb = $q.table;
    const bed = bedRule(tb);
    const wd = weekdays(tb);
    const cfg = planOf($q.raw)[season];
    return { bed, ride: rideRule(tb), hard: hardRule(tb), weeks: bikeWeeks(tb), wd, week: idealWeek({ wd, bed, plan: cfg }), nights: [...tb.values()].filter((x) => x.sleep != null).length };
  });
  const any = $derived(!!r && (!!r.bed || r.week.long != null));
  const monthName = new Date(`${win.to}T12:00:00Z`).toLocaleDateString(locale(), { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const fromName = new Date(`${win.from}T12:00:00Z`).toLocaleDateString(locale(), { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const BED_WORDS = [t('before 22:30|bed'), t('between 22:30 and midnight|bed'), t('between midnight and 01:30|bed'), t('after 01:30|bed')];
  const h = (min) => (min == null ? '–' : dauer(Math.round(min)));
  const ms = (v) => (v == null ? '–' : `${num(Math.round(v))} ms`);
  const itemText = (it) =>
    it.kind === 'long' ? t('Long ride outdoors, {t}', { t: it.t }) : it.kind === 'rest' ? t('Rest day|ideal') : `${t(UNIT_NAME[it.type] ?? it.type)} ${it.t ?? ''}`.trim();

  const take = () => r && takeIdeal(r.week, season);
</script>

<div class="ich-page iw">
  <VeloHead crumbs={[{ label: t('Analysis|place'), href: '#/auswerten' }, { label: t('Good for you|tab'), href: '#/me/wohl' }]} here={t('My ideal week')} title={t('My ideal week')} sub={t('From your data of {from} to {to}. New once a month.', { from: fromName, to: monthName })} />

  {#if $q && !any}
    <Empty text={t('The week needs at least {n} nights of your watch in two bedtime groups, or a few months of training. Until then: Insights show the first links.', { n: MIN_NIGHTS })} action={{ label: t('Open Insights'), href: '#/me/insights' }} />
  {:else if r}
    <section class="card pad wk" aria-labelledby="iw-week" data-iw-week>
      <h2 id="iw-week">{t('Your week')}</h2>
      {#if r.week.bed}<p class="bedl" data-iw-bed><Moon size={16} aria-hidden="true" /><span>{r.week.wake ? t('Every evening in bed by {t}, up at about {w}.', { t: r.week.bed, w: r.week.wake }) : t('Every evening in bed by {t}.', { t: r.week.bed })}</span></p>{/if}
      <ol class="days">
        {#each r.week.days as d (d.i)}
          <li data-iw-day={d.i}>
            <b class="dn">{dayLong(locale(), d.i)}</b>
            <span class="its">
              {#each d.items as it, k (k)}<span class="it {it.kind}" data-iw-item={it.kind}>{itemText(it)}</span>{/each}
              {#if !d.items.length}<span class="it none">{t('Free|ideal')}</span>{/if}
            </span>
          </li>
        {/each}
      </ol>
      {#if r.week.long != null || r.week.rest != null}
        <p class="acts">
          <button type="button" class="btn primary" onclick={take} data-iw-take><CalendarRange size={16} aria-hidden="true" />{t('Into my week plan')}</button>
          <a class="btn btn-link" href="#/flow/wochenplan" data-iw-plan>{t('Open the week plan')}<ChevronRight size={16} aria-hidden="true" /></a>
        </p>
        <p class="ich-hs">{t('Puts the rest day as a fixed day and the long ride as your first wish for «Bike outdoors» into the {season} plan. Everything else of your plan stays.', { season: summer ? t('summer|season') : t('winter|season') })}</p>
      {/if}
    </section>

    <section class="why" aria-labelledby="iw-why" data-iw-why>
      <h2 id="iw-why">{t('Why like this')}</h2>
      {#if r.bed}
        {@const g = r.bed.groups}
        <div class="card pad rule" data-iw-rule="bed">
          <p><Moon size={16} aria-hidden="true" /> {t('In bed by {t}: you slept {a} and had an HRV of {b}. In bed {w}: only {c} and {d}.', { t: r.bed.bed, w: BED_WORDS[r.bed.worst], a: h(g[r.bed.best].sleep), b: ms(g[r.bed.best].hrv), c: h(g[r.bed.worst].sleep), d: ms(g[r.bed.worst].hrv) })}</p>
          <details><KlappZeile>{t('Where does the number come from?')}</KlappZeile><p class="ich-hs">{t('Your watch: the time you fell asleep, the sleep and the HRV of {n} nights, in four groups (before 22:30, to midnight, to 01:30, later); medians, every group with at least {m} nights.', { n: g.reduce((s, x) => s + x.n, 0), m: MIN_NIGHTS })}</p></details>
        </div>
      {/if}
      {#if r.ride}
        <div class="card pad rule" data-iw-rule="ride">
          <p><Bike size={16} aria-hidden="true" /> {t('After a day with at least an hour on the bike you slept {a} with an HRV of {b}; after a day without, {c} and {d}.', { a: h(r.ride.ride.sleep), b: ms(r.ride.ride.hrv), c: h(r.ride.none.sleep), d: ms(r.ride.none.hrv) })}</p>
          <details><KlappZeile>{t('Where does the number come from?')}</KlappZeile><p class="ich-hs">{t('Your bike rides of Strava and the night after each day: {a} nights after a ride, {b} after a day without; medians.', { a: r.ride.ride.n, b: r.ride.none.n })}</p></details>
        </div>
      {/if}
      {#if r.hard}
        <div class="card pad rule" data-iw-rule="hard">
          <p><Flame size={16} aria-hidden="true" /> {t('At most two hard days in a row: after the third your HRV was {a}, after the first or second {b}.', { a: ms(r.hard.third.hrv), b: ms(r.hard.early.hrv) })}</p>
          <details><KlappZeile>{t('Where does the number come from?')}</KlappZeile><p class="ich-hs">{t('A hard day: at least {azm} active zone minutes or {h} h on the bike. {a} mornings after a third hard day, {b} after a first or second; medians.', { azm: HARD_AZM, h: HARD_RIDE_H, a: r.hard.third.n, b: r.hard.early.n })}</p></details>
        </div>
      {/if}
      {#if r.weeks}
        <div class="card pad rule" data-iw-rule="weeks">
          <p><Bike size={16} aria-hidden="true" /> {t('Weeks with three or more bike days: sleep {a}, HRV {b}; weeks with one or none: {c} and {d}.', { a: h(r.weeks.many.sleep), b: ms(r.weeks.many.hrv), c: h(r.weeks.few.sleep), d: ms(r.weeks.few.hrv) })}</p>
          <details><KlappZeile>{t('Where does the number come from?')}</KlappZeile><p class="ich-hs">{t('Whole weeks Monday to Sunday: {a} weeks with three or more days on the bike, {b} with one or none; the mean of the nights of each week.', { a: r.weeks.many.n, b: r.weeks.few.n })}</p></details>
        </div>
      {/if}
      {#if r.week.long != null}
        <div class="card pad rule" data-iw-rule="days">
          <p><CalendarRange size={16} aria-hidden="true" /> {t('The long ride on {long}: that is the day you have done the most sport so far ({a} on average). The rest day on {rest}, where you did the least ({b}).', { long: dayLong(locale(), r.week.long), a: h((r.wd[r.week.long].sportH ?? 0) * 60), rest: r.week.rest != null ? dayLong(locale(), r.week.rest) : '–', b: r.week.rest != null ? h((r.wd[r.week.rest].sportH ?? 0) * 60) : '–' })}</p>
          <details><KlappZeile>{t('Where does the number come from?')}</KlappZeile><p class="ich-hs">{t('The hours of all your recorded sports per weekday, the mean of the 12 months.')}</p></details>
        </div>
      {/if}
      <p class="ich-hs">{t('Observation only: going together is not a cause. The days of the week in detail are in Insights.')} <a href="#/me/insights" data-iw-insights>{t('Open Insights')}</a></p>
    </section>
  {/if}
  <PasstHier place="idealwoche" />
</div>

<style>
  .iw {
    max-width: var(--w-text, 900px);
  }
  .wk,
  .why {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
  }
  .days {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .days li {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-1) var(--sp-3);
    align-items: baseline;
    padding: var(--sp-2) 0;
    border-bottom: 1px solid var(--line);
  }
  .days li:last-child {
    border-bottom: 0;
  }
  .dn {
    flex: 0 0 7.5em;
  }
  .its {
    display: flex;
    flex: 1 1 14em;
    flex-wrap: wrap;
    gap: var(--sp-1) var(--sp-2);
    min-width: 0;
  }
  .it {
    padding: 2px var(--sp-2);
    border-radius: var(--r-pill);
    background: var(--paper-2);
    font-size: var(--fs-small);
  }
  .it.long {
    background: var(--hi-soft);
  }
  .it.rest {
    background: var(--l3-soft);
  }
  .bedl {
    display: flex;
    gap: var(--sp-2);
    align-items: center;
    margin: 0;
  }
  .it.none {
    color: var(--ink-3);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin: 0;
  }
  .rule p {
    margin: 0;
  }
  .rule {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
  }
</style>
