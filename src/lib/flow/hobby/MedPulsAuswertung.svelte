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
  import { readRows, withLow, overview, dropOf, dropBins, restingCompare, pendingSessions, loadMissing, MAX_PER_RUN } from '../medpuls.js';
  import { addDays } from '../../flow.js';
  import { dayShort } from '../words.js';
  import { t, tn, locale } from '../../i18n.svelte.js';

  let { sessions = [], days = new Set(), today = '', base = '' } = $props();

  const SPAN = 365;
  const SHOWN = 40; // the newest sessions in the chart (the table has them all)
  const RESTING_DAYS = 90;

  let tick = $state(0); // bumped after a run, so the rows are read again
  const rowsQ = $derived((tick, liveQuery(() => readRows(db))));
  const ids = $derived(new Set(sessions.map((s) => s.id)));
  const rows = $derived(($rowsQ ?? []).filter((r) => ids.has(r.id))); // the pulse of a session that was deleted does not count
  const from = $derived(addDays(today, -RESTING_DAYS + 1));
  const healthQ = $derived(liveQuery(async () => (await db.healthDays.where('date').between(from, today, true, true).toArray()) ?? []));
  const health = $derived($healthQ ?? []);

  const list = $derived(withLow(rows));
  const shown = $derived(list.slice(-SHOWN));
  const ov = $derived(overview(rows));
  const wann = $derived(dropBins(rows, (r) => new Date(r.at).getHours()));
  const rest = $derived(restingCompare(health, days, from, today, 5, (d) => addDays(d, -1)));
  const pending = $derived(pendingSessions(sessions, rows, addDays(today, -SPAN), today));

  const href = (r) => `${base}/s/${encodeURIComponent(r.id)}`;
  const dayWhen = (r) => `${dayShort(r.day)} ${new Date(r.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  const cols = $derived(shown.map((r, i) => ({ key: r.id, x: i === 0 || i === shown.length - 1 || i === Math.floor(shown.length / 2) ? dayShort(r.day) : '' })));
  const series = $derived([
    { key: 'pre', color: 'var(--ink-2)', dashed: true, v: shown.map((r) => r.pre) },
    { key: 'low', color: 'var(--accent)', dots: true, v: shown.map((r) => r.low) },
  ]);
  const readout = (i) => {
    const r = shown[i];
    return { title: dayWhen(r), items: [{ label: t('Lowest'), value: String(r.low), color: 'var(--accent)' }, { label: t('Before the start'), value: r.pre == null ? '–' : String(r.pre) }, { label: t('Length|pulse'), value: t('{n} min', { n: r.min ?? '–' }) }] };
  };
  const table = $derived({
    head: [t('Session'), t('Before the start'), t('Lowest'), t('Drop|pulse'), t('After the end')],
    rows: [...list].reverse().map((r) => ({ key: r.id, cells: [`${dayWhen(r)} · ${t('{n} min', { n: r.min ?? '–' })}`, r.pre == null ? '–' : String(r.pre), String(r.low), dropOf(r) == null ? '–' : String(dropOf(r)), r.post == null ? '–' : String(r.post)] })),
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
      {' · '}{t('lowest Ø {n}', { n: ov.low })}
      {#if ov.drop != null}{' · '}{t('on average {n} beats lower', { n: one(ov.drop) })}{/if}
    </p>
    <p class="sum">{t('Lowest of all: {n} on {when}', { n: ov.best.low, when: dayWhen(ov.best) })} <a href={href(ov.best)}>{t('Open')}</a></p>
    <div class="card pad">
      <LineChart id="med-puls" {cols} {series} {readout} {table} maxTop={0} height={150} unit={t('beats per minute')} label={t('Lowest pulse of each session and the average before it')} hint={t('Point at a session for its numbers, tap it to open the session.')} onopen={(i) => (location.hash = href(shown[i]))} />
      <p class="legend"><span><i class="lg low"></i>{t('Lowest in the session')}</span><span><i class="lg pre"></i>{t('Average before the start')}</span></p>
    </div>
  {/if}

  {#if pending.length}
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
    font-size: var(--fs-body);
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
