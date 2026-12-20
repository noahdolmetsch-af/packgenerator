<script>
  /**
   * «Über das Jahr» on Zusammenhänge (Noah «1-5a» 19.12.2026, Frage 5a, Thread «Lücken in meinen Daten erfassen»): the patterns the 90 days of
   * the page cannot show. The sleep by bedtime, each weekday in numbers (fall asleep, wake up, sleep, HRV, steps), the third hard day in a row
   * and the weeks with many bike days, over the last 12 months of the day table. One quiet card, shown only when one of them has enough nights;
   * the rules are the same as on «Meine ideale Woche» (rechnen.js), so the two pages never say different things. Only looking, never a verdict.
   */
  import { liveQuery } from 'dexie';
  import { CalendarRange, ChevronRight } from '@lucide/svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { db } from '../db.js';
  import { loadTable } from '../messwerte-data.js';
  import { t, num, locale } from '../i18n.svelte.js';
  import { dauer } from '../dauer.js';
  import { dayShortName } from '../erkenntnisse/words.js';
  import { bedtimeGroups, MIN_NIGHTS } from '../auswerten/muster.js';
  import { addDays, inWindow, hardRule, bikeWeeks, weekdays, clockOf, HARD_AZM, HARD_RIDE_H } from './rechnen.js';

  let { today } = $props();
  const q = liveQuery(async () => inWindow(await loadTable(db), addDays(today, -365), today));
  const r = $derived.by(() => {
    if (!$q) return null;
    const groups = bedtimeGroups($q).filter((g) => g.n >= MIN_NIGHTS && g.sleep != null);
    const wd = weekdays($q).filter((w) => w.n >= 8 && (w.sleep != null || w.steps != null));
    return { groups, wd, hard: hardRule($q), weeks: bikeWeeks($q) };
  });
  const any = $derived(!!r && (r.groups.length >= 2 || r.wd.length >= 5 || r.hard || r.weeks));
  const BED = [t('before 22:30|bed'), t('between 22:30 and midnight|bed'), t('between midnight and 01:30|bed'), t('after 01:30|bed')];
  const h = (min) => (min == null ? '–' : dauer(Math.round(min)));
  const ms = (v) => (v == null ? '–' : `${num(Math.round(v))} ms`);
  const clock = (m) => (m == null ? '–' : clockOf(m));
</script>

{#if any}
  <div class="card pad mu" data-jahresmuster>
    <b class="wh"><CalendarRange size={16} aria-hidden="true" /> {t('Over the year')}</b>
    {#if r.groups.length >= 2}
      <div data-jm="bed">
        <p>{t('Your sleep by the hour you went to bed:')}</p>
        <ul class="rows">
          {#each r.groups as g (g.group)}<li data-jm-bed={g.group}><span>{BED[g.group]}</span><span class="num">{h(g.sleep)} · {ms(g.hrv)} · {t('{n} nights', { n: g.n })}</span></li>{/each}
        </ul>
      </div>
    {/if}
    {#if r.hard}
      <p data-jm="hard">{t('After the third hard day in a row your HRV was {a}, after the first or second {b} (a hard day: at least {azm} active zone minutes or {hrs} h on the bike).', { a: ms(r.hard.third.hrv), b: ms(r.hard.early.hrv), azm: HARD_AZM, hrs: HARD_RIDE_H })}</p>
    {/if}
    {#if r.weeks}
      <p data-jm="weeks">{t('Weeks with three or more bike days: sleep {a}, HRV {b}; weeks with one or none: {c} and {d}.', { a: h(r.weeks.many.sleep), b: ms(r.weeks.many.hrv), c: h(r.weeks.few.sleep), d: ms(r.weeks.few.hrv) })}</p>
    {/if}
    {#if r.wd.length >= 5}
      <details data-jm="weekdays">
        <KlappZeile>{t('Each weekday in numbers')}</KlappZeile>
        <div class="tw">
          <table class="num">
            <thead><tr><th scope="col"></th><th scope="col">{t('Asleep at|wd')}</th><th scope="col">{t('Up at|wd')}</th><th scope="col">{t('Sleep|lever')}</th><th scope="col">{t('HRV|lever')}</th><th scope="col">{t('Steps|wd')}</th></tr></thead>
            <tbody>
              {#each r.wd as w (w.i)}
                <tr data-jm-day={w.i}><th scope="row">{dayShortName(locale(), w.i)}</th><td>{clock(w.bed)}</td><td>{clock(w.wake)}</td><td>{h(w.sleep)}</td><td>{ms(w.hrv)}</td><td>{w.steps == null ? '–' : num(Math.round(w.steps))}</td></tr>
              {/each}
            </tbody>
          </table>
        </div>
        <p class="ich-hs">{t('Asleep and sleep: the evening of that day and the night after it; up: the morning of that day; HRV: the morning after. Medians of the last 12 months.')}</p>
      </details>
    {/if}
    <p class="ich-hs">{t('The last 12 months of your watch and your rides; every group with at least {n} nights.', { n: MIN_NIGHTS })} <a href="#/me/idealwoche" data-jm-ideal>{t('My ideal week')}<ChevronRight size={16} aria-hidden="true" /></a></p>
  </div>
{/if}

<style>
  .mu {
    display: grid;
    gap: 8px;
    margin-bottom: 10px;
  }
  .mu p {
    margin: 0;
    overflow-wrap: break-word;
  }
  .wh {
    font-weight: 600;
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }
  .rows {
    display: grid;
    gap: 2px;
    max-width: 30em;
    margin: 4px 0 0;
    padding: 0;
    list-style: none;
  }
  .rows li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2px 12px;
  }
  .tw {
    overflow-x: auto;
  }
  table {
    border-collapse: collapse;
    font-size: var(--fs-small);
  }
  th,
  td {
    padding: 4px 8px 4px 0;
    text-align: left;
    white-space: nowrap;
  }
  thead th {
    color: var(--ink-3);
    font-weight: 500;
  }
  a {
    display: inline-flex;
    align-items: center;
  }
</style>
