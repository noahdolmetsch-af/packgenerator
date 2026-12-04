<script>
  /**
   * «Karte der Vorschläge» (Noah 04.12.2026 «5a»): the suggestions on the swisstopo winter map, one pin per route and your home place.
   * A tap on a pin shows the name and the way to the route page and draws the line of the route. Leaflet loads only when this map opens
   * (like lib/mountain/SwissMap.svelte); the tiles are swisstopo's (© swisstopo). Offline the map shows the tiles the browser still has.
   * Pins and lines are the same data as the list: no colour says «good» or «safe», the colour only tells the group.
   */
  import { onMount } from 'svelte';
  import { BASES, ATTRIBUTION, tileUrl, CH_BOUNDS } from '../mountain/maplayers.js';
  import { t } from '../i18n.svelte.js';

  /** pins: [{ id, peak, alt, lat, lon, line, group }]; home: { lat, lon } or null. */
  let { pins = [], home = null } = $props();

  let el;
  let failed = $state(false);
  let map = null;
  let L = null;
  let layer = null;
  let trace = null;

  const COLOUR = { hero: '#a3361a', early: '#1d3b30', high: '#3b4a8a', hut: '#7a5a14', new: '#6d2f7a' };
  const month = new Date().getMonth() + 1;
  const base = BASES.find((b) => b.key === (month >= 11 || month <= 4 ? 'winter' : 'summer')) ?? BASES[0];

  function draw() {
    if (!map || !L) return;
    layer?.remove();
    layer = L.layerGroup().addTo(map);
    const pts = [];
    for (const p of pins) {
      const m = L.circleMarker([p.lat, p.lon], { radius: 9, color: '#ffffff', weight: 2, fillColor: COLOUR[p.group] ?? COLOUR.early, fillOpacity: 0.95 });
      const box = document.createElement('div');
      const b = document.createElement('b');
      b.textContent = `${p.peak} · ${Math.round(p.alt)} m`;
      const a = document.createElement('a');
      a.href = `#/trips/vorschlaege/${p.id}`;
      a.textContent = t('To the route');
      a.setAttribute('data-sv-pin-link', p.id);
      box.append(b, document.createElement('br'), a);
      m.bindPopup(box);
      m.on('click', () => {
        trace?.remove();
        trace = L.polyline(p.line, { color: COLOUR[p.group] ?? COLOUR.early, weight: 4, opacity: 0.9 }).addTo(map);
      });
      m.getElement?.()?.setAttribute?.('data-sv-pin', p.id);
      m.addTo(layer);
      pts.push([p.lat, p.lon]);
    }
    if (home && Number.isFinite(Number(home.lat)) && Number.isFinite(Number(home.lon))) {
      const h = [Number(home.lat), Number(home.lon)];
      L.circleMarker(h, { radius: 8, color: '#1d3b30', weight: 3, fillColor: '#4a7360', fillOpacity: 0.9 }).addTo(layer).bindTooltip(t('Home place'));
      pts.push(h);
    }
    if (pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.15), { maxZoom: 11 });
  }

  onMount(() => {
    let gone = false;
    (async () => {
      try {
        const mod = await import('leaflet');
        await import('leaflet/dist/leaflet.css');
        if (gone) return;
        L = mod.default ?? mod;
        map = L.map(el, { center: [46.8, 8.2], zoom: 8, maxBounds: L.latLngBounds(CH_BOUNDS).pad(0.3), zoomControl: false, attributionControl: true });
        L.control.zoom({ zoomInTitle: t('Zoom in'), zoomOutTitle: t('Zoom out') }).addTo(map);
        map.attributionControl.setPrefix(false);
        L.tileLayer(tileUrl(base), { maxZoom: 18, minZoom: 7, attribution: ATTRIBUTION, crossOrigin: 'anonymous' }).addTo(map);
        draw();
      } catch {
        failed = true;
      }
    })();
    return () => {
      gone = true;
      map?.remove();
      map = null;
    };
  });

  $effect(() => {
    pins; // the pins change with the filter and «Another suggestion»
    home;
    draw();
  });
</script>

<div class="sk-map" bind:this={el} role="region" aria-label={t('Map of the suggestions')} data-sv-map-el></div>
{#if failed}<p class="sk-fail" role="alert">{t('The map could not be loaded. Try again with the internet.')}</p>{/if}
<ul class="sk-leg" aria-label={t('Colours of the pins')}>
  <li><i style="background:{COLOUR.hero}"></i>{t('Suggestion of the day')}</li>
  <li><i style="background:{COLOUR.early}"></i>{t('Back home early')}</li>
  <li><i style="background:{COLOUR.high}"></i>{t('Aim high')}</li>
  <li><i style="background:{COLOUR.hut}"></i>{t('With a hut, overnight')}</li>
  <li><i style="background:{COLOUR.new}"></i>{t('Something new')}</li>
</ul>

<style>
  .sk-map { height: min(56vh, 520px); min-height: 280px; border-radius: var(--radius, 12px); overflow: hidden; background: var(--paper-2); border: 1px solid var(--line); z-index: 0; }
  .sk-fail { margin: var(--sp-2) 0 0; color: var(--ink-3); font-size: var(--fs-small); }
  .sk-leg { list-style: none; margin: var(--sp-2) 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: var(--fs-small); color: var(--ink-2); }
  .sk-leg li { display: flex; gap: 6px; align-items: center; }
  .sk-leg i { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
</style>
