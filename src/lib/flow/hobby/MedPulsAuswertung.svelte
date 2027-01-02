<script>
  /**
   * «Puls und Meditation» in the patterns of the meditation (Noah 13.12.2026 «Auswerten: alle und mindestpuls jeder sitzung, und weitere auswertungen?»,
   * «mich interessiert sehr, wie sich mein ruhepuls und puls mit der meditation verändert»): every session with its lowest pulse and the average before it,
   * as a chart you can point at (a tap opens the session) and as a table; what the sessions say together; when the pulse falls most (by length and time of day);
   * and the resting pulse of the watch on days with and without meditation (over 90 days, the same day and the day after). Only observation, no rating.
   * The pulse of a session is fetched once and kept on this device (flow/medpuls.js); a button asks for the sessions that miss it, a few at a time.
   */
  import { liveQuery } from 'dexie';
  import { RefreshCw } from '@lucide/svelte';
  import LineChart from '../../charts/LineChart.svelte';
  import { db } from '../../db.js';
  import { call } from '../../health.js';
  import { tiefOf } from '../pulstief.js';
  import { readRows, withLow, overview, dropOf, dropBins, restingCompare, pendingSessions, loadMissing, autoEnsure, MAX_PER_RUN } from '../medpuls.js';
  import { dropFactors, bestFactor, usualDrop, belowResting, tiefCourse, holdByExercise, longerDrop } from '../medpulsmuster.js';
  import { WORD } from '../../auswerten/normal.js';
  import { guidedOf } from '../../ruhe/gefuehrt.js';
  import { tplName, artName, moodLabel } from './words.js';
  import { addDays } from '../../flow.js';
  import { dayShort } from '../words.js';
  import { t, tn, locale } from '../../i18n.svelte.js';
  import { dauerMin } from '../../dauer.js';

  let { sessions = [], days = new Set(), today = '', base = '', tpls = [], arts = [] } = $props();

  const SPAN = 365;
  const SHOWN = 40; // the newest sessions in the chart (the table has them all)
  const RESTING_DAYS = 90;

  let tick = $state(0); // bumped after a run, so the rows are read again
  const rowsQ = $derived((tick, liveQuery(() => readRows(db))));
  const ids = $derived(new Set(sessions.map((s) => s.id)));
  const rows = $derived(($rowsQ ?? []).filter((r) => ids.has(r.id))); // the pulse of a session that was deleted does not count
  const from = $derived(addDays(today, -RESTING_DAYS + 1));
  // 12 months of the watch: the resting pulse comparison takes the last 90 days of them, «what helps» (sleep, HRV) and the usual drop the whole year
  const healthQ = $derived(liveQuery(async () => (await db.healthDays.where('date').between(addDays(today, -364), today, true, true).toArray()) ?? []));
  const health = $derived($healthQ ?? []);

  const list = $derived(withLow(rows));
  const shown = $derived(list.slice(-SHOWN));
  const ov = $derived(overview(rows));
  const wann = $derived(dropBins(rows, (r) => new Date(r.at).getHours()));
  const rest = $derived(restingCompare(health, days, from, today, 5, (d) => addDays(d, -1)));
  // «Was dir guttut» (Noah 21.12.2026 «3a»): what goes with a big fall of the pulse, your usual fall, and the lowest pulse against the resting pulse of the watch
  const top = $derived(bestFactor(dropFactors({ rows, sessions, health })));
  const longer = $derived(longerDrop({ rows, sessions }));
  const lastDrop = $derived(list.length ? dropOf(list.at(-1)) : null);
  const usual = $derived(usualDrop(rows, today, lastDrop));
  const below = $derived(belowResting(rows, health));
  const FACTOR = { exercise: 'By exercise', mood: 'By mood before', sleep: 'By the sleep of the night', hrv: 'By the HRV of the morning', weekday: 'Weekdays and weekend' };
  const exName = (ex) => {
    const x = tpls.find((y) => y.id === ex);
    const g = guidedOf(ex);
    return x ? tplName(x) : g ? t(g.name) : ex?.startsWith('art:') ? artName(arts.find((a) => a.id === ex.slice(4))) : ex;
  };
  const binName = (factor, id) =>
    factor === 'exercise' ? exName(id) : factor === 'mood' ? moodLabel(id) : ({ short: t('under 6 h of sleep'), mid: t('6 h to 7 h 30 of sleep'), long: t('over 7 h 30 of sleep'), high: t('HRV above your middle'), low: t('HRV below your middle'), work: t('Monday to Friday'), free: t('Saturday and Sunday') })[id] ?? id;
  // «Dein Tiefpunkt über die Zeit» (Noah 21.12.2026 «3a»): the quiet low point per week and, beside it, the minutes until calm
  const course = $derived(tiefCourse(rows));
  const weekName = (w) => t('Week of {day}', { day: dayShort(w.week) });
  const courseCols = $derived((course?.weeks ?? []).map((w, i, l) => ({ key: w.week, x: i === 0 || i === l.length - 1 || i === Math.floor(l.length / 2) ? dayShort(w.week) : '' })));
  const courseLow = $derived([{ key: 'low', color: 'var(--accent)', dots: true, v: (course?.weeks ?? []).map((w) => w.low) }]);
  const courseCalm = $derived([{ key: 'calm', color: 'var(--ink-2)', dots: true, v: (course?.weeks ?? []).map((w) => w.calm) }]);
  const courseRead = (i) => {
    const w = course.weeks[i];
    return { title: weekName(w), items: [{ label: t('Quiet low'), value: w.low == null ? '–' : String(one(w.low)), color: 'var(--accent)' }, { label: t('Sessions|pulse'), value: String(w.n) }] };
  };
  const calmRead = (i) => {
    const w = course.weeks[i];
    return { title: weekName(w), items: [{ label: t('Calm after'), value: w.calm == null ? '–' : dauerMin(w.calm), color: 'var(--ink-2)' }] };
  };
  const courseTable = $derived(course && { head: [t('Week|pulse'), t('Quiet low'), t('Calm after'), t('Sessions|pulse')], rows: [...course.weeks].reverse().map((w) => ({ key: w.week, cells: [weekName(w), w.low == null ? '–' : String(one(w.low)), w.calm == null ? '–' : dauerMin(w.calm), String(w.n)] })) });
  // «Zeit im Tief» (Noah «4a»): which exercise holds the calm longest
  const holds = $derived(holdByExercise({ rows, sessions }));
  const pending = $derived(pendingSessions(sessions, rows, addDays(today, -SPAN), today));

  const href = (r) => `${base}/s/${encodeURIComponent(r.id)}`;
  const dayWhen = (r) => `${dayShort(r.day)} ${new Date(r.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  const cols = $derived(shown.map((r, i) => ({ key: r.id, x: i === 0 || i === shown.length - 1 || i === Math.floor(shown.length / 2) ? dayShort(r.day) : '' })));
  const series = $derived([
    { key: 'pre', color: 'var(--ink-2)', dashed: true, v: shown.map((r) => r.pre) },
    { key: 'low', color: 'var(--accent)', dots: true, v: shown.map((r) => tiefOf(r)) },
  ]);
  const readout = (i) => {
    const r = shown[i];
    return { title: dayWhen(r), items: [{ label: t('Quiet low'), value: String(tiefOf(r)), color: 'var(--accent)' }, { label: t('Before the start'), value: r.pre == null ? '–' : String(r.pre) }, { label: t('Length|pulse'), value: t('{n} min', { n: r.min ?? '–' }) }] };
  };
  const table = $derived({
    head: [t('Session'), t('Before the start'), t('Quiet low'), t('Drop|pulse'), t('After the end')],
    rows: [...list].reverse().map((r) => ({ key: r.id, cells: [`${dayWhen(r)} · ${t('{n} min', { n: r.min ?? '–' })}`, r.pre == null ? '–' : String(r.pre), String(tiefOf(r)), dropOf(r) == null ? '–' : String(dropOf(r)), r.post == null ? '–' : String(r.post)] })),
  });

  // «Nachtragen» (Noah 21.12.2026 «3a»): opening the patterns brings the pulse of every session up to date once, with its progress; the button below stays for what the watch had not handed over
  let auto = $state(null); // { k, n } while the quiet run goes
  let started = false;
  $effect(() => {
    if (started || !sessions.length) return;
    started = true;
    autoEnsure(db, $state.snapshot(sessions), { call, onStep: (k, n) => (auto = { k, n }) })
      .then((r) => {
        auto = null;
        if (r) tick++;
      })
      .catch(() => (auto = null));
  });

  let run = $state(null); // { k, n } while asking; { got, none, failed, left } after
  let busy = $state(false);
  async function ask() {
    busy = true;
    run = null;
    const r = await loadMissing(db, pending, { call, max: MAX_PER_RUN, onStep: (k, n) => (run = { k, n }) });
    run = { ...r, done: true };
    busy = false;
    tick++;
  }
  const bin = (id) => ({ short: t('up to 10 min'), mid: t('10 to 20 min'), long: t('over 20 min'), morning: t('morning|pulse'), noon: t('afternoon|pulse'), evening: t('evening|pulse') })[id];
  const one = (x) => Number(x).toLocaleString(locale(), { maximumFractionDigits: 1 });
  const signed = (x) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${one(Math.abs(x))}`;
</script>

<div class="pa" data-med-puls-auswertung>
  {#if ov}
    <p class="sum" data-med-puls-uebersicht>
      <b>{tn(ov.n, '{n} session with pulse', '{n} sessions with pulse')}</b>
      {#if ov.pre != null}{' · '}{t('before the start Ø {n}', { n: ov.pre })}{/if}
      {' · '}{t('quiet low Ø {n}', { n: ov.low })}
      {#if ov.drop != null}{' · '}{t('on average {n} beats lower', { n: one(ov.drop) })}{/if}
    </p>
    <p class="sum">{t('Quietest low of all: {n} on {when}', { n: tiefOf(ov.best), when: dayWhen(ov.best) })} <a href={href(ov.best)}>{t('Open')}</a></p>
    <div class="card pad">
      <LineChart id="med-puls" {cols} {series} {readout} {table} maxTop={0} height={150} unit={t('beats per minute')} label={t('Lowest pulse of each session and the average before it')} hint={t('Point at a session for its numbers, tap it to open the session.')} onopen={(i) => (location.hash = href(shown[i]))} />
      <p class="legend"><span><i class="lg low"></i>{t('Lowest in the session')}</span><span><i class="lg pre"></i>{t('Average before the start')}</span></p>
    </div>
  {/if}

  {#if course}
    <div class="card pad" data-med-puls-verlauf>
      <h3 class="h">{t('Your low point over time')}</h3>
      <p class="hint">{t('Per week: the average quiet low point of your sessions, and below it the minutes until the pulse had calmed. Weeks without a session stay empty.')}</p>
      <p class="cap">{t('Quiet low point')}</p>
      <LineChart id="med-puls-verlauf" cols={courseCols} series={courseLow} readout={courseRead} table={courseTable} maxTop={0} height={130} unit={t('beats per minute')} label={t('Quiet low point of your sessions per week')} hint={t('Point at the line to see a week.')} />
      <p class="cap">{t('Calm after (minutes)')}</p>
      <LineChart id="med-puls-verlauf-ruhe" cols={courseCols} series={courseCalm} readout={calmRead} maxTop={0} height={90} unit={t('minutes|pulse')} label={t('Minutes until calm per week')} hint={t('Point at the line to see a week.')} />
    </div>
  {/if}

  {#if auto}
    <p class="hint" role="status" data-med-puls-nachtrag>{t('The pulse of your earlier sessions is being added: session {k} of {n} …', { k: auto.k, n: auto.n })}</p>
  {:else if pending.length}
    <div class="card pad ask" data-med-puls-fehlt>
      <p>{tn(pending.length, 'The pulse of {n} session is not loaded yet.', 'The pulse of {n} sessions is not loaded yet.')}</p>
      <button type="button" class="btn" onclick={ask} disabled={busy} data-med-puls-laden><RefreshCw size={16} aria-hidden="true" />{busy && run?.k ? t('Session {k} of {n} …', { k: run.k, n: run.n }) : t('Load the pulse of the watch')}</button>
    </div>
  {:else if !ov && !run?.done}
    <p class="hint" data-med-puls-leer>{t('No pulse yet. Sessions made with the timer get the pulse of your watch here, after its next sync.')}</p>
  {/if}

  {#if run?.done}
    <p class="res" role="status" data-med-puls-ergebnis>
      {t('{got} loaded.', { got: run.got })}
      {#if run.none}{' '}{t('{n} without pulse: the watch has not handed it over.', { n: run.none })}{/if}
      {#if run.failed}{' '}{t('Stopped: the watch data could not be reached (Ich › Fitbit).')}{:else if run.left}{' '}{t('{n} more: tap again.', { n: run.left })}{/if}
    </p>
  {/if}

  {#if wann.length.length || wann.daytime.length}
    <div class="card pad" data-med-puls-wann>
      <h3 class="h">{t('When does the pulse fall most?')}</h3>
      <p class="hint">{t('Average drop of the lowest pulse below the average before the start; only groups with at least 3 sessions.')}</p>
      <ul class="bins">
        {#each [...wann.length, ...wann.daytime] as b (b.id)}<li><span>{bin(b.id)}</span><b class="num">{signed(-b.drop)}</b><small>{tn(b.n, '{n} session', '{n} sessions')}</small></li>{/each}
      </ul>
    </div>
  {/if}

  {#if holds.length}
    <div class="card pad" data-med-puls-halt>
      <h3 class="h">{t('Where the calm lasts longest')}</h3>
      <p class="hint">{t('Average minutes the pulse stayed within 3 beats of the quiet low point, by exercise; only exercises with at least 3 sessions.')}</p>
      <ul class="bins">
        {#each holds as b (b.id)}<li><span>{exName(b.id)}</span><b class="num">{t('{n} min', { n: one(b.min) })}</b><small>{tn(b.n, '{n} session', '{n} sessions')}</small></li>{/each}
      </ul>
    </div>
  {/if}

  {#if top || usual || below || longer}
    <div class="card pad" data-med-puls-guttut>
      <h3 class="h">{t('What helps your pulse fall')}</h3>
      {#if top}
        <p class="hint" data-med-puls-faktor={top.factor}>{t('Biggest difference: {factor}. Average drop of the lowest pulse below the average before the start; only groups with at least 3 sessions.', { factor: t(FACTOR[top.factor]) })}</p>
        <ul class="bins">
          {#each top.bins as b (b.id)}<li><span>{binName(top.factor, b.id)}</span><b class="num">{signed(-b.drop)}</b><small>{tn(b.n, '{n} session', '{n} sessions')}</small></li>{/each}
        </ul>
      {/if}
      {#if longer}
        <!-- «Länger gesessen» (Noah 23.12.2026 «2c»): the drop in sessions where you sat on after the gong, against the others -->
        <p class="hint" data-med-puls-laenger>{t('Sat on after the gong or not: average drop of the lowest pulse below the average before the start; only with at least 3 sessions in each group.')}</p>
        <ul class="bins">
          <li><span>{t('Sat on after the gong')}</span><b class="num">{signed(-longer.yes.drop)}</b><small>{tn(longer.yes.n, '{n} session', '{n} sessions')}</small></li>
          <li><span>{t('As planned')}</span><b class="num">{signed(-longer.no.drop)}</b><small>{tn(longer.no.n, '{n} session', '{n} sessions')}</small></li>
        </ul>
      {/if}
      {#if usual}<p class="sum usu" data-med-puls-ueblich><b>{t('Pulse drop|usual')}</b> {t(WORD.range, { lo: one(usual.q1), hi: one(usual.q3) })} {t(WORD.days, { n: usual.n })}</p>{/if}
      {#if below}<p class="sum" data-med-puls-unter-ruhepuls>{t('The lowest pulse lay on average {n} beats below the resting pulse of the watch on the same day ({m} sessions).', { n: one(below.diff), m: below.n })}</p>{/if}
    </div>
  {/if}

  <div class="card pad" data-med-puls-ruhe>
    <h3 class="h">{t('Resting pulse on days with and without meditation')}</h3>
    {#if rest.same || rest.next}
      <ul class="bins">
        {#if rest.same}<li data-ruhe-gleich><span>{t('same day')}</span><b class="num">{t('Ø {a} against {b}', { a: one(rest.same.withAvg), b: one(rest.same.withoutAvg) })}</b><small>{t('{a} and {b} days', { a: rest.same.withDays, b: rest.same.withoutDays })} · {signed(rest.same.diff)}</small></li>{/if}
        {#if rest.next}<li data-ruhe-danach><span>{t('day after')}</span><b class="num">{t('Ø {a} against {b}', { a: one(rest.next.withAvg), b: one(rest.next.withoutAvg) })}</b><small>{t('{a} and {b} days', { a: rest.next.withDays, b: rest.next.withoutDays })} · {signed(rest.next.diff)}</small></li>{/if}
      </ul>
      <p class="hint">{t('The last {n} days, resting pulse of the watch (measured over the night). A comparison, no proof: sleep, training and illness change it too.', { n: RESTING_DAYS })}</p>
    {:else}
      <p class="hint">{t('Needs at least 5 days with and 5 days without meditation that have a resting pulse of the watch.')}</p>
    {/if}
  </div>
</div>

<style>
  .pa {
    display: grid;
    gap: 10px;
    min-width: 0;
  }
  .pad {
    padding: 14px 16px;
    min-width: 0;
  }
  .sum,
  .hint,
  .ask p {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sum b {
    color: var(--ink);
  }
  .usu b {
    display: block;
  }
  .ask {
    display: grid;
    gap: 8px;
    justify-items: start;
  }
  .res {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .h {
    margin: 0 0 4px;
    font-size: var(--fs-h3);
    font-weight: 600;
  }
  .bins {
    display: grid;
    gap: 6px;
    margin: 8px 0;
    padding: 0;
    list-style: none;
  }
  .bins li {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 10px;
  }
  .bins li span {
    min-width: 8em;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .bins li small {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .cap {
    margin: 8px 0 0;
    color: var(--ink);
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 14px;
    margin: 6px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .legend span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .lg {
    display: inline-block;
    width: 16px;
    border-top: 2px solid var(--accent);
  }
  .lg.pre {
    border-top: 2px dashed var(--ink-2);
  }
</style>
