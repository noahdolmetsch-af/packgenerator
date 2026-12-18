<script>
  /**
   * «Bulletin und deine Route» in «Tour planen» (Noah 17.12.2026 «Idee 2»): the person types the height and the aspects (directions a slope faces) the
   * avalanche bulletin names (trip.ski.plan.zoneFrom in m, trip.ski.plan.aspects as a list), the app counts the metres of the route that are steeper than
   * 30° there, from the terrain model (terrain.js, same load as «Steepness of the route»). Only a count: it never says whether the route is fine.
   * Props: trip, plan (trip.ski.plan), line ([[lat, lon], …] of the route).
   */
  import { onMount } from 'svelte';
  import { setPlan } from './skidb.js';
  import { togglePlanList } from './planlists.js';
  import { loadTerrain, zoneMeters } from '../skivorschlaege/terrain.js';
  import { ASPECTS, zoneHeight } from '../skivorschlaege/lawinen.js';
  import { t, num } from '../i18n.svelte.js';

  let { trip, plan = {}, line = [] } = $props();
  let terr = $state.raw(null);
  onMount(() => {
    let live = true;
    loadTerrain(line).then((r) => live && (terr = r));
    return () => (live = false);
  });

  const label = (id) => t(`${id}|aspect`);
  const from = $derived(zoneHeight(plan.zoneFrom));
  const aspects = $derived((plan.aspects ?? []).filter((a) => ASPECTS.some((x) => x.id === a)));
  const metres = $derived(terr ? zoneMeters(terr, from, aspects) : null);
  const where = $derived(
    [from ? t('above {h} m', { h: num(from) }) : null, aspects.length ? t('facing {a}', { a: aspects.map(label).join(', ') }) : null].filter(Boolean).join(` ${t('and|join')} `),
  );
</script>

<section class="surf sk-pad box" aria-labelledby="zo-h" data-plan="zone">
  <h2 id="zo-h" class="sk-title">{t('Bulletin and your route')}</h2>
  <p class="sk-quiet">{t('Type the height and the aspects the bulletin names. The app counts the metres of your route over 30° there. Only a count: it does not judge.')}</p>
  <label class="sk-field"><span>{t('Danger spots above (m)')}</span><input class="inp num" inputmode="numeric" value={plan.zoneFrom ?? ''} onchange={(e) => setPlan(trip.id, { zoneFrom: zoneHeight(e.currentTarget.value) })} data-f="zoneFrom" /></label>
  <p class="sk-quiet" data-zone-hint>{t('In the bulletin it reads «above 2200 m». Leave the field empty when the bulletin names no height.')}</p>
  <p class="sk-quiet" data-aspect-hint>{t('Aspects: the slope directions of the danger rose in the bulletin. N is north, NE north-east, E east, and so on.')}</p>
  <div class="sk-chips" role="group" aria-label={t('Aspects named in the bulletin')}>
    {#each ASPECTS as a (a.id)}
      <button type="button" class="sk-chip num" aria-pressed={aspects.includes(a.id)} onclick={() => togglePlanList(trip.id, 'aspects', a.id, ASPECTS)} data-aspect={a.id}>{label(a.id)}</button>
    {/each}
  </div>
  {#if metres != null && where}
    <p class="res" data-zone-result>{t('{m} m of your route are steeper than 30° {where}', { m: num(metres), where })}</p>
  {/if}
</section>

<style>
  .box { display: flex; flex-direction: column; gap: 12px; }
  .res { margin: 0; font-weight: 600; }
</style>
