<script>
  /**
   * «Kürzen» (Noah 01.01.2027 «3c und d»): the window in which the person says which part of a recorded workout really was the workout (the watch ran on after
   * the stop was forgotten, or was started too early). The pulse curve of the whole recording is drawn; the handles at the two ends are dragged on the curve,
   * or the minutes are typed (or the range fields moved); the new length, the pulse of that part and what happens to the other numbers stand below.
   * Nothing is written here: `onsave({ a, b, hr, mx })` hands the part to the caller (flow/kuerzen.js `setCut`), `onreset()` takes a cut back.
   * name: the workout's name; min0: the minutes of the whole recording; curve: [[minute, bpm], …] of the whole recording (may be empty);
   * source: 'watch' (a workout of the watch) or 'strava' (an activity of Strava: the texts name Strava);
   * cut: the cut that stands now ({ a, b }) or null; suggested: the minute the app thinks the workout ended (uhrkurve.js `suggestEnd`) or null.
   */
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { hoursMin } from '../charts/exact.js';
  import { t } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { name = '', min0 = 0, curve = [], cut = null, suggested = null, source = 'watch', onsave, onreset, onclose } = $props();
  const total = $derived(Math.max(2, Math.round(min0)));
  /* svelte-ignore state_referenced_locally */
  let a = $state(cut?.a ?? 0);
  /* svelte-ignore state_referenced_locally */
  let b = $state(cut?.b ?? Math.min(Math.max(2, Math.round(min0)), suggested ?? Math.round(min0)));
  let dialog;
  let svg = $state(null);
  let drag = null;

  $effect(() => {
    dialog.showModal();
  });

  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const setA = (v) => (a = clamp(Math.round(Number(v) || 0), 0, b - 1));
  const setB = (v) => (b = clamp(Math.round(Number(v) || 0), a + 1, total));

  const W = 300;
  const H = 96;
  const pts = $derived((curve ?? []).filter((p) => p[0] <= total + 0.01));
  const lo = $derived(pts.length ? Math.min(...pts.map((p) => p[1])) - 5 : 60);
  const hi = $derived(pts.length ? Math.max(...pts.map((p) => p[1])) + 5 : 180);
  const xOf = (m) => (m / total) * W;
  const line = $derived(pts.map((p) => `${xOf(p[0]).toFixed(1)},${(H - ((p[1] - lo) / Math.max(1, hi - lo)) * (H - 6) - 3).toFixed(1)}`).join(' '));

  const part = $derived(pts.filter((p) => p[0] >= a && p[0] <= b));
  const avg = $derived(part.length >= 4 ? Math.round(part.reduce((x, p) => x + p[1], 0) / part.length) : null);
  const max = $derived(part.length >= 4 ? Math.max(...part.map((p) => p[1])) : null);
  const changed = $derived(!(a === 0 && b >= total));

  function minuteAt(ev) {
    const r = svg.getBoundingClientRect();
    return clamp(((ev.clientX - r.left) / Math.max(1, r.width)) * total, 0, total);
  }
  function down(ev) {
    const m = minuteAt(ev);
    drag = Math.abs(m - a) <= Math.abs(m - b) ? 'a' : 'b';
    svg.setPointerCapture?.(ev.pointerId);
    move(ev);
  }
  function move(ev) {
    if (!drag) return;
    const m = minuteAt(ev);
    if (drag === 'a') setA(m);
    else setB(m);
  }
  const up = () => (drag = null);

  async function save(e) {
    e?.preventDefault();
    await onsave?.({ a, b, ...(avg ? { hr: avg } : {}), ...(max ? { mx: max } : {}) });
    dialog.close();
  }
  async function reset() {
    await onreset?.();
    dialog.close();
  }
</script>

<dialog class="sheet vdlg from-below ks" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => onclose?.()} aria-labelledby="ks-h" data-kuerzen-sheet>
  <form onsubmit={save} novalidate>
    <div class="vd-head">
      <div class="vd-t">
        <p class="kick">{name}</p>
        <h2 id="ks-h">{t('Shorten this workout')}</h2>
      </div>
      <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>

    <p class="hint">{source === 'strava' ? t('Choose the part that really was the activity. Strava keeps the recording as it is, and you can take the cut back at any time.') : t('Choose the part that really was the workout. The recording of the watch stays as it is, and you can take the cut back at any time.')}</p>

    {#if pts.length > 1}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <svg bind:this={svg} class="chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={t('Heart rate over time')} onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up} data-kuerzen-chart>
        <rect x="0" y="0" width={xOf(a)} height={H} class="dim" />
        <rect x={xOf(b)} y="0" width={W - xOf(b)} height={H} class="dim" />
        <polyline points={line} class="ln" vector-effect="non-scaling-stroke" />
        <line x1={xOf(a)} x2={xOf(a)} y1="0" y2={H} class="hd" vector-effect="non-scaling-stroke" />
        <line x1={xOf(b)} x2={xOf(b)} y1="0" y2={H} class="hd" vector-effect="non-scaling-stroke" />
      </svg>
      <p class="axis"><span>0</span><span>{t('{n} min', { n: Math.round(total / 2) })}</span><span>{t('{n} min', { n: total })}</span></p>
    {/if}

    <div class="two">
      <div class="fld">
        <label class="flbl" for="ks-a">{t('Start after (min)')}</label>
        <input id="ks-a" class="inp" type="number" inputmode="numeric" min="0" max={b - 1} step="1" value={a} oninput={(e) => setA(e.currentTarget.value)} data-kuerzen-a />
        <input class="rng" type="range" min="0" max={total - 1} step="1" value={a} aria-label={t('Start after (min)')} oninput={(e) => setA(e.currentTarget.value)} />
      </div>
      <div class="fld">
        <label class="flbl" for="ks-b">{t('End after (min)')}</label>
        <input id="ks-b" class="inp" type="number" inputmode="numeric" min={a + 1} max={total} step="1" value={b} oninput={(e) => setB(e.currentTarget.value)} data-kuerzen-b />
        <input class="rng" type="range" min="1" max={total} step="1" value={b} aria-label={t('End after (min)')} oninput={(e) => setB(e.currentTarget.value)} />
      </div>
    </div>

    <p class="res" data-kuerzen-result role="status">
      <b>{t('Counts: {t}', { t: hoursMin(b - a) })}</b>
      <span>{source === 'strava' ? t('(Strava: {t})', { t: hoursMin(total) }) : t('(the watch: {t})', { t: hoursMin(total) })}</span>
      {#if avg}<span>{t('Heart rate of this part: Ø {avg}, max {max}', { avg, max })}</span>{/if}
    </p>
    <p class="hint">{source === 'strava' ? t('Distance, climbing and energy are cut by the share of time and marked «ca.». Heart rate and time in zones are made new from the measuring points of the curve.') : t('Calories, steps and distance are cut by the share of time and marked «ca.». The zone minutes of the watch belong to the whole recording and stay out.')}</p>

    <div class="vd-foot">
      {#if cut && onreset}<button type="button" class="btn" onclick={reset} data-kuerzen-reset>{t('Use the whole recording')}</button>{/if}
      <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
      <button type="submit" class="btn hi" disabled={!changed} data-kuerzen-save>{t('Shorten')}</button>
    </div>
  </form>
</dialog>

<style>
  .kick {
    margin: 0;
    font-size: var(--fs-small);
    font-weight: 700;
    color: var(--ink-3);
    overflow-wrap: break-word;
  }
  .hint {
    margin: 0 0 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .chart {
    display: block;
    width: 100%;
    height: 110px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    touch-action: none;
    cursor: ew-resize;
  }
  .dim {
    fill: var(--paper);
    opacity: 0.72;
  }
  .ln {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.6;
  }
  .hd {
    stroke: var(--hi);
    stroke-width: 3;
  }
  .axis {
    display: flex;
    justify-content: space-between;
    margin: 2px 0 10px;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  .two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 0 0 6px;
  }
  .fld {
    display: grid;
    gap: 4px;
    min-width: 0;
  }
  .flbl {
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-2);
  }
  .fld input:not([type='range']) {
    width: 100%;
    box-sizing: border-box;
  }
  .rng {
    width: 100%;
    min-height: var(--tap);
    accent-color: var(--hi);
  }
  .res {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 10px;
    margin: 6px 0 8px;
    padding: 10px 12px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    font-size: var(--fs-small);
  }
  .res b {
    font-size: var(--fs-body);
  }
  .res span {
    color: var(--ink-2);
  }
</style>
