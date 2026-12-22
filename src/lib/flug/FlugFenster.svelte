<script>
  /**
   * The flight over a tour (Noah 21.12.2026 «Flyover für geplante Skitouren, damit ich eine Vorstellung von der Route habe», «auch für alle anderen
   * Touren (gemacht und geplant)», «1b 2a 3c 4a», `docs/decisions/flug.md`): a window with the 3D map, the camera flies along the line of the tour.
   * Ski tour: up along the line, then back down; any other tour: once from the start to the end. The line is coloured by steepness (a number from the
   * model, with its legend, never a rating). The terrain is the free elevation tiles, the picture the map or the aerial photo of swisstopo (outside
   * Switzerland the free vector map). Needs the internet (4a). maplibre loads only here, on the first flight.
   * Props: line ([[lat, lon], …]), name, ski (bool), onclose().
   */
  import { X, Play, Pause, RotateCcw } from '@lucide/svelte';
  import { t, num } from '../i18n.svelte.js';
  import { backClose } from '../ui/backclose.js';
  import Seg from '../ui/Seg.svelte';
  import { hasWebGL, styleOf, tokenColours } from '../map/maplib.js';
  import { groundOf, inSwitzerland, pickGround } from '../map/sources.js';
  import { loadDem, DEM_URL } from './dem.js';
  import '../bikes/velo-dlg.css';
  import { loadTerrain } from '../skivorschlaege/terrain.js';
  import { evenPoints, profileOf, withSlopes, flightPath, cameraAt, lensOf, pieces, classesOf, climbOf, durationS, pointAtS, CLASS_COLOURS, TEMPOS } from './plan.js';

  let { line = [], name = '', ski = false, onclose = null } = $props();

  let dialog = $state();
  let el = $state(); // the map's box
  let status = $state('loading'); // loading | ready | nodata | nogl
  let playing = $state(false);
  let tempo = $state(1);
  let s = $state(0); // metres flown
  let view = $state('map'); // map | photo
  let run = 0; // counts the tries, so an old one never touches a new window

  let path = $state.raw({ pts: [], total: 0, turn: 0 });
  let prof = $state.raw([]);
  let ml = null;
  let map = null;
  let raf = 0;
  let lens = lensOf(0);

  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const classList = $derived(classesOf(ski));
  const fmt = (n) => num(Math.round(n));
  const sw = $derived.by(() => {
    const m = line[Math.floor(line.length / 2)];
    return m ? inSwitzerland(m[0], m[1]) : false;
  });
  const total = $derived(path.total);
  const lineM = $derived(path.turn);
  const phase = $derived(!ski || !path.pts.length ? '' : s > path.turn ? 'down' : 'up');
  const here = $derived(path.pts.length ? pointAtS(path, Math.min(s, path.total)) : null);
  const walked = $derived(!path.pts.length ? 0 : phase === 'down' ? path.total - s : Math.min(s, path.turn));
  const nums = $derived(climbOf(prof));
  const seconds = $derived(durationS(path.total));
  const label = (k) =>
    ({
      c0: t('under 30°'),
      c30: t('30–35°'),
      c35: t('35–40°'),
      c40: t('40–45°'),
      c45: t('over 45°'),
      g0: t('under 5 %'),
      g5: t('5–10 %'),
      g10: t('10–15 %'),
      g15: t('over 15 %'),
    })[k];
  const colours = $derived(typeof document === 'undefined' ? {} : tokenColours(getComputedStyle(document.documentElement)));
  const colourOf = (key) => CLASS_COLOURS[key] ?? CLASS_COLOURS.c0;

  function ground() {
    if (!sw) return groundOf('vector');
    if (view === 'photo') return groundOf('swissimage');
    return ski ? groundOf('swisstopoWinter') : pickGround('auto', line[0]?.[0], line[0]?.[1]);
  }

  function routeGeo() {
    return { type: 'FeatureCollection', features: pieces(prof).map((p) => ({ type: 'Feature', properties: { cls: p.cls }, geometry: { type: 'LineString', coordinates: p.coords } })) };
  }
  const posGeo = (p) => ({ type: 'FeatureCollection', features: p ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } }] : [] });

  function addOwn() {
    if (!map) return;
    if (!map.getSource('dem')) {
      map.addSource('dem', { type: 'raster-dem', tiles: [DEM_URL], tileSize: 256, maxzoom: 15, encoding: 'terrarium', attribution: 'Terrain Tiles (AWS, Mapzen, NASA SRTM)' });
    }
    map.setTerrain({ source: 'dem', exaggeration: 1 });
    const match = ['match', ['get', 'cls'], ...classList.flatMap((c) => [c.key, colourOf(c.key)]), colourOf(classList[0].key)];
    if (!map.getSource('route')) map.addSource('route', { type: 'geojson', data: routeGeo() });
    if (!map.getLayer('route-casing')) {
      map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colours['--paper'] ?? '#fff', 'line-width': 9, 'line-opacity': 0.92 } });
    }
    if (!map.getLayer('route')) {
      map.addLayer({ id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': match, 'line-width': 5.5 } });
    }
    if (!map.getSource('pos')) map.addSource('pos', { type: 'geojson', data: posGeo(null) });
    if (!map.getLayer('pos')) {
      map.addLayer({ id: 'pos', type: 'circle', source: 'pos', paint: { 'circle-radius': 7, 'circle-color': colours['--brand'] ?? '#12372f', 'circle-stroke-color': colours['--paper'] ?? '#fff', 'circle-stroke-width': 3 } });
    }
    place(s);
  }

  /** Puts the camera where the flight is at distance d. */
  function place(d) {
    if (!map || !ml || !path.pts.length) return;
    const c = cameraAt(path, d, lens);
    if (!c) return;
    map.jumpTo(map.calculateCameraOptionsFromTo(new ml.LngLat(c.pos.lon, c.pos.lat), c.pos.alt, new ml.LngLat(c.look.lon, c.look.lat), c.look.alt));
    map.getSource('pos')?.setData(posGeo(c.here));
  }

  let last = 0;
  function tick(now) {
    raf = 0;
    if (!playing) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    s = Math.min(path.total, s + (path.total / seconds) * tempo * dt);
    place(s);
    if (s >= path.total) playing = false;
    else raf = requestAnimationFrame(tick);
  }
  function play() {
    if (status !== 'ready') return;
    if (s >= path.total) s = 0;
    playing = true;
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function pause() {
    playing = false;
  }
  function seek(v) {
    s = (Number(v) / 1000) * path.total;
    place(s);
  }

  function boot() {
    const mine = ++run;
    status = 'loading';
    playing = false;
    s = 0;
    (async () => {
      if (!hasWebGL()) {
        status = 'nogl';
        return;
      }
      const pts = evenPoints(line);
      if (pts.length < 2) {
        status = 'nodata';
        return;
      }
      const dem = await loadDem(pts, { maxZ: ski ? 14 : 13 });
      if (mine !== run || !el) return;
      if (dem.loaded === 0 || dem.loaded < dem.wanted / 2) {
        status = 'nodata';
        return;
      }
      prof = profileOf(pts, dem.heightAt, ski);
      // a ski tour in Switzerland takes the slope of the swisstopo model, the very numbers of «Steepness of the route»; without it the tiles' own slope stays
      if (ski && sw) {
        const terr = await Promise.race([loadTerrain(line), new Promise((r) => setTimeout(() => r(null), 8000))]);
        if (mine !== run || !el) return;
        prof = withSlopes(prof, terr);
      }
      path = flightPath(prof, ski);
      lens = lensOf(path.total);
      try {
        const [lib, worker] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'), import('maplibre-gl/dist/maplibre-gl.css')]);
        if (mine !== run || !el) return;
        ml = lib;
        ml.setWorkerUrl(worker.default);
        const g = ground();
        map = new ml.Map({
          container: el,
          style: styleOf(g),
          center: [pts[0].lon, pts[0].lat],
          zoom: 12,
          pitch: 60,
          maxPitch: 85,
          interactive: false,
          fadeDuration: 0,
          attributionControl: { compact: true },
        });
        map.on('style.load', addOwn);
        map.on('error', (e) => console.warn('flug', e?.error?.message ?? e));
        map.once('load', () => {
          if (mine !== run) return;
          status = 'ready';
          // the sources stay one tap away behind the «i», but do not cover the picture on a phone
          el?.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
          place(0);
          if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) play();
        });
      } catch {
        status = 'nodata';
      }
    })();
  }
  function stop() {
    run++;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    playing = false;
    try {
      map?.remove();
    } catch {
      // the map is gone already
    }
    map = null;
  }

  $effect(() => {
    if (!dialog || !el) return;
    boot();
    return stop;
  });

  let shown = 'map';
  function swap(v) {
    view = v;
    if (!map || shown === v) return;
    shown = v;
    map.setStyle(styleOf(ground()));
  }
  function again() {
    stop();
    boot();
  }
</script>

<dialog class="sheet vdlg flug" bind:this={dialog} use:backClose onclose={() => onclose?.()} aria-labelledby="fl-h" data-flug>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="fl-h">{t('Flight over {name}', { name: name || t('your tour') })}</h2>
      <p class="vd-sub">{ski ? t('Up along the line, then back down.') : t('From the start to the end of the line.')}</p>
    </div>
    <button type="button" class="btn icon" aria-label={t('Close')} onclick={() => dialog?.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  <div class="mapbox">
    <div class="map" bind:this={el} data-flug-map role="img" aria-label={t('3D map of the route, the camera flies along the line')}></div>
    {#if status === 'loading'}
      <p class="over soft" role="status" data-flug-loading>{t('Loading the terrain …')}</p>
    {:else if status === 'nodata'}
      <div class="over" role="alert" data-flug-nodata>
        <p>{t('The terrain could not be loaded. Try again with the internet.')}</p>
        <button type="button" class="btn" onclick={again}>{t('Try again')}</button>
      </div>
    {:else if status === 'nogl'}
      <p class="over" role="alert" data-flug-nogl>{t('This device cannot draw a 3D map.')}</p>
    {/if}
  </div>

  {#if status === 'ready'}
    <div class="ctl" data-flug-ctl>
      <label class="pos">
        <span class="sr">{t('Position in the flight')}</span>
        <input type="range" min="0" max="1000" step="1" value={total ? Math.round((s / total) * 1000) : 0} oninput={(e) => seek(e.currentTarget.value)} data-flug-slider />
      </label>
      <p class="read num" data-flug-read>
        {#if phase}<strong>{phase === 'down' ? t('Descent|flight') : t('Climb|flight')}</strong>{' · '}{/if}{t('km {a} of {b}', { a: num(Math.round(walked / 100) / 10), b: num(Math.round(lineM / 100) / 10) })}{here && Number.isFinite(here.h) ? ` · ${t('{m} m high', { m: fmt(here.h) })}` : ''}
      </p>
      <div class="row">
        <button type="button" class="btn hi" onclick={playing ? pause : play} data-flug-play>
          {#if playing}<Pause size={16} aria-hidden="true" />{t('Pause|fl')}{:else if s >= total && total}<RotateCcw size={16} aria-hidden="true" />{t('Fly again')}{:else}<Play size={16} aria-hidden="true" />{t('Play|fl')}{/if}
        </button>
        <Seg small full={false} label={t('Speed')} value={tempo} options={TEMPOS.map((n) => ({ key: n, name: `${n}×` }))} onchange={(k) => (tempo = Number(k))} />
        {#if sw}<Seg small full={false} label={t('Picture')} value={view} options={[{ key: 'map', name: t('Map|flight') }, { key: 'photo', name: t('Aerial photo') }]} onchange={swap} />{/if}
      </div>
      <ul class="leg" data-flug-legend aria-label={ski ? t('Slope under the line') : t('Grade of the way')}>
        <li class="lt">{ski ? t('Slope under the line') : t('Grade of the way')}</li>
        {#each classList as c (c.key)}<li><i style:background={colourOf(c.key)} aria-hidden="true"></i>{label(c.key)}</li>{/each}
      </ul>
      <p class="foot soft" data-flug-note>
        {t('{km} km · {up} m up · {down} m down, from the height model.', { km: num(Math.round(lineM / 100) / 10), up: fmt(nums.up), down: fmt(nums.down) })}
        {ski ? t('The colours are numbers of a model, not a rating. Avalanche danger, terrain and weather you judge on the spot.') : t('The colours are numbers of a model, not a rating.')}
      </p>
    </div>
  {/if}

  <div class="vd-foot">
    <button type="button" class="btn hi" onclick={() => dialog?.close()} data-flug-close>{t('Done')}</button>
  </div>
</dialog>

<style>
  dialog.sheet.vdlg.flug {
    width: min(960px, calc(100vw - 24px));
  }
  .mapbox {
    position: relative;
    border-radius: var(--radius-card);
    overflow: hidden;
    background: var(--paper-2);
  }
  .map {
    height: clamp(220px, calc(100dvh - 440px), 560px);
    width: 100%;
  }
  @media (max-width: 719px) {
    .map {
      height: clamp(200px, calc(100dvh - 520px), 420px);
    }
  }
  .over {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    gap: 8px;
    padding: 16px;
    text-align: center;
    background: color-mix(in srgb, var(--paper) 78%, transparent);
    margin: 0;
  }
  .ctl {
    display: grid;
    gap: 8px;
    margin-top: 10px;
  }
  .pos input {
    width: 100%;
    accent-color: var(--accent);
  }
  .read {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .leg {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .leg li {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .leg .lt {
    color: var(--ink-3);
  }
  .leg i {
    width: 14px;
    height: 6px;
    border-radius: var(--r-pill);
  }
  .foot {
    margin: 0;
    font-size: var(--fs-small);
  }
  .flug .vd-foot {
    display: flex;
    justify-content: flex-end;
  }
</style>
