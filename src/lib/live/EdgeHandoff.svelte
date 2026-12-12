<script>
  /**
   * «Strecke an den Edge schicken» (Noah «3a» 09.12.2026): the route of the Live-Karte as a FIT course for the Edge 850
   * and 1040, one tap (edgecourse.js: the route, the shops, food, water and petrol stations on the way and every turn as a
   * course point). The Edge then shows an arrow before each turn and says it out loud, with the phone off. The browser cannot
   * send to the Edge itself: on a phone the share list opens (pick Garmin Connect), else the file is saved and the line
   * below says how it gets onto the Edge. Used by the card «Ready for the ride?», under «Ride with OsmAnd instead?».
   *
   * Props: route ({ line, name }), points ([{ lat, lon, name, kind }] the places of the page), name.
   */
  import { Bike } from '@lucide/svelte';
  import { saveFit } from '../gpxout.js';
  import { edgeCourse } from './edgecourse.js';
  import { POI_KIND } from '../race/outside.js';
  import { t, tn } from '../i18n.svelte.js';

  let { route = null, points = [], name = '' } = $props();
  const NAME = { repair: 'Bike shop', camp: 'Place to sleep', own: 'Other stop' };
  const kindName = (k) => t(NAME[k] ?? POI_KIND[k]?.name ?? 'Other stop');
  let msg = $state('');
  async function go() {
    const c = edgeCourse(route, points, { name: name || route?.name, kindName, text: (k, v) => t(k, v) });
    if (!c) return;
    const r = await saveFit(c.bytes, name || route?.name || 'route');
    if (r === 'cancelled') return;
    const what = c.turns ? tn(c.turns, '{n} turn is in the course.', '{n} turns are in the course.', { n: c.turns }) : t('No turns found: only the route and the places are in the course.');
    msg = `${r === 'shared' ? t('Pick Garmin Connect in the list and send the course to the Edge there.') : t('Saved. Copy the file into the folder «NewFiles» of the Edge, or open it with Garmin Connect.')} ${what}`;
  }
</script>

{#if route?.line?.length > 1}
  <li class="lv-ready-row" data-live-edge>
    <Bike size={20} aria-hidden="true" />
    <span class="lv-ready-main"><b>{t('Send the route to the Edge')}</b>
      <small>{t('A course with the places and turns for the Edge 850 and 1040, also with the phone off.')}</small>
      {#if msg}<small role="status" data-live-edge-say>{msg}</small>{/if}</span>
    <button type="button" class="btn sm" onclick={go} data-live-edge-go>{t('Send to the Edge')}</button>
  </li>
{/if}

<style>
  /* the same row as the others on the card «Ready for the ride?» (their styles are scoped to ReadyCard) */
  .lv-ready-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }
  .lv-ready-main {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .lv-ready-main small {
    color: var(--ink-2);
  }
</style>
