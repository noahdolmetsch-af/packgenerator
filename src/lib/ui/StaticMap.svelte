<script>
  /**
   * v0.102.0 Design-Refresh P4 «Touren» (T3, baustein «Karte mit Strecke», approved 12.10.2026): a still
   * map of a route. The OpenStreetMap tiles under it load only online (they tell OpenStreetMap the map
   * section, never a name); offline, or when a tile does not come, the line stands on a calm ground.
   * The tiles follow the app's map ground (Kartenlayer 20.10.2026).
   * line: [[lat, lon], …]; marks: [{ lat, lon, label, kind: 'start' | 'camp' | 'end' | 'climb' }]; label: the map's name.
   * A 'climb' mark is a numbered dot (label = the number); with onmark(mark) it is a button (Noah 29.11.2026:
   * «Anstiege nummeriert auf der Karte, ein Tipp öffnet den Anstieg»).
   * cursor { lat, lon }: the spot under the finger or the mouse in the profile next to the map, a dot on the
   * line; part [[lat, lon], …]: the stretch a zoomed profile shows, drawn stronger (Noah 20.12.2026 «Höhenprofil
   * und Karte gemeinsam bewegen», map/profilkarte.js). A 'stop' mark ({ key, group: water | shop | repair | food |
   * cafe | store | fuel, planned, hot, shut }) is a small dot of a fountain, a shop or a planned stop; hot = the one under the cursor.
   */
  import { mapView, linePath } from '../staticmap.js';
  import { rasterGround } from '../map/sources.js';
  import { mapGround } from '../map/groundpref.svelte.js';
  import { t } from '../i18n.svelte.js';

  // fit: the picture keeps the shape w : h (else the usual 600 : 280, whatever h says)
  let { line = [], marks = [], label = '', w = 600, h = 280, fit = false, onmark = null, cursor = null, part = null } = $props();

  let online = $state(typeof navigator === 'undefined' ? true : navigator.onLine);
  $effect(() => {
    const up = () => (online = navigator.onLine);
    window.addEventListener('online', up);
    window.addEventListener('offline', up);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', up);
    };
  });
  const pts = $derived([...(line ?? []).map(([lat, lon]) => ({ lat, lon })), ...marks]);
  const mid = $derived(pts.length ? { lat: (Math.min(...pts.map((p) => p.lat)) + Math.max(...pts.map((p) => p.lat))) / 2, lon: (Math.min(...pts.map((p) => p.lon)) + Math.max(...pts.map((p) => p.lon))) / 2 } : null);
  const g = $derived(rasterGround(mapGround.key, mid?.lat, mid?.lon));
  const view = $derived(mapView(pts, w, h, { url: g.url, maxZoom: Math.min(15, g.maxZoom ?? 15) }));
  const d = $derived(view ? linePath(line, view.px) : '');
  const at = $derived(view ? marks.map((m) => ({ ...m, ...view.px(m) })) : []);
  const partD = $derived(view && part?.length > 1 ? linePath(part, view.px) : '');
  const cur = $derived(view && cursor ? view.px(cursor) : null);
  let failed = $state(0);
  const tiles = $derived(online && view && failed < 3 ? view.tiles : []);
</script>

{#if view}
  <div class="smap">
    <svg viewBox="0 0 {w} {h}" style:aspect-ratio={fit ? `${w} / ${h}` : null} preserveAspectRatio="xMidYMid slice" role={onmark ? 'group' : 'img'} aria-label={label || t('Map of the route')}>
      <rect class="ground" width={w} height={h} />
      {#each tiles as tl (tl.url)}<image class="tile" href={tl.url} crossorigin="anonymous" x={tl.left} y={tl.top} width="256" height="256" onerror={() => failed++} />{/each}
      <path class="casing" d={d} />
      <path class="rt" class:dim={!!partD} d={d} />
      {#if partD}<path class="part" d={partD} data-map-part />{/if}
      {#each at.filter((m) => m.kind === 'stop') as m (m.key)}
        <circle class="stop {m.group}" class:plan={m.planned} class:hot={m.hot} class:shut={m.shut} cx={m.x} cy={m.y} r={m.hot ? 9 : m.planned ? 6 : 4} data-map-stop={m.key} data-hot={m.hot ? '' : undefined} data-shut={m.shut ? '' : undefined} />
      {/each}
      {#each at.filter((m) => m.kind !== 'climb' && m.kind !== 'stop') as m, n (n)}
        <g class="mk {m.kind}">
          <circle cx={m.x} cy={m.y} r={m.kind === 'end' ? 7 : 6} />
          {#if m.label}<text x={m.x + (m.x > w - 120 ? -10 : 10)} y={m.y - 10} text-anchor={m.x > w - 120 ? 'end' : 'start'}>{m.label}</text>{/if}
        </g>
      {/each}
      {#each at.filter((m) => m.kind === 'climb') as m (m.key ?? m.label)}
        {#if onmark}
          <g class="mk climb tap" role="button" tabindex="0" aria-label={t('Climb {n}', { n: m.label })} onclick={() => onmark(m)} onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onmark(m))} data-map-climb={m.label}>
            <circle class="hit" cx={m.x} cy={m.y} r="22" />
            <circle class="dot" cx={m.x} cy={m.y} r="12" />
            <text class="nr" x={m.x} y={m.y} text-anchor="middle" dominant-baseline="central">{m.label}</text>
          </g>
        {:else}
          <g class="mk climb" aria-hidden="true">
            <circle class="dot" cx={m.x} cy={m.y} r="12" />
            <text class="nr" x={m.x} y={m.y} text-anchor="middle" dominant-baseline="central">{m.label}</text>
          </g>
        {/if}
      {/each}
      {#if cur}<circle class="cur" cx={cur.x} cy={cur.y} r="8" data-map-cursor />{/if}
    </svg>
    {#if tiles.length}<span class="osm">{g.attribution}</span>{/if}
  </div>
{/if}

<style>
  .smap {
    position: relative;
    overflow: hidden;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
  }
  svg {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 600 / 280;
  }
  .ground {
    fill: var(--paper-2);
  }
  .tile {
    filter: grayscale(0.7) opacity(0.55);
  }
  .casing {
    fill: none;
    stroke: var(--paper);
    stroke-width: 7;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .rt {
    fill: none;
    stroke: var(--hi);
    stroke-width: 4;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .rt.dim {
    opacity: 0.45;
  }
  .part {
    fill: none;
    stroke: var(--hi);
    stroke-width: 6;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .stop {
    fill: var(--ink-2);
    stroke: var(--paper);
    stroke-width: 1.5;
    pointer-events: none;
  }
  .stop.water {
    fill: var(--info-soft);
    stroke: var(--ink-2);
  }
  .stop.shop,
  .stop.repair {
    fill: var(--ok);
  }
  .stop.food,
  .stop.cafe,
  .stop.store {
    fill: var(--warn);
  }
  .stop.fuel {
    fill: var(--ink);
  }
  .stop.plan {
    stroke-width: 2.5;
  }
  /* closed when you get there (Noah «5d» 29.12.2026): an empty dot with a red ring */
  .stop.shut {
    fill: var(--paper);
    stroke: var(--bad);
    stroke-width: 2.5;
  }
  .stop.hot {
    stroke: var(--ink);
    stroke-width: 3;
  }
  .cur {
    fill: var(--hi);
    stroke: var(--paper);
    stroke-width: 3;
    pointer-events: none;
  }
  .mk circle {
    fill: var(--paper);
    stroke: var(--hi);
    stroke-width: 3;
  }
  .mk.end circle {
    fill: var(--hi);
  }
  .mk.climb .dot {
    fill: var(--hi);
    stroke: var(--paper);
    stroke-width: 2.5;
  }
  .mk.climb .hit {
    fill: transparent;
    stroke: none;
  }
  .mk.climb .nr {
    fill: var(--hi-ink);
    stroke: none;
    font: 700 var(--fs-sub) var(--font-body);
    pointer-events: none;
  }
  .mk.tap {
    cursor: pointer;
  }
  .mk.tap:focus-visible .dot {
    stroke: var(--ink);
  }
  .mk.camp circle {
    fill: var(--warn-soft);
    stroke: var(--warn);
  }
  .mk text {
    fill: var(--ink);
    paint-order: stroke;
    stroke: var(--paper);
    stroke-width: 4;
    font: 600 var(--fs-sub) var(--font-body);
  }
  .osm {
    position: absolute;
    right: 8px;
    bottom: 6px;
    padding: 0 4px;
    border-radius: 4px;
    background: var(--paper);
    color: var(--ink-2);
    font: 400 var(--fs-tiny) / 1.5 var(--font-body);
  }
</style>
