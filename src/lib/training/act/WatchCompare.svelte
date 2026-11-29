<script>
  /**
   * «Garmin gegen Fitbit» auf der Fahrt (Noah 27.11.2026 «1a 2a 3a 4a» und «unterschiede was die herzfrequenzaufzeichnung angeht spannend zu sehen»):
   * one quiet card under the values of a ride a Garmin recorded, when the Fitbit recorded the same ride too: the two mean pulses side by side and how
   * much later or shorter the watch was. Only looking: the Garmin values count everywhere (flow/dieselbe.js, flow/fahrtpuls.js). Loaded only on the page of the activity.
   */
  import { liveQuery } from 'dexie';
  import { Watch } from '@lucide/svelte';
  import { db } from '../../db.js';
  import { rideCompare } from '../../flow/fahrtpuls.js';
  import { t, num } from '../../i18n.svelte.js';

  let { act = null } = $props();
  const rowQ = $derived(act?.day ? liveQuery(() => db.healthDays.get(act.day)) : null);
  const c = $derived(act ? rideCompare(act, $rowQ ?? null) : null);
  const beats = $derived(c?.diff == null ? '' : c.diff === 0 ? t('the same') : c.diff < 0 ? t('{n} beats lower', { n: num(Math.abs(c.diff)) }) : t('{n} beats higher', { n: num(c.diff) }));
  const start = $derived(c?.startDiff == null || Math.abs(c.startDiff) < 2 ? '' : c.startDiff > 0 ? t('Fitbit started {n} min later', { n: num(c.startDiff) }) : t('Fitbit started {n} min earlier', { n: num(Math.abs(c.startDiff)) }));
  const length = $derived(c?.minDiff == null || Math.abs(c.minDiff) < 2 ? '' : c.minDiff < 0 ? t('and recorded {n} min less', { n: num(Math.abs(c.minDiff)) }) : t('and recorded {n} min more', { n: num(c.minDiff) }));
</script>

{#if c}
  <div class="card wc" data-section="watch-compare">
    <span class="wi" aria-hidden="true"><Watch size={18} /></span>
    <div class="wb">
      <p class="wh">{t('Fitbit recorded this ride too')}</p>
      {#if c.garmin != null && c.fitbit != null}
        <p class="wp num" data-wc-hr><b>Garmin Ø {c.garmin}</b> · <b>Fitbit Ø {c.fitbit}</b> <small>({beats})</small></p>
      {/if}
      {#if start || length}<p class="ws" data-wc-time>{[start, length].filter(Boolean).join(' ')}</p>{/if}
      <p class="ws">{t('Only to compare: the Garmin values count everywhere.')}</p>
    </div>
  </div>
{/if}

<style>
  .wc { display: flex; gap: 12px; padding: 14px 16px; }
  .wi { color: var(--ink-2); padding-top: 2px; }
  .wb { flex: 1; min-width: 0; }
  .wb p { margin: 0; }
  .wh { font: 600 var(--fs-body) / 1.3 var(--font-body); }
  .wp { margin-top: 4px; }
  .wp small { color: var(--ink-2); }
  .ws { margin-top: 4px; color: var(--ink-2); font-size: var(--fs-small); }
</style>
