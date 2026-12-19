<script>
  /**
   * Paket G (Noah 19.10.2026 «1a», «4-6»): on the packing list of a planned tour, up to three short
   * hints from data the app has: the ride goes into the dark (light, reflective vest), a high UV index
   * (sunscreen, sunglasses; on a ski tour the glacier glasses) and, on a round tour with wind, which
   * way round gives the tailwind home. Each item only with «Add» (with the page's Undo); hidden for this
   * trip with «×» (trip.skyOff). Nothing shows when nothing applies.
   */
  import { lightTip, sunTip, windTip, compass, lightBattery } from '../toursky.js';
  import { modeHours } from '../live/lichter.js';
  import { t, nameOf } from '../i18n.svelte.js';
  import { dauer } from '../dauer.js';
  import { Moon, Sun, Wind, Plus, Check, X } from '@lucide/svelte';

  // parts: which of the three hints show here («Enough for the tour?» takes the light, the conditions keep sun and wind, Noah 30.11.2026 «5a»);
  // bare: without its own card, when it stands inside another one
  let { trip, items = [], place = null, lights = [], onadd, oncreate = null, onhide = null, parts = ['light', 'sun', 'wind'], bare = false } = $props();

  const isSki = $derived(trip?.domain === 'ski');
  const off = $derived(new Set(trip?.skyOff ?? []));
  const light = $derived(trip && parts.includes('light') && !off.has('light') ? lightTip(trip, items, place) : null);
  const sun = $derived(trip && parts.includes('sun') && !off.has('sun') ? sunTip(trip, items) : null);
  const wind = $derived(trip && parts.includes('wind') && !off.has('wind') ? windTip(trip) : null);
  // your lights (typed on the live page, kept in this browser; the page hands them over) against the dark hours of the tour
  const battery = $derived(light?.load?.darkH > 0 ? lightBattery(lights, light.load.darkH) : []);
  const stateText = (b) => (b.state === 'ok' ? t('lasts') : b.state === 'tight' ? t('lasts barely') : t('does not last'));
  const KIND = { lamp: 'Light', vest: 'Reflective vest', nightglasses: 'Night glasses', sunscreen: 'Sunscreen', sunglasses: 'Sunglasses', glacier: 'Glacier glasses' };
</script>

{#snippet wants(list)}
  <ul class="sk-want">
    {#each list as w (w.kind)}
      <li>
        {#if w.onList}
          <span class="sk-on"><Check size={16} aria-hidden="true" />{nameOf(w.item)}</span>
        {:else if w.item}
          <button type="button" class="btn sm" onclick={() => onadd?.(w.item.id)} data-sky-add={w.kind}><Plus size={16} aria-hidden="true" />{t('Add {item}', { item: nameOf(w.item) })}</button>
        {:else}
          <span class="sk-none">{t('{kind}: not in your material yet', { kind: t(KIND[w.kind]) })}{#if oncreate}{' '}<button type="button" class="btn btn-link sm" onclick={() => oncreate(t(KIND[w.kind]))} data-sky-new={w.kind}>{t('New item')}</button>{/if}</span>
        {/if}
      </li>
    {/each}
  </ul>
{/snippet}

{#snippet hide(key)}
  {#if onhide}<button type="button" class="sk-x" aria-label={t('Hide for this trip')} onclick={() => onhide(key)}><X size={16} aria-hidden="true" /></button>{/if}
{/snippet}

{#if light || sun || wind}
  <section class="sky" class:card={!bare} class:bare aria-label={t('Hints for this tour')} data-section="tour-sky">
    {#if light}
      <div class="sk-row" data-sky="light">
        <span class="sk-ib" aria-hidden="true"><Moon size={20} /></span>
        <div class="sk-m">
          <p class="sk-t">{isSki ? (light.set ? t('You may still be out after sunset ({time}).', { time: light.set }) : t('You may still be out in the dark.')) : light.set ? t('You ride after sunset ({time}).', { time: light.set }) : t('You ride into the dark.')}</p>
          {@render wants(light.want)}
          {#if light.load?.darkH > 0 && !isSki}
            <div class="sk-bat" data-sky-battery>
              {#if battery.length}
                <p class="sk-s">{t('Dark on this tour: about {time}. Your lights on a full charge:', { time: dauer(light.load.darkH * 60) })}</p>
                <ul class="sk-lights">
                  {#each battery as b (b.light.id)}
                    <li data-sky-light={b.state}>
                      <b>{b.light.name || t('Light')}</b>
                      <span>{b.haveH} h{b.mode?.name ? ` (${b.mode.name})` : ''} · {stateText(b)}</span>
                      {#if b.advice?.kind === 'lower'}<span class="sk-adv">{t('mode «{m}» lasts ({h} h)', { m: b.advice.mode.name || '·', h: modeHours(b.advice.mode) })}</span>
                      {:else if b.advice?.kind === 'charge'}<span class="sk-adv">{b.advice.min ? t('plan a charge on the way (empty to full: {m} min)', { m: b.advice.min }) : t('plan a charge or a power bank on the way')}</span>{/if}
                    </li>
                  {/each}
                </ul>
              {:else}
                <p class="sk-s">{t('Dark on this tour: about {time}.', { time: dauer(light.load.darkH * 60) })} <a href="#/live">{t('Type your lights on the live page, then the tour counts the battery.')}</a></p>
              {/if}
            </div>
          {/if}
        </div>
        {@render hide('light')}
      </div>
    {/if}
    {#if sun}
      <div class="sk-row" data-sky="sun">
        <span class="sk-ib" aria-hidden="true"><Sun size={20} /></span>
        <div class="sk-m">
          <p class="sk-t">{sun.snow ? t('UV index up to {uv}, and the snow reflects.', { uv: sun.uv }) : t('UV index up to {uv}: high.', { uv: sun.uv })}</p>
          {@render wants(sun.want)}
        </div>
        {@render hide('sun')}
      </div>
    {/if}
    {#if wind}
      <div class="sk-row" data-sky="wind">
        <span class="sk-ib" aria-hidden="true"><Wind size={20} /></span>
        <div class="sk-m">
          <p class="sk-t">{t('Wind from the {dir}, about {kmh} km/h.', { dir: t(compass(wind.windFrom)), kmh: wind.wind })}</p>
          <p class="sk-s">{wind.way === 'keep' ? t('Ride the round as planned: the tailwind comes on the way home.') : t('Ride the round the other way: then the tailwind comes on the way home.')}</p>
        </div>
        {@render hide('wind')}
      </div>
    {/if}
  </section>
{/if}

<style>
  .sky { padding: var(--sp-3); display: grid; gap: var(--sp-3); }
  .sky.bare { padding: 0; }
  .sk-row { display: flex; align-items: flex-start; gap: var(--sp-2); }
  .sk-ib { display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: var(--radius); background: var(--paper-2); color: var(--ink); flex: none; }
  .sk-m { flex: 1; min-width: 0; display: grid; gap: var(--sp-1); }
  .sk-t { margin: 0; font-size: var(--fs-small); font-weight: 600; overflow-wrap: break-word; }
  .sk-s { margin: 0; font-size: var(--fs-small); color: var(--ink-2); overflow-wrap: break-word; }
  .sk-bat { display: grid; gap: var(--sp-1); }
  .sk-lights { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--sp-1); font-size: var(--fs-small); }
  .sk-lights li { display: flex; flex-wrap: wrap; gap: 2px var(--sp-2); }
  .sk-lights li[data-sky-light='short'] span:first-of-type { color: var(--bad); }
  .sk-adv { color: var(--ink-2); }
  .sk-s a { color: inherit; }
  .sk-want { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--sp-2); }
  .sk-want .btn.sm { min-height: var(--tap); }
  .sk-on { display: inline-flex; align-items: center; gap: 4px; min-height: var(--tap); font-size: var(--fs-small); color: var(--ok); }
  .sk-none { display: inline-flex; align-items: center; min-height: var(--tap); font-size: var(--fs-small); color: var(--ink-2); flex-wrap: wrap; gap: 0 6px; }
  .sk-none :global(.btn) { white-space: nowrap; }
  .sk-x { min-width: 44px; min-height: var(--tap); border: 0; background: none; color: var(--ink-3); border-radius: var(--r-ctl); cursor: pointer; flex: none; }
  .sk-x:focus-visible { outline: var(--focus-ring); }
</style>
