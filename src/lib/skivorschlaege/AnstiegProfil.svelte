<script>
  /**
   * The climb of a ski route as a profile (Noah 17.12.2026 «auch mehr fokus auf anstieg»): the height along the line from the swisstopo height
   * model (api3.geo.admin.ch, free), the stretches over 30° in the accent colour. The numbers next to it: the climb of the model, the average
   * and the steepest stretch of about 100 m. Facts from a model, never a rating (the route in the terrain depends on the conditions).
   * Without a connection nothing is drawn and the page stays as it is.
   */
  import { onMount } from 'svelte';
  import { lv95 } from '../vorschlaege/karte.js';
  import { t } from '../i18n.svelte.js';

  // sac: the climb the guide gives (m); the model's own number shows only when it differs by more than a tenth (Klicktest B8: two nearly equal numbers on one page confuse)
  let { line = [], sac = null } = $props();

  const STEEP = 30; // degrees: the swisstopo layer «Slopes over 30°» starts here
  let pts = $state.raw(null); // [{ d (m), h (m) }]
  let failed = $state(false);

  onMount(() => {
    let live = true;
    (async () => {
      try {
        const step = Math.max(1, Math.ceil(line.length / 70));
        const sample = line.filter((_, i) => i % step === 0 || i === line.length - 1).map((p) => lv95(p[0], p[1]).map((v) => Math.round(v)));
        const geom = encodeURIComponent(JSON.stringify({ type: 'LineString', coordinates: sample }));
        const res = await fetch(`https://api3.geo.admin.ch/rest/services/profile.json?geom=${geom}&sr=2056&nb_points=140`);
        if (!res.ok) throw new Error(String(res.status));
        const rows = await res.json();
        const out = rows.map((x) => ({ d: Number(x.dist), h: Number(x.alts?.COMB ?? x.alts?.DTM25 ?? NaN) })).filter((x) => Number.isFinite(x.d) && Number.isFinite(x.h));
        if (live && out.length > 5) pts = out;
        else if (live) failed = true;
      } catch {
        if (live) failed = true;
      }
    })();
    return () => (live = false);
  });

  let W = $state(340);
  const H = 132;
  const PX = 8;
  const shape = $derived.by(() => {
    if (!pts) return null;
    const hs = pts.map((p) => p.h);
    const lo = Math.min(...hs);
    const hi = Math.max(...hs);
    const dmax = pts.at(-1).d || 1;
    const x = (d) => PX + (d / dmax) * (W - 2 * PX);
    const y = (h) => 14 + (1 - (h - lo) / Math.max(hi - lo, 1)) * (H - 30);
    // slope per stretch of about 100 m (50 m to each side), in degrees
    const gap = dmax / (pts.length - 1);
    const k = Math.max(1, Math.round(50 / gap)); // 50 m to each side: a stretch of about 100 m
    const deg = pts.map((_, i) => {
      const a = pts[Math.max(0, i - k)];
      const b = pts[Math.min(pts.length - 1, i + k)];
      const dd = b.d - a.d;
      return dd > 0 ? (Math.atan((b.h - a.h) / dd) * 180) / Math.PI : 0;
    });
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.d).toFixed(1)} ${y(p.h).toFixed(1)}`).join('');
    const area = `${line}L${x(pts.at(-1).d).toFixed(1)} ${H - 12}L${x(0).toFixed(1)} ${H - 12}Z`;
    const steep = [];
    let from = null;
    deg.forEach((g, i) => {
      if (Math.abs(g) >= STEEP && from == null) from = i;
      if ((Math.abs(g) < STEEP || i === deg.length - 1) && from != null) {
        steep.push([x(pts[from].d), x(pts[i].d)]);
        from = null;
      }
    });
    const top = pts.reduce((m, p, i) => (p.h > pts[m].h ? i : m), 0);
    const maxDeg = Math.max(...deg.map(Math.abs));
    const up = pts.reduce((s, p, i) => (i && p.h > pts[i - 1].h ? s + p.h - pts[i - 1].h : s), 0);
    return { line, area, steep, lo, hi, dmax, x0: x(0), x1: x(dmax), yTop: y(pts[top].h), xTop: x(pts[top].d), yStart: y(pts[0].h), maxDeg, avg: (Math.atan((pts.at(-1).h - pts[0].h) / dmax) * 180) / Math.PI, up };
  });
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '’');
  const km = (m) => (m / 1000).toLocaleString('de-CH', { maximumFractionDigits: 1 });
</script>

{#if shape}
  <div class="ap" data-sv-profile bind:clientWidth={W}>
    <svg viewBox="0 0 {W} {H}" width={W} height={H} role="img" aria-label={t('Height profile of the climb')}>
      <defs><clipPath id="apclip"><path d={shape.area} /></clipPath></defs>
      <path d={shape.area} fill="var(--paper-2)" />
      {#each shape.steep as s (s[0])}<rect x={s[0]} y="0" width={Math.max(2, s[1] - s[0])} height={H} fill="var(--hi)" opacity=".28" clip-path="url(#apclip)" />{/each}
      <path d={shape.line} fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" />
      <circle cx={shape.x0} cy={shape.yStart} r="3.5" fill="#fff" stroke="var(--ink)" stroke-width="2" />
      <text x={shape.x0 + 8} y={shape.yStart - 9} class="tx">{fmt(pts[0].h)} m</text>
      <path d="M{shape.xTop} {shape.yTop - 8}l5 8h-10z" fill="var(--ink)" />
      <text x={shape.xTop - 10} y={shape.yTop + 4} class="tx" text-anchor="end">{fmt(shape.hi)} m</text>
      <text x={shape.x0} y={H - 1} class="tx">0</text>
      <text x={shape.x1} y={H - 1} class="tx" text-anchor="end">{km(shape.dmax)} km</text>
    </svg>
    <ul class="nums">
      {#if !(sac > 0) || Math.abs(shape.up - sac) > Math.max(30, sac * 0.1)}<li data-sv-model-up><b>{fmt(shape.up)} m</b><small>{t('Climb in the height model|vs')}</small></li>{/if}
      <li><b>{Math.round(Math.abs(shape.avg))}°</b><small>{t('Average slope|vs')}</small></li>
      <li><b>{Math.round(shape.maxDeg)}°</b><small>{t('Steepest stretch of about 100 m|vs')}</small></li>
    </ul>
    <p class="fine">{#if shape.steep.length}<i></i>{t('Stretches over 30° are shaded. A model of swisstopo, not a measurement: the slope on the spot can differ.')}{:else}{t('A model of swisstopo, not a measurement: the slope on the spot can differ.')}{/if}</p>
  </div>
{:else if failed}
  <p class="fine" data-sv-profile-fail>{t('The height profile could not be loaded. Try again with the internet.')}</p>
{/if}

<style>
  .ap { display: grid; gap: var(--sp-2); }
  svg { display: block; background: var(--card); border-radius: var(--r-3, 10px); max-width: 100%; }
  .tx { font-size: var(--fs-tiny); fill: var(--ink-2); }
  .nums { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--sp-2); }
  .nums li { display: grid; }
  .nums b { font-size: var(--fs-sub); }
  .nums small { color: var(--ink-3); }
  .fine { margin: 0; display: flex; gap: 6px; align-items: center; color: var(--ink-3); font-size: var(--fs-small); }
  .fine i { flex: none; width: 12px; height: 12px; border-radius: var(--r-1); background: var(--hi); opacity: 0.35; }
</style>
