<script>
  /**
   * «Puls zu jedem Haken» (Noah «1a 2a» 29.12.2026): on the page «Geschafft» the pulse of the watch around the tick, for every tick that has a duration.
   * A tick that comes from a session of the meditation timer shows the whole card of the session (hobby/MedPuls.svelte); every other tick shows its mean, highest and lowest
   * beat and the course as a line you can point at (home/UhrPulsKurve.svelte). The time asked for comes from the tick (moment and duration, flow/tickpuls.js); the card says
   * which minutes it used. The watch hands its data over only at the next sync with the phone: then the card says so and offers «Check again». Observation only.
   */
  import { untrack } from 'svelte';
  import { RefreshCw } from '@lucide/svelte';
  import UhrPulsKurve from '../home/UhrPulsKurve.svelte';
  import MedPuls from './hobby/MedPuls.svelte';
  import { db } from '../db.js';
  import { call } from '../health.js';
  import { loadEntryPuls, sourceOfEntry } from './tickpuls.js';
  import { LEAD_MIN } from './medpuls.js';
  import { FITBIT_HASH } from '../health/client.svelte.js';
  import { t, locale } from '../i18n.svelte.js';

  let { entry = null } = $props();

  // what the tick is: a session of the timer (own card), a tick with a time (this card) or nothing the watch could be asked for
  let src = $state.raw({ kind: null });
  let cur = $state({ state: 'wait' });
  const want = $derived(entry ? `${entry.id}|${entry.at}|${entry.min ?? ''}|${entry.via ?? ''}` : '');
  $effect(() => {
    // only a change of the tick's moment, duration or way asks again (a note or a feeling does not): the effect reads nothing else
    if (!want) return;
    const e = untrack(() => $state.snapshot(entry));
    let stale = false;
    (async () => {
      const s = await sourceOfEntry(db, e).catch(() => null);
      if (stale) return;
      src = s ? { kind: s.kind, s: s.s } : { kind: null };
      if (!s || s.kind === 'session') return;
      cur = { state: 'wait' };
      const r = await loadEntryPuls(db, e, { call }).catch(() => ({ state: 'error' }));
      if (!stale) cur = r;
    })();
    return () => (stale = true);
  });
  function again() {
    const e = entry ? $state.snapshot(entry) : null;
    if (!e) return;
    cur = { state: 'wait' };
    loadEntryPuls(db, e, { call, force: true }).then((r) => (cur = r));
  }

  const row = $derived(cur.state === 'ok' ? cur.row : null);
  const clock = (iso) => new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  const errText = $derived(
    cur.state !== 'error'
      ? ''
      : cur.code === 'network' || cur.code === 'timeout'
        ? t('No connection just now. The pulse comes when you are online.')
        : cur.code === 'not_connected' || cur.code === 'google_login_needed' || cur.code === 'unauthorized'
          ? t('Fitbit is not connected (any more). Connect it again under Ich › Fitbit.')
          : t('The pulse could not be fetched just now.'),
  );
</script>

{#if src.kind === 'session'}
  <div data-tick-puls="session"><MedPuls sess={src.s} /></div>
{:else if src.kind === 'tick'}
  <section class="card gs tp" data-tick-puls="tick" aria-labelledby="tp-h">
    <h2 id="tp-h" class="nk">{t('Pulse')}</h2>
    {#if cur.state === 'wait'}
      <p class="hint" role="status">{t('Fetching the pulse of the watch …')}</p>
    {:else if row}
      <dl class="facts num" data-tick-puls-zahlen>
        {#if row.pre != null}<div><dt>{t('Before the start')}</dt><dd><b>{row.pre}</b></dd></div>{/if}
        <div data-tick-puls-mean><dt>{t('Average heart rate')}</dt><dd><b>{row.mean}</b></dd></div>
        {#if row.top != null}<div><dt>{t('Highest|pulse')}</dt><dd><b>{row.top}</b></dd></div>{/if}
        {#if row.low != null}<div><dt>{t('Lowest|pulse')}</dt><dd><b>{row.low}</b></dd></div>{/if}
        {#if row.end != null}<div><dt>{t('At the end|pulse')}</dt><dd><b>{row.end}</b></dd></div>{/if}
        {#if row.post != null}<div><dt>{t('After the end')}</dt><dd><b>{row.post}</b></dd></div>{/if}
      </dl>
      {#if cur.curve}
        <UhrPulsKurve curve={cur.curve.curve} avg={row.mean} endMin={cur.curve.endMin} startMin={LEAD_MIN} quiet tall />
      {/if}
      <p class="hint" data-tick-puls-zeit>{t('Pulse of the watch from {a} to {b}. The time comes from your tick (moment and duration).', { a: clock(cur.window.at), b: clock(cur.window.endAt) })}</p>
      {#if row.post == null}<p class="hint" data-tick-puls-spaeter>{t('The time after the end is still missing: the watch hands it over at the next sync.')} <button type="button" class="lnk" onclick={again}>{t('Check again|pulse')}</button></p>{/if}
    {:else if cur.state === 'none'}
      <p class="hint" data-tick-puls-none>{t('The watch has not handed over the pulse of this time yet. It comes after the next sync with the phone.')}</p>
      <button type="button" class="btn" onclick={again} data-tick-puls-again><RefreshCw size={16} aria-hidden="true" />{t('Check again|pulse')}</button>
    {:else}
      <p class="hint" role="status" data-tick-puls-fehler>{errText}</p>
      <p class="acts">
        <button type="button" class="btn" onclick={again} data-tick-puls-again><RefreshCw size={16} aria-hidden="true" />{t('Try again')}</button>
        {#if cur.code === 'not_connected' || cur.code === 'google_login_needed'}<a class="lnk" href={FITBIT_HASH}>{t('Open Fitbit settings')}</a>{/if}
      </p>
    {/if}
  </section>
{/if}

<style>
  .tp {
    display: grid;
    gap: 10px;
    min-width: 0;
  }
  .nk {
    margin: 0;
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-2);
  }
  .facts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
    gap: 8px 10px;
    margin: 0;
  }
  .facts dt {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .facts dd {
    margin: 0;
  }
  .facts b {
    font-size: var(--fs-h3);
    font-weight: 700;
  }
  .hint {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 14px;
    margin: 0;
  }
  @media (max-width: 520px) {
    .facts {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
