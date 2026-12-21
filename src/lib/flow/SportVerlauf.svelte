<script>
  /**
   * «Verlauf je Sportart» (Noah 09.12.2026 «alle 1-12»): on «Rückblick pro Sportart» the calm rides month by month (watt per heartbeat, zone 2 and below)
   * and, for long rides, how often the pulse rose towards the end. Only where the rides hold the numbers; nothing is rated, nothing is saved.
   * The rules are in flow/sportverlauf.js; the rows are the summary rows of Strava (no raw curves).
   */
  import LineChart from '../charts/LineChart.svelte';
  import { zonesWeek } from '../weekmore.js';
  import { partsLine } from './pulszahlentext.js';
  import '../training/charts.css'; // the chart colours (--ch-w …) must be there when this page is the first one opened
  import { efficiencyMonths, efficiencyChange, driftSummary, paceHalves, seasonTotals, normalRange, RUN_BAND } from './sportverlauf.js';
  import { dauer } from '../dauer.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';

  let { rows = [], z2top = null, bounds = null, today } = $props();

  const months = $derived(efficiencyMonths(rows, z2top));
  const change = $derived(efficiencyChange(rows, z2top, today));
  const drift = $derived(driftSummary(rows, today));
  // the mix of the zones: the last 90 days and the 90 days before, the same rule as the week (weekmore.js zonesWeek, flow/pulszahlen.js)
  const shift = (day, n) => {
    const d = new Date(`${day}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const mixNow = $derived(bounds ? zonesWeek(rows, shift(today, -89), today, bounds) : null);
  const mixBefore = $derived(bounds ? zonesWeek(rows, shift(today, -179), shift(today, -90), bounds) : null);
  const mixNote = $derived(mixNow && mixNow.z.parts.locker < 60 ? t('Only a small part of your pulse time is easy. Many keep it at about four fifths.') : '');
  // the usual range of this sport (the middle half of the last 12 months) and where the newest activity stands
  const normal = $derived(normalRange(rows, today));
  const normalNote = $derived.by(() => {
    const l = normal?.last;
    if (!l) return '';
    const parts = [];
    if (l.dur === 'high') parts.push(t('Your last activity took {d}, longer than usual.|nb', { d: dauer(l.durMin) }));
    else if (l.dur === 'low') parts.push(t('Your last activity took {d}, shorter than usual.|nb', { d: dauer(l.durMin) }));
    if (l.hr === 'high') parts.push(t('Its pulse was higher than usual.|nb'));
    else if (l.hr === 'low') parts.push(t('Its pulse was lower than usual.|nb'));
    return parts.join(' ');
  });
  // pace in min/km is for runs and hikes only (Klicktest 21.12.2026 A6: the bike page showed a running card)
  const halves = $derived(paceHalves(rows.filter((a) => a.kind === 'run' || a.kind === 'hike')));
  const seasons = $derived(seasonTotals(rows));
  const paceTxt = (sec) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;
  const halfTxt = (h) => (h.half === 1 ? t('1st half {y}', { y: h.year }) : t('2nd half {y}', { y: h.year }));
  const paceSentence = $derived.by(() => {
    if (halves.length < 2) return '';
    const a = halves[halves.length - 1];
    const b = halves[halves.length - 2];
    const diff = Math.round(b.v - a.v);
    if (Math.abs(diff) < 5) return t('Your pace at this pulse is about the same as in the half year before: {a} against {b} min/km.', { a: paceTxt(a.v), b: paceTxt(b.v) });
    return diff > 0
      ? t('Your pace at this pulse is {n} seconds per km faster than in the half year before: {a} against {b} min/km.', { n: num(diff), a: paceTxt(a.v), b: paceTxt(b.v) })
      : t('Your pace at this pulse is {n} seconds per km slower than in the half year before: {a} against {b} min/km.', { n: num(Math.abs(diff)), a: paceTxt(a.v), b: paceTxt(b.v) });
  });
  const loc = $derived(locale());
  const monthTxt = (m, o) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString(loc, { ...o, timeZone: 'UTC' });
  const dec = (v) => num(Math.round(v * 100) / 100);
  const cols = $derived(months.map((m, i) => ({ key: m.month, x: i % 2 === months.length % 2 ? monthTxt(m.month, { month: 'short' }).replace('.', '') : '' })));
  const series = $derived([{ key: 'wpb', color: 'var(--ch-w)', dots: true, v: months.map((m) => m.v) }]);
  const readout = (i) => ({ title: monthTxt(months[i].month, { month: 'long', year: 'numeric' }), items: [{ label: t('Watt per heartbeat'), value: dec(months[i].v), color: 'var(--ch-w)' }, { label: t('Calm rides'), value: num(months[i].n) }] });
  const table = $derived({ head: [t('Month|sv'), t('Watt per heartbeat'), t('Calm rides')], rows: [...months].reverse().map((m) => ({ key: m.month, cells: [monthTxt(m.month, { month: 'long', year: 'numeric' }), dec(m.v), num(m.n)] })) });
  const aria = $derived(months.map((m) => `${monthTxt(m.month, { month: 'long' })}: ${dec(m.v)}`).join(', '));
  const sentence = $derived(
    !change
      ? ''
      : change.pct === 0
        ? t('Watt per heartbeat on calm rides is about the same as in the 90 days before: {a} against {b}.', { a: dec(change.now), b: dec(change.before) })
        : change.pct > 0
          ? t('Watt per heartbeat on calm rides is {n} % higher than in the 90 days before: {a} against {b}.', { n: num(change.pct), a: dec(change.now), b: dec(change.before) })
          : t('Watt per heartbeat on calm rides is {n} % lower than in the 90 days before: {a} against {b}.', { n: num(Math.abs(change.pct)), a: dec(change.now), b: dec(change.before) }),
  );
</script>

{#if normal || months.length >= 2 || drift || halves.length || seasons.length || mixNow}
  <section class="card sv" aria-labelledby="sv-h" data-sport-verlauf>
    <h2 id="sv-h">{t('How your body answers')}</h2>
    {#if normal}
      <h3 class="h3">{t('What is usual for you')}</h3>
      <ul class="rows" data-sv-normal>
        {#if normal.dur}<li><span>{t('Length|nb')}</span><b class="num">{dauer(normal.dur.lo)} – {dauer(normal.dur.hi)}</b></li>{/if}
        {#if normal.hr}<li><span>{t('Average pulse|nb')}</span><b class="num">{num(normal.hr.lo)} – {num(normal.hr.hi)}</b></li>{/if}
        {#if normal.w}<li><span>{t('Average power|nb')}</span><b class="num">{num(normal.w.lo)} – {num(normal.w.hi)} W</b></li>{/if}
      </ul>
      <p class="cap">{t('The middle half of your {n} activities of this sport in the last 12 months. Not a goal, only what is usual for you.|nb', { n: num(normal.n) })}</p>
      {#if normalNote}<p class="lead" data-sv-normal-note><b>{normalNote}</b></p>{/if}
    {/if}
    {#if months.length >= 2}
      <p class="cap">{t('Watt per heartbeat on calm rides (average pulse up to the end of zone 2, at least 30 minutes): the higher, the more power for the same pulse.')}</p>
      <LineChart id="sport-verlauf" {cols} {series} {readout} {table} maxTop={0} height={150} label={t('Watt per heartbeat per month: {list}', { list: aria })} hint={t('Point at a month for its numbers.')} />
      {#if sentence}<p class="lead" data-sv-sentence><b>{sentence}</b></p>{/if}
    {/if}
    {#if drift}
      <p class="cap" data-sv-drift>
        {t('Long rides of the last half year: on {a} of {b} the pulse rose by 3 % or more towards the end; the middle rise was {n} %.', { a: num(drift.rose), b: num(drift.n), n: num(drift.mean) })}
      </p>
    {/if}
    {#if mixNow}
      <h3 class="h3">{t('Zones of the last 90 days')}</h3>
      <p class="lead" data-sv-mix><b>{partsLine(mixNow.z, t)}</b></p>
      {#if mixBefore}<p class="cap" data-sv-mix-before>{t('The 90 days before:')} {partsLine(mixBefore.z, t)}</p>{/if}
      <p class="cap">{t('From the activities of this sport with a heart rate. Your zones: Aktiv › Training.')}</p>
      {#if mixNote}<p class="cap" data-sv-mix-note>{mixNote}</p>{/if}
    {/if}
    {#if halves.length}
      <h3 class="h3">{t('Pace at a calm pulse')}</h3>
      <p class="cap">{t('Runs of at least 10 minutes with an average pulse between {a} and {b}, half year by half year (at least 3 runs each).', { a: num(RUN_BAND[0]), b: num(RUN_BAND[1]) })}</p>
      <ul class="rows" data-sv-pace>
        {#each [...halves].reverse() as h (h.key)}
          <li><span>{halfTxt(h)}</span><b class="num">{paceTxt(h.v)} min/km</b><small class="num">{tn(h.n, '{n} run|sv', '{n} runs|sv')}</small></li>
        {/each}
      </ul>
      {#if paceSentence}<p class="lead" data-sv-pace-sentence><b>{paceSentence}</b></p>{/if}
    {/if}
    {#if seasons.length}
      <h3 class="h3">{t('Height gain per season')}</h3>
      <ul class="rows" data-sv-seasons>
        {#each [...seasons].reverse() as x (x.season)}
          <li><span>{t('Season {s}', { s: x.season })}</span><b class="num">{num(x.hm)} {t('m up')}</b><small class="num">{tn(x.n, '{n} tour', '{n} tours')}</small></li>
        {/each}
      </ul>
    {/if}
  </section>
{/if}

<style>
  .sv {
    display: grid;
    gap: 10px;
    min-width: 0;
    padding: 16px 18px;
  }
  .sv h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .cap,
  .lead {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .h3 {
    margin: 4px 0 0;
    font-size: var(--fs-body);
  }
  .rows {
    display: grid;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rows li {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 10px;
  }
  .rows li span {
    flex: 1 1 8rem;
  }
  .rows small {
    color: var(--ink-3);
  }
  .lead {
    color: var(--ink);
    font-size: var(--fs-body);
  }
</style>
