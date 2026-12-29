<script>
  /**
   * «Haken-Verlauf» (Noah 27.11.2026 «3a»): the card on top of Auswerten › Woche. All activities (rows) against the days (columns): at a glance
   * on which days you ticked what. 30 days at first (Noah 27.11.2026 «4a»); 10 days, 3 months and a year with a tap (the choice stays on this device). From
   * 32 days on a column is a week and its shade says on how many days of it there was a tick. Only looking: a tick is added or
   * taken back on Heute (Tick off) or with «Later» in the tick window, never here. The rules are flow/hakenverlauf.js.
   * Since Noah «alle Funde» 29.12.2026: the period switch stands in this card (F3); the head of the 30 days names the month (F4); a line says what the shade
   * of a week means (F4); a tap on a row of the grid shows the ticks of that day (or week) right under the row (F5).
   * acts, log: the activities and the log the page already read; today: the local day.
   */
  import { addDays } from '../flow.js';
  import { tripDayQuery } from './tripdaylist.js';
  import { WEEK_FROM, rowsOf, daysWithTick, shadeOf } from './hakenverlauf.js';
  import { hakenSpan, hakenAnsicht, pickAnsicht } from './haken-zeitraum.svelte.js';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import HakenListe from './HakenListe.svelte';
  import HakenZeitraum from './HakenZeitraum.svelte';
  import HakenTag from './HakenTag.svelte';
  import DoppeltZeile from './DoppeltZeile.svelte';
  import HakenSelbsttest from './HakenSelbsttest.svelte';
  import { actName } from './ui.svelte.js';
  import { dnum, wd, dayShort } from './words.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';

  let { acts = [], log = [], today } = $props();

  const span = $derived(hakenSpan.v);
  const liste = $derived(hakenAnsicht.v === 'liste');
  const ANSICHT = $derived([
    { value: 'raster', label: t('Grid|hv') },
    { value: 'liste', label: t('List|hv') },
  ]);

  // a bike trip day counts for «Cycling outdoors» like on Heute
  const tq = tripDayQuery(today);
  const tripList = $derived($tq ?? []);

  const res = $derived(rowsOf({ acts, log, tripDayList: tripList, today, n: span }));
  const cols = $derived(res.cols);
  const week = $derived(span >= WEEK_FROM);
  const dots = $derived(!week && span <= 12);
  const withTick = $derived(daysWithTick(res.groups));
  const quietNames = $derived(res.quiet.map(actName).join(', '));
  const RING = { move: 'Move|ring', mind: 'Mindful|ring', rest: 'Recovery|ring', everyday: 'Everyday|ring' };
  const loc = $derived(locale());
  const monthOf = (day) => new Date(`${day}T12:00:00Z`).toLocaleDateString(loc, { month: 'short', timeZone: 'UTC' }).replace('.', '');

  /* the head: the weekday and the day number (10 days), the number of each Monday (30 days), the month (3 months, a year: every third) */
  const marks = $derived.by(() => {
    if (!week) {
      return cols
        .map((c, i) => {
          if (dots) return { i, top: wd(c.from).slice(0, 1), low: String(dnum(c.from)), span: 1 };
          return new Date(`${c.from}T12:00:00Z`).getUTCDay() === 1 ? { i, top: '', low: String(dnum(c.from)), span: Math.min(5, cols.length - i) } : null;
        })
        .filter(Boolean)
        // the first label and every Monday that opens a new month name the month above the number («Nov 30, Dez 7», Fund F4)
        .map((m, k, all) => dots ? m : ({ ...m, top: k === 0 || cols[m.i].from.slice(0, 7) !== cols[all[k - 1].i].from.slice(0, 7) ? monthOf(cols[m.i].from) : '' }));
    }
    // a week belongs to the month of its Thursday (like the week number); a label runs up to the next one
    const month = (c) => addDays(c.from, 3).slice(0, 7);
    const wide = span > 100;
    const out = [];
    cols.forEach((c, i) => {
      const m = Number(month(c).slice(5, 7));
      if (i && month(cols[i - 1]) === month(c)) return;
      if (wide && (m - 1) % 3 !== 0) return;
      out.push({ i, top: '', low: monthOf(addDays(c.from, 3)), span: 1 });
    });
    // a label needs room: one that would sit closer than 3 columns to the next is left out
    return out
      .map((m, k) => ({ ...m, room: (out[k + 1]?.i ?? cols.length) - m.i }))
      .filter((m) => m.room >= 3)
      .map((m) => ({ ...m, span: Math.min(wide ? 8 : 4, m.room) }));
  });
  /* «Antippen zeigt die Haken» (Fund F5): { id: the activity, i: the column }; closes when the period or the view changes */
  let pick = $state(null);
  $effect(() => {
    span;
    liste;
    pick = null;
  });
  function colAt(e, r) {
    const rect = e.currentTarget.getBoundingClientRect();
    const i0 = Math.min(cols.length - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / Math.max(1, rect.width)) * cols.length)));
    const reach = Math.min(2, Math.round(10 / (rect.width / cols.length)));
    let best = i0;
    let bd = 99;
    for (let k = Math.max(0, i0 - reach); k <= Math.min(cols.length - 1, i0 + reach); k++) {
      if (r.cells[k] > 0 && Math.abs(k - i0) < bd) {
        best = k;
        bd = Math.abs(k - i0);
      }
    }
    return best;
  }
  const ticked = (r) => r.cells.map((n, i) => (n > 0 ? i : -1)).filter((i) => i >= 0);
  function choose(e, r) {
    const i = colAt(e, r);
    pick = pick && pick.id === r.act.id && pick.i === i ? null : { id: r.act.id, i };
  }
  // keyboard: Enter or Space opens the latest tick of the row, the arrows go to the neighbouring ticks of the row, Escape closes
  function key(e, r) {
    const at = ticked(r);
    if (!at.length) return;
    const cur = pick && pick.id === r.act.id ? pick.i : null;
    if (e.key === 'Escape') {
      pick = null;
      return;
    }
    let to = null;
    if (e.key === 'Enter' || e.key === ' ') to = cur == null ? at[at.length - 1] : null;
    else if (e.key === 'ArrowLeft') to = cur == null ? at[at.length - 1] : (at.filter((k) => k < cur).at(-1) ?? cur);
    else if (e.key === 'ArrowRight') to = cur == null ? at[at.length - 1] : (at.find((k) => k > cur) ?? cur);
    else return;
    e.preventDefault();
    if (e.key === 'Enter' || e.key === ' ') pick = cur == null ? { id: r.act.id, i: to } : null;
    else pick = { id: r.act.id, i: to };
  }
  const pickTitle = (r, c) => (c.week ? t('Week of {day}', { day: dayShort(c.from) }) : `${wd(c.from)} ${dayShort(c.from)}`);
  const sentence = $derived(
    span >= 365 ? t('On {a} of {n} days in the last year you ticked something.', { a: num(withTick), n: num(span) }) : t('On {a} of the last {n} days you ticked something.', { a: num(withTick), n: num(span) }),
  );
</script>

<section class="card hv" aria-labelledby="hv-h" data-haken-verlauf>
  <h2 id="hv-h" class="h2">{t('Tick history')}</h2>
  <div class="ctl">
    <ChipChoice options={ANSICHT} value={hakenAnsicht.v} onchange={pickAnsicht} aria-label={t('View of the tick history')} data-hv-ansicht />
    <HakenZeitraum />
  </div>
  <DoppeltZeile />
  {#if liste}
    <HakenListe {acts} {log} {today} {span} />
  {:else if res.groups.length}
    <p class="det" data-hv-sentence>{sentence}</p>
    <div class="grid" style:--n={cols.length} class:week class:dots class:few={dots} data-hv-grid data-hv-span-days={span}>
      <div class="row head" aria-hidden="true">
        <span class="nm"></span>
        <div class="cells">
          {#each marks as m (m.i)}
            <span class="mk" class:now={cols[m.i].today} style:grid-column="{m.i + 1} / span {m.span}" style:grid-row="1"><b>{m.top}</b><i>{m.low}</i></span>
          {/each}
        </div>
        <span class="sum"></span>
      </div>
      {#each res.groups as g (g.ring)}
        <h3 class="gh" data-hv-group={g.ring}>{t(RING[g.ring])}</h3>
        <ul class="rows">
          {#each g.rows as r (r.act.id)}
            <li class="row" data-hv-act={r.act.id}>
              <span class="nm">{actName(r.act)}</span>
              <!-- a tap on the row picks the nearest day with a tick (a thin column is no tap target on a phone); Fund F5 -->
              <div
                class="cells"
                role="button"
                tabindex="0"
                aria-expanded={pick?.id === r.act.id}
                aria-label={t('{name}: show the ticks of a day. Arrow keys move between the days.', { name: actName(r.act) })}
                data-hv-cells
                onclick={(e) => choose(e, r)}
                onkeydown={(e) => key(e, r)}
              >
                {#each cols as c, i (c.key)}
                  <span class="c" class:now={c.today} class:we={c.weekend} class:on={r.cells[i] > 0} class:sel={pick?.id === r.act.id && pick.i === i} style:--s={week ? shadeOf(r.cells[i]) : 1}></span>
                {/each}
              </div>
              <span class="sum num" aria-hidden="true">{num(r.n)}</span>
              <span class="sr">{tn(r.n, '{name}: {n} day with a tick', '{name}: {n} days with a tick', { name: actName(r.act) })}</span>
              {#if pick?.id === r.act.id}
                <HakenTag act={r.act} col={cols[pick.i]} title={pickTitle(r, cols[pick.i])} {log} {acts} tripDays={tripList} onclose={() => (pick = null)} />
              {/if}
            </li>
          {/each}
        </ul>
      {/each}
    </div>
    {#if week}<p class="det" data-hv-legend>{t('Darker means more days with a tick in that week. The number on the right counts days.')}</p>{/if}
    {#if quietNames}<p class="det" data-hv-quiet>{t('No tick in this period: {names}', { names: quietNames })}</p>{/if}
  {:else}
    <p class="det" data-hv-none>{t('No tick in this period yet. Tick something on Heute, and this grid fills itself.')} <a href="#/flow">{t('To Active')}</a></p>
  {/if}
  <HakenSelbsttest {acts} {log} {today} />
</section>

<style>
  .hv {
    padding: var(--sp-4);
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    min-width: 0;
  }
  .h2 {
    margin: 0;
    font: 600 var(--fs-h3, 1.1rem) / 1.25 var(--font-body);
    color: var(--ink);
  }
  .det {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .ctl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-1) var(--sp-3);
    min-width: 0;
  }
  .grid {
    --nw: 116px;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  @media (min-width: 900px) {
    .grid {
      --nw: 210px;
    }
  }
  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .gh {
    margin: var(--sp-3) 0 var(--sp-1);
    color: var(--ink-3);
    font: 600 var(--fs-tiny) / 1.3 var(--font-body);
    letter-spacing: 0.04em;
  }
  .row {
    position: relative;
    display: grid;
    grid-template-columns: var(--nw) minmax(0, 1fr) 28px;
    align-items: stretch;
    column-gap: var(--sp-2);
    border-top: 1px solid var(--line);
  }
  .rows .row:first-child {
    border-top: 0;
  }
  .nm {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    align-self: center;
    padding: 6px 0;
    min-width: 0;
    color: var(--ink);
    font-size: var(--fs-small);
    line-height: 1.25;
  }
  .sum {
    align-self: center;
    text-align: right;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .cells {
    display: grid;
    grid-template-columns: repeat(var(--n), minmax(0, 1fr));
    min-width: 0;
  }
  .row .cells {
    cursor: pointer;
    border-radius: var(--r-1);
    -webkit-tap-highlight-color: transparent;
  }
  .row .cells:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }
  .head .cells {
    cursor: default;
  }
  .few .cells {
    max-width: calc(var(--n) * 44px);
  }
  .head {
    border-top: 0;
    margin-top: var(--sp-1);
  }
  .mk {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    white-space: nowrap;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
    line-height: 1.15;
    padding-bottom: 4px;
    min-width: 0;
  }
  .grid:not(.dots) .mk {
    align-items: flex-start;
  }
  .mk b {
    font-weight: 600;
  }
  .mk i {
    font-style: normal;
  }
  .mk.now {
    color: var(--ink);
    font-weight: 700;
  }
  /* a cell: a tinted column for the weekend and today, the tick on top of it */
  .c {
    position: relative;
    display: grid;
    place-items: center;
    min-height: 34px;
  }
  .c.we {
    background: color-mix(in srgb, var(--paper-2) 70%, transparent);
  }
  .c.sel::after {
    outline: 2px solid var(--ink);
    outline-offset: 1px;
  }
  .c.now {
    background: color-mix(in srgb, var(--accent) 14%, transparent);
  }
  .c::after {
    content: '';
    display: block;
    width: 62%;
    height: 18px;
    border-radius: var(--r-1);
    background: var(--paper-2);
  }
  .c.on::after {
    background: var(--accent);
  }
  .week .c::after {
    width: 100%;
    height: 22px;
    border-radius: 0;
    background: var(--paper-2);
  }
  .week .c.on::after {
    background: color-mix(in srgb, var(--accent) calc(var(--s) * 100%), var(--paper-2));
  }
  .dots .c::after {
    width: 12px;
    height: 12px;
    border-radius: var(--r-pill);
    background: transparent;
    box-shadow: inset 0 0 0 1.5px var(--line);
  }
  .dots .c.on::after {
    background: var(--accent);
    box-shadow: none;
  }
  @media (min-width: 600px) {
    .grid {
      max-width: 100%;
    }
    .dots .c::after {
      width: 14px;
      height: 14px;
    }
  }
</style>
