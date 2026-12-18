<script>
  /**
   * «Karte der Vorschläge» (Noah 04.12.2026 «5a», 17.12.2026 «3a»): all the routes of the filter on the swisstopo winter map, one pin per route
   * and your home place. The map is always open. A tap on a pin hands the route to the page (onpick), which shows its preview under the map, and
   * the line of the picked route is drawn on the map. Leaflet loads only when this map is on the screen (like lib/mountain/SwissMap.svelte);
   * the tiles are swisstopo's (© swisstopo). Offline the map shows the tiles the browser still has.
   * The pins are small dots on one canvas (a thousand pins stay fast); the colour only tells the group, none says «good» or «safe».
   */
  import { onMount } from 'svelte';
  import { BASES, ATTRIBUTION, tileUrl, CH_BOUNDS } from '../mountain/maplayers.js';
  import { t } from '../i18n.svelte.js';

  /** pins: [{ id, peak, alt, lat, lon, group }]; selected: { id, line, group } or null; home: { lat, lon } or null. */
  let { pins = [], home = null, selected = null, onpick = () => {} } = $props();

  let el;
  let failed = $state(false);
  let map = null;
  let L = null;
  let layer = null;
  let trace = null;

  const COLOUR = { hero: '#a3361a', usual: '#1c6e8c', early: '#1d3b30', high: '#3b4a8a', hut: '#7a5a14', new: '#6d2f7a', more: '#6b6b6b' };
  const month = new Date().getMonth() + 1;
  const base = BASES.find((b) => b.key === (month >= 11 || month <= 4 ? 'winter' : 'summer')) ?? BASES[0];

  function draw() {
    if (!map || !L) return;
    layer?.remove();
    layer = L.layerGroup().addTo(map);
    const pts = [];
    for (const p of pins) {
      const big = p.group === 'hero';
      const m = L.circleMarker([p.lat, p.lon], { radius: big ? 9 : 6, color: '#ffffff', weight: big ? 2 : 1.5, fillColor: COLOUR[p.group] ?? COLOUR.more, fillOpacity: 0.92 });
      m.on('click', () => onpick(p.id));
      m.addTo(layer);
      pts.push([p.lat, p.lon]);
    }
    if (home && Number.isFinite(Number(home.lat)) && Number.isFinite(Number(home.lon))) {
      const h = [Number(home.lat), Number(home.lon)];
      L.circleMarker(h, { radius: 8, color: '#1d3b30', weight: 3, fillColor: '#4a7360', fillOpacity: 0.9, interactive: false }).addTo(layer);
      pts.push(h);
    }
    if (pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.1), { maxZoom: 11, animate: false });
  }

  function drawTrace() {
    if (!map || !L) return;
    trace?.remove();
    trace = null;
    if (!selected?.line?.length) return;
    trace = L.polyline(selected.line, { color: COLOUR[selected.group] ?? COLOUR.more, weight: 5, opacity: 0.95, interactive: false }).addTo(map);
    map.fitBounds(trace.getBounds().pad(1.2), { maxZoom: 12, animate: false });
  }

  onMount(() => {
    let gone = false;
    (async () => {
      try {
        const mod = await import('leaflet');
        await import('leaflet/dist/leaflet.css');
        if (gone) return;
        L = mod.default ?? mod;
        map = L.map(el, { center: [46.8, 8.2], zoom: 8, maxBounds: L.latLngBounds(CH_BOUNDS).pad(0.3), zoomControl: false, attributionControl: true, preferCanvas: true, renderer: L.canvas({ tolerance: 6 }) });
        L.control.zoom({ zoomInTitle: t('Zoom in'), zoomOutTitle: t('Zoom out') }).addTo(map);
        map.attributionControl.setPrefix(false);
        L.tileLayer(tileUrl(base), { maxZoom: 18, minZoom: 7, attribution: ATTRIBUTION, crossOrigin: 'anonymous' }).addTo(map);
        draw();
        drawTrace();
      } catch {
        failed = true;
      }
    })();
    return () => {
      gone = true;
      map?.stop(); // a running zoom or pan must not reach a removed map («_leaflet_pos» of undefined)
      map?.remove();
      map = null;
    };
  });

  $effect(() => {
    pins; // the pins change with the filter and «Another suggestion»
    home;
    draw();
  });
  $effect(() => {
    selected; // a tap on a pin or on a card of the list
    drawTrace();
  });
</script>

<div class="sk-map" bind:this={el} role="region" aria-label={t('Map of the suggestions')} data-sv-map-el></div>
{#if failed}<p class="sk-fail" role="alert">{t('The map could not be loaded. Try again with the internet.')}</p>{/if}
<ul class="sk-leg" aria-label={t('Colours of the pins')}>
  <li><i style="background:{COLOUR.hero}"></i>{t('Suggestion of the day')}</li>
  <li><i style="background:{COLOUR.usual}"></i>{t('Like your usual climb')}</li>
  <li><i style="background:{COLOUR.early}"></i>{t('Back home early')}</li>
  <li><i style="background:{COLOUR.high}"></i>{t('Aim high')}</li>
  <li><i style="background:{COLOUR.hut}"></i>{t('With a hut, overnight')}</li>
  <li><i style="background:{COLOUR.new}"></i>{t('Something new')}</li>
  <li><i style="background:{COLOUR.more}"></i>{t('More routes')}</li>
</ul>

<style>
  .sk-map { height: min(60vh, 560px); min-height: 300px; border-radius: var(--radius, 12px); overflow: hidden; background: var(--paper-2); border: 1px solid var(--line); z-index: 0; }
  .sk-fail { margin: var(--sp-2) 0 0; color: var(--ink-3); font-size: var(--fs-small); }
  .sk-leg { list-style: none; margin: var(--sp-2) 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: var(--fs-small); color: var(--ink-2); }
  .sk-leg li { display: flex; gap: 6px; align-items: center; }
  .sk-leg i { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
</style>
