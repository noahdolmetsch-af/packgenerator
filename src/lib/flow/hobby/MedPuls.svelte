<script>
  /**
   * «Puls» on the page of ONE meditation (Noah 13.12.2026 «1 pro sitzung: alles plus gesamter verlauf als diagramm mit mouseover und anzeige von tiefstem puls»):
   * the pulse of the watch from 10 minutes before the start to 3 minutes after the end, four numbers (before, lowest, at the end, after) and the whole course
   * as a chart you can point at (home/UhrPulsKurve.svelte in its quiet form, the lowest point marked). The pulse is fetched when the page opens and kept on this
   * device (flow/medpuls.js). The watch hands its data over only at the next sync with the phone: then the card says so and offers «Check again».
   * Observation only: it says what the watch measured, never whether it was good.
   */
  import { RefreshCw, Award } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import UhrPulsKurve from '../../home/UhrPulsKurve.svelte';
  import { db } from '../../db.js';
  import { call } from '../../health.js';
  import { loadMedPuls, windowOfSession, dropOf, readRows, LEAD_MIN } from '../medpuls.js';
  import { tiefOf, tiefAtOf, zeitImTief } from '../pulstief.js';
  import { typicalCurve } from '../medpulsmuster.js';
  import { placeOf, recordOf } from '../medpulsort.js';
  import { FITBIT_HASH } from '../../health/client.svelte.js';
  import { t, locale } from '../../i18n.svelte.js';

  let { sess = null } = $props();

  const can = $derived(!!sess && !!windowOfSession(sess));
  let cur = $state({ state: 'wait' });
  let asked = '';
  const fetchPuls = (force = false) => {
    if (!sess) return;
    cur = { state: 'wait' };
    loadMedPuls(db, $state.snapshot(sess), { call, force }).then((r) => (cur = r));
  };
  $effect(() => {
    if (!can || asked === sess.id) return;
    asked = sess.id;
    fetchPuls();
  });

  // «Mit deiner typischen Kurve vergleichen» (Noah 21.12.2026 «3a»): the middle of your other sessions as a grey line, only on a tap (like «Mit letztem Mal vergleichen»)
  const rowsQ = liveQuery(() => readRows(db).catch(() => []));
  let compareOn = $state(false);
  // the resting pulse of the watch on the day of the session, to read the numbers against (Noah 21.12.2026 «1b»: «Ruhepuls des Tages zum Vergleich»)
  const restQ = $derived(sess?.day ? liveQuery(async () => Number((await db.healthDays.get(sess.day))?.restingHr) || null) : null);
  const rest = $derived(restQ ? $restQ : null);
  const typical = $derived(sess && $rowsQ ? typicalCurve($rowsQ, sess.id, { min: Number(sess.min) || null }) : null);
  const row = $derived(cur.state === 'ok' ? cur.row : null);
  const drop = $derived(row ? dropOf(row) : null);
  // «Einordnung» und «Rekord» (Noah «2c» 21.12.2026): where the quiet low point lies among your sessions, and whether it was your quietest in weeks
  const hold = $derived(row ? zeitImTief(row) : null); // «Zeit im Tief» (Noah «4a» 21.12.2026): minutes near the quiet low point
  const one = (x) => Number(x).toLocaleString(locale(), { maximumFractionDigits: 1 });
  const place = $derived(row && $rowsQ ? placeOf($rowsQ, row.id) : null);
  const record = $derived(row && $rowsQ ? recordOf($rowsQ, row.id) : null);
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

{#if can}
  <section class="surf mp" aria-labelledby="mp-h" data-med-puls>
    <h2 id="mp-h" class="nk">{t('Pulse')}</h2>
    {#if cur.state === 'wait'}
      <p class="hint" role="status">{t('Fetching the pulse of the watch …')}</p>
    {:else if row}
      <dl class="facts num" data-med-puls-zahlen>
        {#if row.pre != null}<div><dt>{t('Before the start')}</dt><dd><b>{row.pre}</b></dd></div>{/if}
        <div data-med-puls-tiefster><dt>{t('Quiet low')}</dt><dd><b>{tiefOf(row)}</b><small>{t('after {n} min', { n: Math.round(tiefAtOf(row) ?? 0) })}</small>{#if row.low2 != null && row.low < row.low2}<small data-med-puls-einzel>{t('single value {n}', { n: row.low })}</small>{/if}</dd></div>
        {#if row.end != null}<div><dt>{t('At the end|pulse')}</dt><dd><b>{row.end}</b></dd></div>{/if}
        {#if row.post != null}<div><dt>{t('After the end')}</dt><dd><b>{row.post}</b></dd></div>{/if}
        {#if row.calm != null}<div data-med-puls-calm><dt>{t('Calm after')}</dt><dd><b>{row.calm}</b><small>{t('min')}</small></dd></div>{/if}
        {#if hold != null}<div data-med-puls-halt><dt>{t('Time in the low')}</dt><dd><b>{one(hold)}</b><small>{t('min')}</small></dd></div>{/if}
        {#if rest}<div data-med-puls-ruhepuls><dt>{t('Resting pulse of the day')}</dt><dd><b>{rest}</b></dd></div>{/if}
      </dl>
      {#if drop != null && drop > 0}
        <p class="sum" data-med-puls-satz>{t('The quiet low point was {n} beats below the average before the start.', { n: drop })}</p>
      {:else if drop != null}
        <p class="sum" data-med-puls-satz>{t('The quiet low point was not below the average before the start.')}</p>
      {/if}
      {#if place}
        <p class="sum" data-med-puls-platz={place.place}>{place.place === 'deep' ? t('Quiet low point: in the lowest fifth of your {n} sessions.', { n: place.n }) : place.place === 'high' ? t('Quiet low point: in the highest fifth of your {n} sessions.', { n: place.n }) : t('Quiet low point: in the middle of your {n} sessions.', { n: place.n })}</p>
      {/if}
      {#if record}
        <p class="rek" data-med-puls-rekord={record.kind}><Award size={16} aria-hidden="true" />{record.kind === 'best' ? t('Your quietest low point so far.') : t('Your quietest low point in {n} weeks.', { n: record.weeks })}</p>
      {/if}
      {#if cur.curve}
        <UhrPulsKurve curve={cur.curve.curve} avg={row.mean} endMin={cur.curve.endMin} startMin={LEAD_MIN} quiet tall compare={compareOn && typical ? { curve: typical.curve, endMin: typical.endMin, label: t('Your typical session') } : null} />
        {#if typical}<p class="hint"><button type="button" class="lnk" aria-pressed={compareOn} onclick={() => (compareOn = !compareOn)} data-med-puls-typisch>{compareOn ? t('Hide your typical session') : t('Compare with your typical session')}</button></p>{/if}
      {/if}
      {#if row.post == null}<p class="hint" data-med-puls-spaeter>{t('The time after the end is still missing: the watch hands it over at the next sync.')} <button type="button" class="lnk" onclick={() => fetchPuls(true)}>{t('Check again|pulse')}</button></p>{/if}
    {:else if cur.state === 'none'}
      <p class="hint" data-med-puls-none>{t('The watch has not handed over the pulse of this time yet. It comes after the next sync with the phone.')}</p>
      <button type="button" class="btn" onclick={() => fetchPuls(true)} data-med-puls-again><RefreshCw size={16} aria-hidden="true" />{t('Check again|pulse')}</button>
    {:else}
      <p class="hint" role="status" data-med-puls-fehler>{errText}</p>
      <p class="acts">
        <button type="button" class="btn" onclick={() => fetchPuls(true)} data-med-puls-again><RefreshCw size={16} aria-hidden="true" />{t('Try again')}</button>
        {#if cur.code === 'not_connected' || cur.code === 'google_login_needed'}<a class="lnk" href={FITBIT_HASH}>{t('Open Fitbit settings')}</a>{/if}
      </p>
    {/if}
  </section>
{/if}

<style>
  .mp {
    display: grid;
    gap: 10px;
    min-width: 0;
    padding: 16px 18px;
  }
  @media (min-width: 720px) {
    .mp {
      padding: 20px 24px;
    }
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
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 2px 6px;
  }
  .facts b {
    font-size: var(--fs-h3);
    font-weight: 700;
  }
  .facts small {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .sum,
  .hint {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .rek {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    color: var(--ink);
    font-size: var(--fs-small);
    font-weight: 600;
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
