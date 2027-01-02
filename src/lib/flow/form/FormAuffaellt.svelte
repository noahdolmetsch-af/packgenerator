<script>
  /**
   * «Was auffällt» (Noah 21.11.2026, Klügere Auswertungen K3): the card on «Form und Erholung». It looks at the resting pulse of the
   * last days against your normal (rule in auffaellt.js) and, only when it is clearly up, says it as an observation with the question
   * «Set a marker?». Never a cause, never advice. Always «Tendency». The limit is changeable under «How it is counted»
   * (setting training.auffaellt); marked days (K1) are left out. f: formOf() of the page (table); today: «YYYY-MM-DD».
   * Noah 23.11.2026 «ja»: HRV and sleep are looked at too (auffaellt-werte.js), so the card no longer says «Nothing stands out»
   * while a night was 3 h 55 and the HRV 42 % under the normal. One question «Set a marker?» for all observations.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../../db.js';
  import { Info, ChevronDown } from '@lucide/svelte';
  import Sicherheit from './Sicherheit.svelte';
  import FormBestwerte from './FormBestwerte.svelte';
  import MarkerSheet from '../MarkerSheet.svelte';
  import { HFV_KEY, HFV_DEFAULTS, HFV_MIN_LIMIT, HFV_MAX_LIMIT, cleanHfv } from '../../home/hfv.js';
  import { autoLimit } from '../../auswerten/hfv.js';
  import { RECOVERY_KEY, cleanRecovery } from '../../home/recovery.js';
  import { restingAlert, cleanSettings, SETTINGS_KEY, DEFAULTS, MIN_BASE } from './auffaellt.js';
  import { valueAlerts, HRV_LOW, HRV_LOW_NOW, SLEEP_LOW, SLEEP_LOW_NOW, SLEEP_MIN } from './auffaellt-werte.js';
  import { shown } from '../../messwerte.js';
  import { MARKER_KEY, markedDays, readMarkers, withMarker, saveMarkers, restoreMarkers } from '../marker.js';
  import { kindText, periodText } from '../markerwords.js';
  import { offerDone } from '../../ui/rename.svelte.js';
  import { t, tn, num, locale } from '../../i18n.svelte.js';

  let { f, today } = $props();

  const mq = liveQuery(() => db.settings.get(MARKER_KEY));
  const sq = liveQuery(() => db.settings.get(SETTINGS_KEY));
  const marked = $derived(markedDays($mq?.value));
  const set = $derived(cleanSettings($sq?.value));
  const r = $derived(restingAlert({ table: f?.table, today, marked, settings: set }));
  const vs = $derived(valueAlerts({ table: f?.table, today, marked }));
  // every observation: the resting pulse (as before), then HRV and sleep
  const hits = $derived([...(r.state === 'up' ? [{ ...r, key: 'rhr' }] : []), ...vs.filter((v) => v.state === 'low' || v.state === 'lowNow')]);
  // the values that were looked at and did not trigger: those in the usual range are «calm»; one whose newest value lies above or below the
  // usual range (Noah «1 a» 29.11.2026: the same rule as Auswerten › «Dein Normal») is named with its range, never called «normal»
  const looked = $derived([...(r.state === 'none' ? [{ ...r, key: 'rhr' }] : []), ...vs.filter((v) => v.state === 'none')]);
  const calm = $derived(looked.filter((v) => v.place !== 'above' && v.place !== 'below').map((v) => v.key));
  const notes = $derived(looked.filter((v) => v.place === 'above' || v.place === 'below'));
  const state = $derived(hits.length ? 'up' : calm.length || notes.length ? 'none' : r.state);
  const NAMES = { rhr: 'resting pulse|aw', hrv: 'HRV|aw', sleep: 'sleep|aw' };
  const calmText = $derived.by(() => {
    if (!calm.length) return '';
    if (calm.length === 1 && calm[0] === 'rhr') return t('Nothing stands out: your resting pulse of the last days is within your usual of the last 12 months.');
    const list = new Intl.ListFormat(locale(), { style: 'long', type: 'conjunction' }).format(calm.map((k) => t(NAMES[k])));
    return t('Nothing stands out: {list} of the last days are within your usual of the last 12 months.', { list });
  });
  const fmtOf = (k) => (k === 'sleep' ? min : (v) => num(Math.round(v)));
  function noteText(n) {
    const fmt = fmtOf(n.key);
    const p = { name: t(NAMES[n.key]), value: fmt(n.value), lo: fmt(n.q1), hi: fmt(n.q3) };
    return n.place === 'above'
      ? t('Your latest {name} is above your usual of the last 12 months: {value} (usual {lo} to {hi}).', p)
      : t('Your latest {name} is below your usual of the last 12 months: {value} (usual {lo} to {hi}).', p);
  }
  const min = (v) => shown('sleep', v, num);
  function sentence(h) {
    if (h.key === 'rhr') return tn(h.n, 'Your resting pulse has been {above} beats above your normal for {n} day.', 'Your resting pulse has been {above} beats above your normal for {n} days.', { above: h.above });
    if (h.key === 'hrv') return h.state === 'low' ? tn(h.n, 'Your HRV has been {pct} % below your normal for {n} day.', 'Your HRV has been {pct} % below your normal for {n} days.', { pct: h.pct }) : t('Your latest HRV is {pct} % below your normal.', { pct: h.pct });
    return h.state === 'low' ? t('You slept {gap} less than your normal on average over the last nights.', { gap: min(h.gap) }) : t('Your last night was short: {value}.', { value: min(h.value) });
  }
  function detail(h) {
    const fmt = h.key === 'sleep' ? min : (v) => num(Math.round(v));
    if (h.state === 'lowNow') return t('Normal of the last 12 months: {normal}. Latest: {value}.', { normal: fmt(h.normal), value: fmt(h.value) });
    return t('Normal of the last 12 months: {normal}. Last days: {mean}.', { normal: fmt(h.normal), mean: fmt(h.mean) });
  }
  // the marker window gets the whole period of all observations
  const period = $derived(hits.length ? { from: hits.map((h) => h.from).sort()[0], to: hits.map((h) => h.to).sort().at(-1) } : null);
  let sheet = $state(null); // { from, to } while the marker window is open

  async function save(m) {
    const before = await saveMarkers(db, withMarker(await readMarkers(db), m));
    offerDone(t('Marker set: {name}.', { name: `${kindText(m.kind)}, ${periodText({ from: m.from, to: m.to })}` }), () => restoreMarkers(db, before));
  }
  async function saveDelta(v) {
    await db.settings.put({ key: SETTINGS_KEY, value: cleanSettings({ delta: Math.round(Number(v)) }) });
  }
  const reset = () => db.settings.delete(SETTINGS_KEY);
  // «HFV in den Vordergrund» (Noah 29.11.2026 «1a»): the hint on Heute when your HFV is high; on or off, the limit, the highest 10 % of your last 12 months
  const hq = liveQuery(() => db.settings.get(HFV_KEY));
  const hs = $derived(cleanHfv($hq?.value));
  const saveHfv = (patch) => db.settings.put({ key: HFV_KEY, value: cleanHfv({ ...hs, ...patch, ...(patch.min != null ? { own: true } : {}) }) });
  // without an own limit the hint speaks from the highest 10 % of your 12 months: say the number (Noah «1a» 02.01.2027)
  const hfvAuto = $derived(f?.table ? autoLimit(f.table, today, hs) : null);
  const rq = liveQuery(() => db.settings.get(RECOVERY_KEY));
  const rs = $derived(cleanRecovery($rq?.value));
  const hfvUsual = $derived(hs.on === HFV_DEFAULTS.on && !hs.own && hs.top === HFV_DEFAULTS.top);
</script>

<div class="card af" data-auffaellt data-auffaellt-state={state}>
  <FormBestwerte table={f?.table} {today} />
  {#if state === 'up'}
    <Sicherheit level="trend" />
    {#each hits as h (h.key)}
      <div class="hit" data-auffaellt-hit={h.key}>
        <p class="sen" data-auffaellt-text>{sentence(h)}</p>
        <p class="sub">{detail(h)}</p>
      </div>
    {/each}
    <div class="ask">
      <span>{t('Do you know why? A marker helps the evaluations.')}</span>
      <button type="button" class="btn" onclick={() => (sheet = { from: period.from, to: period.to })} data-auffaellt-mark>{t('Set a marker')}</button>
    </div>
  {:else if state === 'none'}
    {#if calmText}<p class="wait" data-auffaellt-text>{calmText}</p>{/if}
    {#each notes as n (n.key)}
      <p class="wait" data-auffaellt-note={n.key} data-auffaellt-text>{noteText(n)}</p>
    {/each}
  {:else if state === 'marked'}
    <p class="wait" data-auffaellt-text>{t('The newest day carries a marker, so nothing is judged.')}</p>
  {:else if state === 'few'}
    <Sicherheit level="few" />
    <p class="wait" data-auffaellt-text>{t('Too few resting pulse values yet: the app needs {n} days with a value to know your normal.', { n: MIN_BASE })}</p>
  {:else}
    <p class="wait" data-auffaellt-text>{t('No resting pulse of the last days. It comes with Fitbit.')}</p>
  {/if}

  <FormBestwerte table={f?.table} {today} part="list" />
  <details class="how" data-auffaellt-how>
    <summary><Info size={16} aria-hidden="true" /><span>{t('How it is counted')}</span><ChevronDown class="cv" size={16} aria-hidden="true" /></summary>
    <p>{t('Your normal is the middle of your resting pulse values of the last 12 months before the last 3 days, the same period as in Auswerten. The card speaks when the mean of the last 3 days is at least {d} beats above it. It only says what it sees, never why.', { d: set.delta })}</p>
    <p>{t('HRV and sleep are looked at the same way: the card speaks when the last days are {h} % (HRV) or {s} min (sleep) under your normal, or when the newest value is {hn} % or {sn} min under it (sleep also under {m} h).', { h: Math.round(HRV_LOW * 100), s: SLEEP_LOW, hn: Math.round(HRV_LOW_NOW * 100), sn: SLEEP_LOW_NOW, m: SLEEP_MIN / 60 })}</p>
    <p>{t('Days with a marker count neither into the normal nor as a trigger. That keeps the normal clean after an illness or an injury.')}</p>
    <label class="fld"><span>{t('Beats above the normal')}</span><input class="inp" type="number" inputmode="numeric" min="1" max="10" value={set.delta} onchange={(e) => saveDelta(e.currentTarget.value)} data-auffaellt-delta /></label>
    {#if set.delta !== DEFAULTS.delta}
      <button type="button" class="btn sm" onclick={reset} data-auffaellt-reset>{t('Back to the usual values')}</button>
    {/if}
  </details>
  <details class="how" data-hfv-how>
    <summary><Info size={16} aria-hidden="true" /><span>{t('HRV hint on Today')}</span><ChevronDown class="cv" size={16} aria-hidden="true" /></summary>
    <p>{t('When your HRV is high, Today says it once, quietly: a good day for something demanding. It is only a suggestion. You can change the limit or switch it off.')}</p>
    <label class="chk"><input type="checkbox" checked={hs.on} onchange={(e) => saveHfv({ on: e.currentTarget.checked })} data-hfv-on /><span>{t('Show the hint on Today')}</span></label>
    <label class="fld"><span>{t('Hint from (ms)')}</span><input class="inp" type="number" inputmode="numeric" min={HFV_MIN_LIMIT} max={HFV_MAX_LIMIT} value={hs.min} disabled={!hs.on} onchange={(e) => saveHfv({ min: Number(e.currentTarget.value) })} data-hfv-min /></label>
    {#if hfvAuto != null}<p class="sub" data-hfv-auto>{t('You set no limit of your own: the hint speaks from the highest 10 % of your last 12 months, now {n} ms. Type a number to use your own.', { n: hfvAuto })}</p>{/if}
    <label class="chk"><input type="checkbox" checked={hs.top} disabled={!hs.on} onchange={(e) => saveHfv({ top: e.currentTarget.checked })} data-hfv-top /><span>{t('Also when it is among your highest 10 % of the last 12 months')}</span></label>
    {#if !hfvUsual}
      <button type="button" class="btn sm" onclick={() => db.settings.delete(HFV_KEY)} data-hfv-reset>{t('Back to the usual values')}</button>
    {/if}
    <label class="chk"><input type="checkbox" checked={rs.on} onchange={(e) => db.settings.put({ key: RECOVERY_KEY, value: cleanRecovery({ on: e.currentTarget.checked }) })} data-recovery-on /><span>{t('Also tell me when my sleep or HRV is far under my usual')}</span></label>
  </details>
</div>

{#if sheet}
  <MarkerSheet marker={null} prefill={sheet} {today} onsave={save} onclose={() => (sheet = null)} />
{/if}

<style>
  .af {
    display: grid;
    gap: 10px;
    min-width: 0;
  }
  .af > :global(.sg) {
    justify-self: start;
  }
  .hit {
    display: grid;
    gap: 2px;
  }
  .sen {
    margin: 0;
    font-weight: 600;
  }
  .sub,
  .wait {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ask {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }
  .ask span {
    flex: 1;
    min-width: 12rem;
    color: var(--ink-2);
  }
  .how summary {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
    cursor: pointer;
    color: var(--ink-2);
  }
  .how p {
    margin: 6px 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .chk {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    min-height: var(--tap);
    margin: 6px 0;
    padding: 6px 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .chk input {
    margin-top: 2px;
    flex: none;
  }
  .fld {
    display: grid;
    gap: 4px;
    max-width: 14rem;
    margin: 8px 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
</style>
