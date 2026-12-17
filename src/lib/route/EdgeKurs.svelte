<script>
  /**
   * «An den Edge schicken» for every tour (Noah «1 2 4 5» 16.12.2026, Idee 5): one button that saves the line with the places for a stop and the
   * turns as a FIT course for the Edge 850 and 1040 (the same file as on the route card). The GPX with the stops stays where it was. Nothing is
   * sent: the file is saved on the device or shared on a phone.
   */
  import { Download } from '@lucide/svelte';
  import { courseBytes, courseParts } from './fitkurs.js';
  import { saveFit } from '../gpxout.js';
  import { t, tn } from '../i18n.svelte.js';

  /** line: [[lat, lon, ele?]]; ele: a series of heights over the line or null; stops: [{ lat, lon, name, kind }] */
  let { line = [], ele = null, km = 0, name = '', stops = [] } = $props();
  const parts = $derived(courseParts({ line, km, stops, text: (k, v) => t(k, v) }));
  const count = $derived(Math.min(parts.stops, 100) + parts.turns);
  let msg = $state('');
  async function save() {
    const c = courseBytes({ line, ele, km, name, stops, text: (k, v) => t(k, v) });
    if (!c) return;
    const r = await saveFit(c.bytes, name || 'route');
    if (r === 'cancelled') return;
    msg = r === 'shared' ? t('Shared.') : t('Saved. On the Garmin: copy it with Garmin Express or the Connect app; on the Wahoo: import it in the app.');
  }
</script>

{#if line.length > 1 && count}
  <div class="ek-fit" data-edge-course>
    <button type="button" class="btn sm" onclick={save} data-edge-course-save><Download size={16} aria-hidden="true" />{t('Send to the Edge')}</button>
    <p class="ek-note">{tn(count, 'FIT course with {n} point', 'FIT course with {n} points', { n: count })}. {t('For the Edge 850 and 1040: the route with the places and the turns as course points. The Edge announces them on the way, even when the phone is off. Copy the file into the folder «NewFiles» of the Edge.')}</p>
    {#if msg}<p class="ek-note" role="status">{msg}</p>{/if}
  </div>
{/if}

<style>
  .ek-fit {
    display: grid;
    gap: 6px;
    justify-items: start;
  }
  .ek-note {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
</style>
