<script>
  /**
   * «Mein Jahr» (Noah «1-5a» 01.01.2027, Thread «Neue Ideen für die App gemeinsam entwickeln», Idee a; `docs/decisions/mein-jahr.md`): #/flow/jahr.
   * One look back on the bike year: km, metres climbed, hours and rides (with the year before beside them), the months as bars, the
   * longest ride and the one with the most climbing, a card each for the Sportjahr and the Gipfelbuch of the year, and at the end up to three offers
   * for the goals of the next year with «Übernehmen». Only looking, except the tap on «Übernehmen». The numbers are the shared ones (yeargoals.js,
   * gipfelbuch.js); the rules are in src/lib/jahr/. Opens on the year before in January and February, else on the running year.
   */
  import { liveQuery } from 'dexie';
  import VeloHead from '../../lib/bikes/VeloHead.svelte';
  import Empty from '../../lib/ui/Empty.svelte';
  import Seg from '../../lib/ui/Seg.svelte';
  import Cols from '../../lib/ui/Cols.svelte';
  import LinkRow from '../../lib/ui/LinkRow.svelte';
  import BarChart from '../../lib/charts/BarChart.svelte';
  import ZielAngebot from '../../lib/jahr/ZielAngebot.svelte';
  import { db } from '../../lib/db.js';
  import { withStravaRides, bikeActs } from '../../lib/kmbook.js';
  import { GB_KEY, bookOf, coreOf, yearGroups } from '../../lib/gipfelbuch.js';
  import { yearsWithRides, startYear, jahrOf } from '../../lib/jahr/jahr.js';
  import { vorjahrLine, monthLine, monthName, monthShort, dayText } from '../../lib/jahr/worte.js';
  import { enterPage, setPeriod } from '../../lib/flow/zeitraum.svelte.js';
  import { localDay } from '../../lib/localday.js';
  import { t, num } from '../../lib/i18n.svelte.js';
  import '../../lib/ich/ich.css';

  const today = localDay();
  const q = liveQuery(async () => {
    const [rides, book, acts, gb] = await Promise.all([db.rides.toArray(), db.kmBook.toArray(), bikeActs(db), db.settings.get(GB_KEY)]);
    return { counted: withStravaRides(rides, book, acts), acts, gb: bookOf(gb?.value) };
  });
  const d = $derived($q ?? null);
  const years = $derived(d ? yearsWithRides(d.counted, d.acts) : []);
  let picked = $state(null);
  const year = $derived(picked && years.includes(picked) ? picked : startYear(today, years));
  const thisYear = today.slice(0, 4);
  const finished = $derived(year < thisYear);
  const y = $derived(d ? jahrOf(d.counted, d.acts, year, today) : null);
  const before = $derived(d ? jahrOf(d.counted, d.acts, String(Number(year) - 1), today) : null);
  const next = $derived(String(Number(year) + 1));
  // the offers are for the year that is running now, so only the year just over has them
  const offers = $derived(finished && Number(year) === Number(thisYear) - 1);
  const empty = $derived(d && years.length === 0);

  const months = $derived(y ? y.months.map((km, i) => ({ month: i + 1, km })) : []);
  const cols = $derived(months.map((m) => ({ key: m.month, x: monthShort(m.month).slice(0, 1).toUpperCase(), top: '', parts: [{ v: m.km, color: y.best && m.month === y.best.month ? 'var(--hi)' : 'var(--bar)' }] })));
  const read = (i) => ({ title: monthName(months[i].month), items: [{ label: 'km', value: num(months[i].km), color: 'var(--bar)' }] });
  const table = $derived({ head: [t('Month'), 'km'], rows: months.map((m) => ({ key: m.month, cells: [monthName(m.month), num(m.km)] })) });

  const sameRide = $derived(!!y?.longest && !!y?.climb && y.longest.id === y.climb.id);
  const core = $derived(d ? coreOf(d.gb, year) : null);
  const visits = $derived(d ? (yearGroups(d.gb).find((g) => g.year === year)?.visits ?? 0) : 0);
  // the Sportjahr opens on the whole year shown here (the page remembers its own choice per device)
  function openSportjahr() {
    enterPage('sportjahr');
    setPeriod({ mode: 'custom', from: `${year}-01-01`, to: `${year}-12-31` });
  }
</script>

<div class="jp" data-jahr-seite>
  <VeloHead
    crumbs={[{ label: t('Reached|tab'), href: '#/flow/milestones' }]}
    here={t('My year|jahr')}
    title={finished ? t('My year {year}|jahr', { year }) : t('My year {year} so far|jahr', { year })}
    sub={finished ? t('What you rode, and what the next year could hold.|jahr') : t('What you have ridden so far this year.|jahr')}
  />

  {#if !d}
    <p class="hint" data-jahr-laden>{t('Reading your year …|jahr')}</p>
  {:else if empty}
    <Empty text={t('No ride in your data yet. As soon as Strava rides or your own rides are there, your year shows up here.|jahr')} action={{ label: t('Connect Strava|jahr'), href: '#/me/connections' }} />
  {:else if y}
    {#if years.length > 1}
      <Seg chips full={false} label={t('Year|jahr')} options={years.slice(0, 6).map((k) => ({ key: k, name: k }))} value={year} onchange={(k) => (picked = k)} />
    {/if}

    <section class="hero card" aria-label={t('The numbers of the year|jahr')} data-jahr-zahlen>
      <dl>
        <div><dt>{t('by bike|jahr')}</dt><dd class="num">{num(y.km)}<small>km</small></dd></div>
        <div><dt>{t('metres climbed|jahr')}</dt><dd class="num">{num(y.hm)}<small>m</small></dd></div>
        {#if y.hours}<div><dt>{t('riding time (Strava)|jahr')}</dt><dd class="num">{num(y.hours)}<small>h</small></dd></div>{/if}
        <div><dt>{t('rides|jahr')}</dt><dd class="num">{num(y.n)}</dd></div>
      </dl>
      {#if before}{@const line = vorjahrLine(y, before, finished)}{#if line}<p class="hint" data-jahr-vorjahr>{line}</p>{/if}{/if}
    </section>

    <Cols min={320} gap="var(--sp-4)">
      {#if y.best}
        <section class="card blk" aria-labelledby="jm-h" data-jahr-monate>
          <h2 id="jm-h">{t('Your strongest month|jahr')}</h2>
          <BarChart id="jahr" {cols} readout={read} {table} unit="km" height={90} label={t('km per month|jahr')} />
          <p class="hint">{monthLine(y)}</p>
        </section>
      {/if}

      {#if y.longest || y.climb}
        <section class="card blk" aria-labelledby="jb-h" data-jahr-beste>
          <h2 id="jb-h">{t('The best of the year|jahr')}</h2>
          <ul>
            {#if y.longest}
              <li>
                <span>{t('Longest ride|jahr')}</span>
                <a href="#/flow/training/a/{encodeURIComponent(y.longest.id)}" data-jahr-laengste><b>{y.longest.name || t('Ride|jahr')} · {num(y.longest.km)} km · {dayText(y.longest.day)}</b></a>
              </li>
            {/if}
            {#if y.climb}
              <li>
                <span>{t('Most metres climbed|jahr')}</span>
                {#if sameRide}<b>{t('the same ride · {hm} m|jahr', { hm: num(y.climb.hm) })}</b>
                {:else}<a href="#/flow/training/a/{encodeURIComponent(y.climb.id)}" data-jahr-steilste><b>{y.climb.name || t('Ride|jahr')} · {num(y.climb.hm)} m · {dayText(y.climb.day)}</b></a>{/if}
              </li>
            {/if}
          </ul>
        </section>
      {/if}

      <section class="card blk" aria-labelledby="js-h" data-jahr-sportjahr>
        <h2 id="js-h">{t('Your sports year {year}|jahr', { year })}</h2>
        <p class="hint">{t('All sports in hours, the days you moved and the other sports: it is all in the Sports year, not counted again here.|jahr')}</p>
        <LinkRow><a class="btn" href="#/auswerten/sportjahr" onclick={openSportjahr} data-jahr-sportjahr-link>{t('Open the Sports year|jahr')}</a></LinkRow>
      </section>

      <section class="card blk" aria-labelledby="jg-h" data-jahr-gipfelbuch>
        <h2 id="jg-h">{t('Summit book {year}|jahr', { year })}</h2>
        {#if visits}
          <p class="hint">
            {t('{n} visits in the summit book|jahr', { n: num(visits) })}{core?.fresh ? ` · ${t('{n} new places|jahr', { n: num(core.fresh) })}` : ''}{core?.top ? ` · ${t('highest point: {name}, {ele} m|jahr', { name: core.top.name, ele: num(core.top.ele) })}` : ''}
          </p>
        {:else}
          <p class="hint">{t('No visit of this year in the summit book yet.|jahr')}</p>
        {/if}
        <LinkRow><a class="btn" href="#/flow/gipfelbuch" data-jahr-gipfelbuch-link>{t('Open the summit book|jahr')}</a></LinkRow>
      </section>
    </Cols>

    {#if offers}<ZielAngebot {y} {next} />{/if}

    <LinkRow class="end" data-jahr-weiter>
      <a class="btn btn-link" href="#/jahr/{year}" data-jahr-story>{t('See the year as a picture story|jahr')} ›</a>
      <a class="btn btn-link" href="#/flow/ziele">{t('All goals|ziele')} ›</a>
    </LinkRow>
  {/if}
</div>

<style>
  .jp {
    display: grid;
    gap: var(--sp-4);
    min-width: 0;
  }
  .hero {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-4);
  }
  dl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: var(--sp-3) var(--sp-4);
    margin: 0;
  }
  dl > div {
    display: flex;
    flex-direction: column-reverse;
    gap: 2px;
  }
  dd {
    margin: 0;
    font-size: var(--fs-num);
    font-weight: 700;
    line-height: var(--lh-title);
    white-space: nowrap;
  }
  dd small {
    margin-left: 0.25em;
    color: var(--ink-2);
    font-size: var(--fs-label);
    font-weight: 600;
  }
  dt {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .hint {
    margin: 0;
  }
  .blk {
    display: grid;
    align-content: start;
    gap: var(--sp-3);
    padding: var(--sp-4);
  }
  h2 {
    margin: 0;
    font-size: var(--fs-section);
    font-weight: 700;
  }
  ul {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    gap: 2px;
    padding: var(--sp-2) 0;
    border-top: 1px solid var(--card-line);
  }
  li:first-child {
    border-top: 0;
  }
  li > span {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  li a {
    color: inherit;
  }
</style>
