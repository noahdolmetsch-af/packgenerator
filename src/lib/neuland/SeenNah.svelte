<script>
  import KlappZeile from '../ui/KlappZeile.svelte';
  /**
   * «Unbekannte Seen in der Nähe» and the «Seen-Runde» (Noah «4b» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): under the goal card of the
   * lakes: the lakes you have not reached yet, nearest to your home place first (five at first, «All» opens the rest), and one button «Lake round»
   * that asks the free bike router once for a round from home past two or three of them (SpotRoundSheet.svelte with `stops`; plan it as a trip or
   * take the GPX). The counting is in seen-nah.js on the result of computeFrom, so it costs nothing extra. Without a home place one button sets it.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { unknownLakes, roundLakes } from './seen-nah.js';
  import SpotRoundSheet from './SpotRoundSheet.svelte';
  import HomePlaceSheet from '../ich/HomePlaceSheet.svelte';
  import { t, tn, num } from '../i18n.svelte.js';
  import { Waves, MapPin, Route } from '@lucide/svelte';

  let { result } = $props();
  const col = $derived(result?.collections?.find((c) => c.id === 'lakes') ?? null);
  const homeQ = liveQuery(async () => (await db.settings.get('homePlace'))?.value ?? null);
  const home = $derived($homeQ ?? null);
  const unknown = $derived(col && home ? unknownLakes(col.items, col.visited, home) : []);
  const stops = $derived(roundLakes(unknown));
  const LIST = 5;
  let all = $state(false);
  let placeOpen = $state(false);
  let round = $state(false);
  const shown = $derived(all ? unknown : unknown.slice(0, LIST));
  const rowText = (l) => `${l.region ? `${l.region} · ` : ''}${t('{n} km from home', { n: num(l.km) })}${l.alt ? ` · ${num(l.alt)} m` : ''}`;
</script>

{#if col && $homeQ !== undefined}
  <section class="sn rv-box pad" aria-labelledby="sn-h" data-seen-nah>
    <h2 id="sn-h"><Waves size={20} aria-hidden="true" />{t('Unknown lakes nearby')}</h2>
    {#if !home}
      <p class="sn-hs">{t('Set your home place, then the app shows the lakes you have not reached around it.')}</p>
      <button type="button" class="btn" onclick={() => (placeOpen = true)} data-sn-home><MapPin size={16} aria-hidden="true" />{t('Set your home place')}</button>
    {:else if !unknown.length}
      <p class="sn-hs" data-sn-none>{t('No unknown lake within {n} km of your home. Nice!', { n: 60 })}</p>
    {:else}
      <p class="sn-hs">{tn(unknown.length, '{n} lake you have not reached within 60 km of home, the nearest first.', '{n} lakes you have not reached within 60 km of home, the nearest first.')}</p>
      <ul class="sn-list" data-sn-list>
        {#each shown as l (l.id)}
          <li data-sn-lake={l.id}><b>{l.name}</b><small>{rowText(l)}</small></li>
        {/each}
      </ul>
      {#if unknown.length > LIST}
        <button type="button" class="btn btn-link" aria-expanded={all} onclick={() => (all = !all)} data-sn-all>{all ? t('Fewer') : t('All {n}', { n: unknown.length })}</button>
      {/if}
      {#if stops.length}
        <button type="button" class="btn hi" onclick={() => (round = true)} data-sn-round><Route size={20} aria-hidden="true" />{t('Lake round')}</button>
        <p class="sn-hs">{t('One round from home past {name}.', { name: stops.map((x) => x.name).join(', ') })}</p>
      {:else}
        <p class="sn-hs" data-sn-noround>{t('No round for now: the unknown lakes lie too far apart.')}</p>
      {/if}
    {/if}
  </section>
{/if}
{#if placeOpen}<HomePlaceSheet current={null} onclose={() => (placeOpen = false)} />{/if}
{#if round && home && stops.length}<SpotRoundSheet {home} {stops} onclose={() => (round = false)} />{/if}

<style>
  .sn { display: grid; gap: 10px; margin: 0 0 16px; justify-items: start; }
  .sn h2 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: var(--fs-section); font-weight: 700; }
  .sn-hs { margin: 0; color: var(--ink-2); }
  .sn-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; width: 100%; }
  .sn-list li { display: grid; gap: 1px; min-height: var(--row); align-content: center; }
  .sn-list small { color: var(--ink-3); }
</style>
