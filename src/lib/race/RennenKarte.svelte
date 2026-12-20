<script>
  /**
   * «Karte und Betten» of a race (Noah «1c 2a 3a» 19.12.2026, `docs/decisions/etappen-rennen.md`): the nights of the race plan on the map, and for every night the beds
   * near the end of the day. The plan itself stays the one of «Strategie» (days, arrival, the way of sleeping); a tap on a bed makes it the place of that night and the
   * plan recalculates at once (the beds are the race's own places, loaded in the route book; nothing goes to a map server here).
   * Props: trip, route, sim (the played-through plan), pois (the race's places), fixed (the nights set by hand), onpick(night, bed | null), timeOf(ms), onclose.
   */
  import { X, Tent, Bed, Hotel, Info, Check } from '@lucide/svelte';
  import { t, num } from '../i18n.svelte.js';
  import { backClose } from '../ui/backclose.js';
  import { hm } from './race.js';
  import { bedKind } from './strategy.js';
  import { dayLines } from '../route/etappen.js';
  import { raceHref } from './parts.js';
  import '../bikes/velo-dlg.css';

  let { trip, route, sim, pois = [], fixed = {}, onpick = null, timeOf = (ms) => String(ms), onclose = null } = $props();

  let dialog = $state();
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const days = $derived(sim?.days ?? []);
  const cuts = $derived(days.filter((d) => d.bed !== 'finish').map((d) => d.toKm));
  const lines = $derived(dayLines(route, cuts));
  const sleeps = $derived(pois.filter((p) => p.kind === 'sleep' && Number.isFinite(p.km)));
  const spots = $derived(
    days
      .filter((d) => d.bed !== 'finish')
      .map((d, i) => {
        const end = lines[i]?.pts?.at(-1);
        return end ? { id: `night-${d.n}`, kind: 'pass', lat: end[0], lon: end[1], name: d.place || t('Night {n}', { n: d.n }), alt: null, fresh: false } : null;
      })
      .filter(Boolean),
  );
  const isPicked = (n, p) => fixed[n] && typeof fixed[n] === 'object' && fixed[n].name === p.name && Math.abs(fixed[n].km - p.km) < 0.5;
  // the beds around the end of a day: a little before it (the day ends earlier) and a little after (a longer day), the nearest four
  function bedsAt(d) {
    return sleeps
      .filter((p) => p.km > d.fromKm + 5 && p.km >= d.toKm - 30 && p.km <= d.toKm + 15)
      .sort((a, b) => Math.abs(a.km - d.toKm) - Math.abs(b.km - d.toKm))
      .slice(0, 4)
      .sort((a, b) => a.km - b.km);
  }
  const awayText = (p, d) => {
    const x = Math.round(p.km - d.toKm);
    return x === 0 ? t('at the end of the day') : x < 0 ? t('{km} km before the end of the day', { km: num(-x) }) : t('{km} km after the end of the day', { km: num(x) });
  };
  const pick = (d, p) => onpick?.(d.n, isPicked(d.n, p) ? null : { id: p.id ?? null, name: p.name, km: p.km, sub: p.sub ?? p.sym ?? '' });
</script>

<dialog class="sheet vdlg rk" bind:this={dialog} use:backClose onclose={() => onclose?.()} aria-labelledby="rk-h" data-race-karte>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="rk-h"><Tent size={20} aria-hidden="true" /> {t('Map and beds')}</h2>
      <p class="vd-sub">{t('The nights of your plan on the map. A tap on a bed makes it the place of that night; the plan recalculates at once.')}</p>
    </div>
    <button type="button" class="btn icon" aria-label={t('Close')} onclick={() => dialog?.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  {#if !route?.km || days.length === 0}
    <p class="note"><Info size={14} aria-hidden="true" />{t('Load the route under «Prepare» first.')}</p>
  {:else}
    <div class="map" data-rk-map>
      {#await import('../spur/TourMap.svelte') then m}<m.default {lines} {spots} height={240} label={t('Map of the days: every day has its own colour')} />{:catch}{/await}
    </div>
    <ol class="days" data-rk-list>
      {#each days as d (d.n)}
        <li data-rk-day={d.n}>
          <p class="dh"><b>{t('Day {n}', { n: d.n })}</b><span class="num">{num(d.toKm - d.fromKm)} km · {num(d.upM ?? 0)} {t('m up|short')} · {hm(d.rideH)}</span></p>
          {#if d.bed === 'finish'}
            <p class="night"><Tent size={14} aria-hidden="true" />{t('Finish')}</p>
            <p class="nm num">km {num(d.toKm)} · {t('Arrival')} {timeOf(d.arrive)}</p>
          {:else}
            <p class="night"><Tent size={14} aria-hidden="true" />{d.place ? t('Night {n}: {place}', { n: d.n, place: d.place }) : t('Night {n}: place still open', { n: d.n })}</p>
            <p class="nm num" class:warn={d.late}>km {num(d.toKm)} · {t('Arrival')} {timeOf(d.arrive)}{d.late ? ` · ${t('late')}` : ''}</p>
            {@const beds = bedsAt(d)}
            {#if beds.length}
              <ul class="beds" data-rk-beds={d.n}>
                {#each beds as p (p.id ?? `${p.name}-${p.km}`)}
                  {@const Icon = bedKind(p) === 'camp' ? Tent : /hotel/i.test(String(p.sub ?? p.sym)) ? Hotel : Bed}
                  <li>
                    <button type="button" class="bed" aria-pressed={isPicked(d.n, p)} onclick={() => pick(d, p)} data-rk-bed={p.id ?? p.name}>
                      <Icon size={16} aria-hidden="true" />
                      <span class="bt"><b>{p.name}</b><small>{bedKind(p) === 'camp' ? t('Campsite') : t('Place to sleep')} · km {num(Math.round(p.km))} · {awayText(p, d)}</small></span>
                      {#if isPicked(d.n, p)}<Check size={16} aria-hidden="true" />{/if}
                    </button>
                  </li>
                {/each}
              </ul>
            {:else}
              <p class="soft sm" data-rk-nobed>{t('No place to sleep known near the end of this day.')} <a href={raceHref(trip.id, 'routenbuch')}>{t('Route book')}</a></p>
            {/if}
          {/if}
        </li>
      {/each}
    </ol>
    <p class="note" data-rk-note><Info size={14} aria-hidden="true" />{t('The beds are the places of your route book. The app books nothing and shows no prices. A bed you chose stays until you tap it again.')}</p>
  {/if}

  <div class="vd-foot">
    <button type="button" class="btn hi" onclick={() => dialog?.close()} data-rk-done>{t('Done')}</button>
  </div>
</dialog>

<style>
  .map {
    margin: 0 0 12px;
    border-radius: var(--radius-card);
    overflow: hidden;
  }
  .days {
    display: grid;
    gap: 12px;
    margin: 0 0 12px;
    padding: 0;
    list-style: none;
  }
  .days li {
    display: grid;
    gap: 4px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
  }
  .days li:first-child {
    padding-top: 0;
    border-top: 0;
  }
  .dh {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 10px;
    margin: 0;
  }
  .night {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 6px;
    margin: 0;
    color: var(--ink-2);
  }
  .soft {
    color: var(--ink-3);
  }
  .nm {
    margin: 0 0 0 20px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .nm.warn {
    color: var(--bad);
  }
  .sm {
    margin: 0;
    font-size: var(--fs-small);
  }
  .beds {
    display: grid;
    gap: 6px;
    margin: 4px 0 0;
    padding: 0;
    list-style: none;
  }
  .bed {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: var(--tap);
    padding: 6px 10px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .bed[aria-pressed='true'] {
    border-color: var(--brand);
    background: var(--paper-2);
  }
  .bt {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .bt small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .note {
    display: flex;
    gap: 6px;
    margin: 8px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .rk .vd-foot {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
</style>
