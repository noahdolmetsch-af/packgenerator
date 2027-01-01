<script>
  import KlappZeile from '../ui/KlappZeile.svelte';
  /**
   * Paket U2 «Karte» › Höhenprofil, fein und zoombar (Noah 19.10.2026 «detailierteres profil … es muss
   * zoombar sein … analog zu komoot routenplaner»).
   * The profile under the map, drawn from the fine profile (route.profileFine, map/fineprofile.js; the
   * coarse [[km, m]] profile when there is none), the area coloured by steepness like komoot.
   * - Zoom: the wheel, two fingers, «+» and «−»; drag to move a zoomed profile; «Select stretch» (or Shift +
   *   drag) zooms to the stretch you drag over; «Whole route» goes back.
   * - The km and height ticks follow the zoom; the line above names the stretch, its lowest and highest
   *   point and the metres up and down.
   * - Tap (or hover with a mouse, or the arrow keys): the cursor moves, the map shows the place and the
   *   line below says km, height, the gradient of the 100 m there, the next summit or valley and when you
   *   are there (etaOf of the plan).
   * Props: profile [[km, m]], fine (route.profileFine), sectors [{ name, fromKm, toKm }],
   * nights / snow [{ fromKm, toKm }], marks [{ km }], cursorKm (bindable), etaOf(km) → ms, onmove(km),
   * view (bindable { from, to } or null = whole), onview(view, how) after a zoom, move or selection of yours,
   * follow (bindable) with canFollow: the «Follow map» switch, meKm: your place (live page),
   * withMap: false where no map is next to it (the route of a planned tour, «Tour planen mit GPX»),
   * upWhole: the ascent of the whole route when it is known better than the profile (Strava's Hm of a ride).
   * stops [{ id, km, kind, label, planned }] (map/profilkarte.js stopsOf): planned stops stand as a small sign on the
   * line, the fountains and bike shops as dots at the bottom; near the cursor the line below names the stop and
   * onstop(stop | null) tells the map, which lights it up (Noah 20.12.2026 «Höhenprofil und Karte gemeinsam bewegen»).
   * pace { kmh, climbMh } (pack/tourpace.js) and dry { fromKm, toKm, km } (map/profilkarte.js dryStretch), Noah 29.12.2026
   * «1a 2a 5a» (best practice like Strava and komoot): the line below names the next fountain from the cursor with km, metres
   * up and the riding time; the longest stretch without a known fountain is a band at the bottom; a zoomed stretch also says
   * its mean gradient and its riding time.
   * gaps [{ fromKm, toKm, state }] (orte/versorgung-luecke.js, Noah «4d» 29.12.2026): every stretch without water, an open shop or a
   * petrol station as a band at the bottom, in red where your bottles do not last through it; without gaps the band of dry stays.
   * Touch: one finger scrolls the page up and down (touch-action pan-y) and moves sideways; two fingers zoom.
   */
  import { Plus, Minus, Maximize2, ScanLine, Link2, Droplet, Wrench, Utensils, Coffee, ShoppingBasket, Fuel } from '@lucide/svelte';
  import { nearStop, kmPointsOf, spotAt, stretchOf, nextWater, rideMinutes, groundIn, groundRuns } from './profilkarte.js';
  import { groundParts } from '../vorschlaege/osmtour.js';
  import { dauer } from '../dauer.js';
  import MiniKarte from './MiniKarte.svelte';
  import { fineOf, slice, segments, heightAt, gradeAt, rangeOf, gainOf, nextTurn, niceTicks, minSpan, clampView, zoomView, panView, STEEPNESS } from './fineprofile.js';
  import { zoomFactor } from './zoomfactor.js';
  import { hhmm } from '../race/race.js';
  import { t, locale } from '../i18n.svelte.js';
  import { onMount, untrack } from 'svelte';
  import { createRide } from '../touren/abfahren.svelte.js';

  let {
    profile = [],
    fine = null,
    sectors = [],
    nights = [],
    snow = [],
    marks = [],
    cursorKm = $bindable(null),
    etaOf = null,
    onmove = null,
    view = $bindable(null),
    onview = null,
    follow = $bindable(true),
    canFollow = false,
    meKm = null,
    withMap = true,
    upWhole = null,
    fog = null, // «Nebel auf der Tour-Route» (Noah 05.11.2026): { top (m), hour } draws the fog band up to the fog line
    ride: rideOnOpen = false,
    stops = [],
    onstop = null,
    // the small map in the corner (Noah 21.12.2026): { line, km, el } (el: the big map next to the profile); shown while
    // the profile has a dot and the big map is not in view
    peek = null,
    pace = null,
    dry = null,
    gaps = null,
    // «Untergrund» (Noah 29.12.2026 «3a»): the ground letters of the route (route/pois.js), a strip under the profile and a line with the shares
    ground = null,
  } = $props();

  // «1 h 05» never breaks between its parts
  const keep = (text) => String(text).replace(/ /g, '\u00a0');
  // the next fountain: metres up only when it climbs there (≥ 10 m), the time only with a pace (Noah 29.12.2026 «1a»)
  const waterText = (w) => {
    const vars = { d: fmtKm(w.d), up: num(w.up), t: w.min ? keep(dauer(w.min)) : '' };
    if (w.up >= 10) return w.min ? t('next fountain in {d} km · +{up} m · about {t}', vars) : t('next fountain in {d} km · +{up} m', vars);
    return w.min ? t('next fountain in {d} km · about {t}', vars) : t('next fountain in {d} km', vars);
  };
  const dryId = `ps-dry-${Math.random().toString(36).slice(2, 8)}`;
  const dryBadId = `ps-drybad-${Math.random().toString(36).slice(2, 8)}`;
  const peekPts = $derived(peek?.line?.length > 1 ? kmPointsOf(peek.line, peek.km ?? null) : []);
  let mapSeen = $state(false);
  $effect(() => {
    const el = peek?.el;
    if (!el || typeof IntersectionObserver === 'undefined') return void (mapSeen = false);
    // «in view»: at least half of the big map on the screen
    const io = new IntersectionObserver(([e]) => (mapSeen = e.intersectionRatio >= 0.5), { threshold: [0, 0.5, 1] });
    io.observe(el);
    return () => io.disconnect();
  });
  const peekSpot = $derived(peekPts.length && cursorKm != null && !mapSeen ? spotAt(peekPts, cursorKm) : null);

  // «Höhenprofil wird abgefahren» (Paket E, Idee 13): with `ride`, a dot rides the whole profile once when it appears
  const ride = createRide(rideOnOpen);
  let root = $state();
  onMount(() => ride.whenSeen(root));
  const W = 1000;
  const H = 200;
  const TOP = 6;
  const f = $derived(fineOf(fine, profile));
  const total = $derived(f?.km || 1);
  const least = $derived(f ? minSpan(f) : 0.3);
  const v = $derived(clampView(view, total, least));
  const vf = $derived(v?.from ?? 0);
  const vt = $derived(v?.to ?? total);
  const span = $derived(vt - vf || 1);

  /* ---------- what is drawn ---------- */
  const pts = $derived(f ? slice(f, vf, vt, 600) : []);
  const rg = $derived(f ? rangeOf(f, vf, vt) : null);
  const ud0 = $derived(f ? gainOf(f, vf, vt) : { up: 0, down: 0 });
  // upWhole: the known ascent of the whole route (Strava's, check #7), shown while the whole route is in view
  const ud = $derived(!v && upWhole != null ? { ...ud0, up: upWhole } : ud0);
  const yr = $derived.by(() => {
    if (!rg) return { lo: 0, hi: 100 };
    const pad = Math.max(8, (rg.hi - rg.lo) * 0.08);
    const lo = rg.lo - pad;
    return { lo, hi: Math.max(rg.hi + pad, lo + 60) };
  });
  const x = (km) => Math.max(-10, Math.min(W + 10, ((km - vf) / span) * W));
  const y = (m) => TOP + (1 - (m - yr.lo) / (yr.hi - yr.lo || 1)) * (H - TOP);
  const P = (km, m) => `${x(km).toFixed(1)},${y(m).toFixed(1)}`;
  // the fog band: from the fog line down to the bottom, only when the line lies inside the picture
  const fogY = $derived(fog && Number.isFinite(fog.top) && fog.top > yr.lo ? (fog.top >= yr.hi ? TOP : y(fog.top)) : null);
  const ridge = $derived(pts.length > 1 ? `M${pts.map((p) => P(p.km, p.m)).join(' L')}` : '');
  // one path per steepness class: every piece is a polygon from the ridge down to the bottom
  const fills = $derived.by(() => {
    if (!f || pts.length < 2) return [];
    const by = {};
    let j = 0;
    for (const s of segments(f, vf, vt)) {
      const ring = [P(s.fromKm, heightAt(f, s.fromKm))];
      while (j < pts.length && pts[j].km <= s.fromKm) j++;
      let q = j;
      while (q < pts.length && pts[q].km < s.toKm) ring.push(P(pts[q].km, pts[q].m)), q++;
      ring.push(P(s.toKm, heightAt(f, s.toKm)));
      (by[s.key] ??= []).push(`M${x(s.fromKm).toFixed(1)},${H} L${ring.join(' L')} L${x(s.toKm).toFixed(1)},${H} Z`);
    }
    return STEEPNESS.filter((c) => by[c.key]).map((c) => ({ key: c.key, d: by[c.key].join(' ') }));
  });
  const kmTicks = $derived(niceTicks(vf, vt, 4));
  const mTicks = $derived(niceTicks(yr.lo, yr.hi, 3).ticks.filter((m) => y(m) > 12 && y(m) < H - 8));

  /* ---------- the cursor ---------- */
  const at = $derived(f && cursorKm != null ? { km: Math.max(0, Math.min(total, cursorKm)), m: Math.round(heightAt(f, cursorKm)), grade: gradeAt(f, cursorKm, 0.1) } : null);
  const turn = $derived(at ? nextTurn(f, at.km) : null);
  const eta = $derived(at && etaOf ? etaOf(at.km) : null);
  const curIn = $derived(at && at.km >= vf && at.km <= vt);
  const meIn = $derived(f && meKm != null && meKm >= vf && meKm <= vt);
  const when = (ms) => (Number.isFinite(ms) ? `${new Date(ms).toLocaleDateString(locale(), { weekday: 'short' })} ${hhmm(ms)}` : '');
  const fmtKm = (k) => (k >= 100 ? Math.round(k) : Math.round(k * 10) / 10);
  const fmtTick = (k) => (kmTicks.step >= 1 ? Math.round(k) : Math.round(k * 100) / 100);
  const num = (n) => Math.round(n).toLocaleString(locale());
  const pctX = (km) => `${(((km - vf) / span) * 100).toFixed(2)}%`;
  const pctY = (m) => `${((y(m) / H) * 100).toFixed(2)}%`;

  /* ---------- the stops (Schritt 2 «Höhenprofil und Karte gemeinsam bewegen») ---------- */
  const STOP_ICON = { water: Droplet, shop: Wrench, repair: Wrench, food: Utensils, cafe: Coffee, store: ShoppingBasket, fuel: Fuel };
  const stopsIn = $derived((stops ?? []).filter((s) => s.km >= vf && s.km <= vt));
  // Noah 29.12.2026 «1a»: the next fountain from the cursor, with the metres up and the riding time to it
  const water = $derived.by(() => {
    const nw = at ? nextWater(stops, at.km) : null;
    if (!nw) return null;
    const up = gainOf(f, at.km, nw.stop.km).up;
    return { d: nw.distKm, up, min: pace ? rideMinutes(nw.distKm, up, pace) : null };
  });
  // Noah 29.12.2026 «5a»: a zoomed stretch also says its mean gradient and its riding time
  const meanGrade = $derived(v && f ? Math.round(((heightAt(f, vt) - heightAt(f, vf)) / (span * 1000)) * 1000) / 10 : null);
  const spanMin = $derived(v && pace ? rideMinutes(span, ud.up, pace) : null);
  const gRuns = $derived(ground ? groundRuns(ground, total, vf, vt) : []);
  const gParts = $derived(ground ? groundParts(groundIn(ground, total, vf, vt)) : null);
  // the bands at the bottom: every stretch without a place to fill up (gaps), else (no list given) the one stretch without a known fountain (dry)
  const bands = $derived(gaps ? gaps : dry ? [{ ...dry, state: 'water' }] : []);
  const bandsIn = $derived(bands.filter((b) => b.toKm > vf && b.fromKm < vt));
  const bandShort = $derived(bands.some((b) => b.state === 'short'));
  const near = $derived(at && stops?.length ? nearStop(stops, at.km, Math.max(0.15, span * 0.012)) : null);
  $effect(() => {
    const s = near;
    untrack(() => onstop?.(s));
  });

  /* ---------- changing the view ---------- */
  let timer = null;
  function setView(next, how) {
    view = clampView(next, total, least);
    clearTimeout(timer);
    // the map follows after a short pause (wheel and pinch send many steps)
    timer = setTimeout(() => onview?.(view, how), how === 'wheel' || how === 'pinch' || how === 'pan' ? 250 : 0);
  }
  const zoomBy = (factor, atKm = null) => setView(zoomView(v, total, factor, atKm ?? (curIn ? at.km : null), least), 'zoom');
  const whole = () => setView(null, 'whole');
  let selecting = $state(false);
  let sel = $state(null); // { a, b } while you drag over a stretch

  function go(km) {
    cursorKm = Math.round(Math.max(0, Math.min(total, km)) * 100) / 100;
    onmove?.(cursorKm);
  }

  /* ---------- pointer: tap, hover, drag, select, pinch ---------- */
  let box = $state();
  const down = new Map(); // pointerId → clientX
  let g = null; // the gesture: { kind: 'drag' | 'select' | 'pinch', … }
  const ratio = (cx) => {
    const b = box.getBoundingClientRect();
    return Math.max(0, Math.min(1, (cx - b.left) / (b.width || 1)));
  };
  const kmAt = (cx) => vf + ratio(cx) * span;
  const widthPx = () => (box?.getBoundingClientRect().width || 1);

  function pdown(e) {
    if (e.button > 0) return;
    down.set(e.pointerId, e.clientX);
    box.setPointerCapture?.(e.pointerId);
    if (down.size === 2) {
      const [a, b] = [...down.values()];
      g = { kind: 'pinch', d0: Math.max(20, Math.abs(a - b)), v0: v ?? { from: 0, to: total }, mid: kmAt((a + b) / 2) };
      sel = null;
      return;
    }
    if (selecting || e.shiftKey) {
      const k = kmAt(e.clientX);
      g = { kind: 'select' };
      sel = { a: k, b: k };
      return;
    }
    g = { kind: 'drag', x0: e.clientX, v0: v, moved: false };
  }
  function pmove(e) {
    if (!g) {
      // a mouse over the profile moves the cursor (komoot-like); touch only on a tap
      if (e.pointerType === 'mouse' && !e.buttons) go(kmAt(e.clientX));
      return;
    }
    if (!down.has(e.pointerId)) return;
    down.set(e.pointerId, e.clientX);
    if (g.kind === 'pinch' && down.size >= 2) {
      const [a, b] = [...down.values()];
      const d = Math.max(20, Math.abs(a - b));
      setView(zoomView(g.v0, total, g.d0 / d, g.mid, least), 'pinch');
    } else if (g.kind === 'select') {
      sel = { ...sel, b: kmAt(e.clientX) };
    } else if (g.kind === 'drag') {
      const dx = (e.clientX - g.x0) / zoomFactor();
      if (Math.abs(dx) > 6) g.moved = true;
      if (!g.moved) return;
      if (g.v0) setView(panView(g.v0, total, (-(e.clientX - g.x0) / widthPx()) * (g.v0.to - g.v0.from)), 'pan');
      else go(kmAt(e.clientX));
    }
  }
  function pup(e) {
    const had = down.has(e.pointerId);
    down.delete(e.pointerId);
    if (!g || !had) return;
    if (g.kind === 'pinch') {
      if (!down.size) g = null;
      return;
    }
    if (g.kind === 'select') {
      const a = Math.min(sel.a, sel.b);
      const b = Math.max(sel.a, sel.b);
      if (b - a >= least / 2) setView({ from: a, to: b }, 'select');
      else go(a);
      sel = null;
      selecting = false;
    } else if (g.kind === 'drag' && !g.moved && e.type === 'pointerup') go(kmAt(e.clientX));
    g = null;
  }

  // the wheel zooms around the pointer (sideways moves); not passive, so the page does not scroll with it
  $effect(() => {
    const el = box;
    if (!el) return;
    const wheel = (e) => {
      if (!f) return;
      e.preventDefault();
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        if (v) setView(panView(v, total, (e.deltaX / widthPx()) * span), 'wheel');
        return;
      }
      setView(zoomView(v, total, Math.exp(Math.max(-1, Math.min(1, e.deltaY * 0.002))), kmAt(e.clientX), least), 'wheel');
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  });
  $effect(() => () => clearTimeout(timer));

  function key(e) {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    const fine1 = span < 20 ? 0.1 : 1;
    if (e.key === 'Home') go(vf);
    else if (e.key === 'End') go(vt);
    else if (e.key === '+' || e.key === '=') zoomBy(0.5);
    else if (e.key === '-') zoomBy(2);
    else if (step) go((cursorKm ?? vf) + step * fine1);
    else return;
    e.preventDefault();
  }
</script>

{#if f && pts.length > 1}
  <div class="ps" bind:this={root} data-profile data-profile-fine={f.coarse ? undefined : ''}>
    <div class="ps-tools" role="toolbar" aria-label={t('Zoom the profile')}>
      <button type="button" class="ps-btn" onclick={() => zoomBy(2)} disabled={!v} aria-label={t('Zoom out')} data-profile-zoomout><Minus size={20} aria-hidden="true" /></button>
      <button type="button" class="ps-btn" onclick={() => zoomBy(0.5)} disabled={span <= least + 1e-6} aria-label={t('Zoom in')} data-profile-zoomin><Plus size={20} aria-hidden="true" /></button>
      <button type="button" class="ps-btn ps-wide" onclick={whole} disabled={!v} data-profile-whole><Maximize2 size={16} aria-hidden="true" />{t('Whole route')}</button>
      <button type="button" class="ps-btn ps-wide" aria-pressed={selecting} onclick={() => (selecting = !selecting)} data-profile-select><ScanLine size={16} aria-hidden="true" />{t('Select stretch')}</button>
      {#if canFollow}
        <button type="button" class="ps-btn ps-wide" aria-pressed={follow} onclick={() => (follow = !follow)} data-profile-follow><Link2 size={16} aria-hidden="true" />{t('Follow map')}</button>
      {/if}
    </div>
    <p class="ps-range" data-profile-range data-from={Math.round(vf * 100) / 100} data-to={Math.round(vt * 100) / 100}>
      <b>{v ? t('km {a}–{b}', { a: fmtKm(vf), b: fmtKm(vt) }) : t('Whole route')}</b>
      <span>{fmtKm(span)} km</span>
      <span>↑ {num(ud.up)} m · ↓ {num(ud.down)} m</span>
      {#if rg}<span>{t('lowest {lo} m, highest {hi} m', { lo: num(rg.lo), hi: num(rg.hi) })}</span>{/if}
      {#if meanGrade != null}<span data-profile-mean>{t('mean {g} %', { g: (meanGrade > 0 ? '+' : '') + meanGrade.toLocaleString(locale()) })}</span>{/if}
      {#if spanMin}<span data-profile-spantime>{t('about {t} riding', { t: keep(dauer(spanMin)) })}</span>{/if}
    </p>
    {#if selecting}<p class="ps-hint" role="status">{t('Drag over the stretch you want to see larger.')}</p>{/if}
    <div class="ps-plot">
      <div class="ps-axis" aria-hidden="true">
        {#each mTicks as m (m)}<span style:top={pctY(m)}>{num(m)}</span>{/each}
      </div>
      <div
        class="ps-box"
        class:ps-selecting={selecting}
        bind:this={box}
        role="slider"
        tabindex="0"
        aria-label={t('Elevation profile: move along the route')}
        aria-valuemin="0"
        aria-valuemax={Math.round(total)}
        aria-valuenow={Math.round(cursorKm ?? 0)}
        aria-valuetext={at ? t('km {km}, {m} m', { km: fmtKm(at.km), m: at.m }) : t('No point chosen')}
        onkeydown={key}
        onpointerdown={(e) => (ride.stop(), pdown(e))}
        onpointermove={pmove}
        onpointerup={pup}
        onpointercancel={pup}
        data-profile-box
      >
        {#if peekSpot}<MiniKarte pts={peekPts} spot={peekSpot} part={stretchOf(peekPts, view)} side={(cursorKm - vf) / Math.max(1e-6, vt - vf) > 0.5 ? 'left' : 'right'} />{/if}
        <svg viewBox="0 0 {W} {H}" preserveAspectRatio="none" aria-hidden="true" style:clip-path={ride.running ? `inset(0 ${((1 - ride.p) * 100).toFixed(2)}% 0 0)` : null}>
          {#each kmTicks.ticks as k (k)}
            <line class="ps-grid" x1={x(k)} x2={x(k)} y1="0" y2={H} vector-effect="non-scaling-stroke" />
          {/each}
          {#each mTicks as m (m)}
            <line class="ps-grid" x1="0" x2={W} y1={y(m)} y2={y(m)} vector-effect="non-scaling-stroke" />
          {/each}
          {#each sectors as s, i (i)}
            {#if s.toKm > vf && s.fromKm < vt}<rect class="ps-sec s{i % 6}" x={x(s.fromKm)} y="0" width={Math.max(0, x(s.toKm) - x(s.fromKm))} height="5" />{/if}
          {/each}
          {#each nights as n, i (i)}
            {#if n.toKm > vf && n.fromKm < vt}<rect class="ps-night" x={x(n.fromKm)} y="0" width={Math.max(1, x(n.toKm) - x(n.fromKm))} height={H} />{/if}
          {/each}
          {#each fills as c (c.key)}
            <path class="ps-fill ps-{c.key}" d={c.d} vector-effect="non-scaling-stroke" />
          {/each}
          {#if fogY != null}<rect class="ps-fog" x="0" y={fogY} width={W} height={H - fogY} />{/if}
          {#if bandsIn.length}
            <!-- striped, so it is not taken for a colour of the gradient (or of the ground strip below) -->
            <defs>
              <pattern id={dryId} width="10" height="7" patternUnits="userSpaceOnUse" patternTransform="skewX(-45)"><rect class="ps-dry-st" width="5" height="7" /></pattern>
              <pattern id={dryBadId} width="10" height="7" patternUnits="userSpaceOnUse" patternTransform="skewX(-45)"><rect class="ps-dry-st ps-dry-bad" width="5" height="7" /></pattern>
            </defs>
            {#each bandsIn as b (b.fromKm)}
              <rect class="ps-dry" x={x(b.fromKm)} y={H - 7} width={Math.max(2, x(b.toKm) - x(b.fromKm))} height="7" fill="url(#{b.state === 'short' ? dryBadId : dryId})" data-profile-dry data-profile-dry-state={b.state} />
            {/each}
          {/if}
          <path class="ps-ridge" d={ridge} vector-effect="non-scaling-stroke" />
          {#each snow as s, i (i)}
            {#if s.toKm > vf && s.fromKm < vt}<rect class="ps-snow" class:lies={s.state === 'lies'} x={x(s.fromKm)} y="0" width={Math.max(2, x(s.toKm) - x(s.fromKm))} height="7" />{/if}
          {/each}
          {#each sectors.slice(1) as s, i (i)}
            {#if s.fromKm > vf && s.fromKm < vt}<line class="ps-cut" x1={x(s.fromKm)} x2={x(s.fromKm)} y1="0" y2={H} vector-effect="non-scaling-stroke" />{/if}
          {/each}
          {#each marks as m, i (i)}
            {#if m.km > vf && m.km < vt}<line class="ps-mark" x1={x(m.km)} x2={x(m.km)} y1={H - 16} y2={H} vector-effect="non-scaling-stroke" />{/if}
          {/each}
          {#if sel}
            <rect class="ps-sel" x={x(Math.min(sel.a, sel.b))} y="0" width={Math.abs(x(sel.b) - x(sel.a))} height={H} />
          {/if}
          {#if curIn}
            <line class="ps-cur" x1={x(at.km)} x2={x(at.km)} y1="0" y2={H} vector-effect="non-scaling-stroke" />
          {/if}
        </svg>
 {#if fogY != null && fog.top < yr.hi}<span class="ps-fogtag" style:top={pctY(fog.top)} data-profile-fog>{t('Fog up to about {m} m at {h} h', { m: Math.round(fog.top).toLocaleString(locale()), h: fog.hour })}</span>{/if}
 {#if ride.running && f}<span class="ps-dot" style:left={pctX(vf + ride.p * span)} style:top={pctY(heightAt(f, vf + ride.p * span))} aria-hidden="true" data-ride-dot></span>{/if}
        {#each stopsIn as s (s.id)}
          {#if s.planned}
            {@const Icon = STOP_ICON[s.kind] ?? Utensils}
            <span class="ps-stop {s.kind}" class:hot={near?.id === s.id} class:shut={s.shut} style:left={pctX(s.km)} style:top={pctY(heightAt(f, s.km))} aria-hidden="true" data-profile-stop={s.id}><Icon size={14} /></span>
          {:else}
            <span class="ps-poi {s.kind}" class:hot={near?.id === s.id} class:shut={s.shut} style:left={pctX(s.km)} aria-hidden="true" data-profile-poi={s.id}></span>
          {/if}
        {/each}
        {#if curIn}<span class="ps-dot" style:left={pctX(at.km)} style:top={pctY(at.m)} aria-hidden="true"></span>{/if}
        {#if meIn}<span class="ps-dot ps-me" style:left={pctX(meKm)} style:top={pctY(heightAt(f, meKm))} aria-hidden="true" data-profile-me></span>{/if}
      </div>
      {#if gRuns.length && gParts?.known}
        <svg class="ps-ground" viewBox="0 0 {W} 1" preserveAspectRatio="none" aria-hidden="true" data-profile-ground>
          {#each gRuns as r (r.fromKm)}<rect class="ps-g-{r.c === '-' ? 'x' : r.c}" x={x(r.fromKm)} y="0" width={Math.max(0.5, x(r.toKm) - x(r.fromKm))} height="1" />{/each}
        </svg>
      {/if}
      <div class="ps-km" aria-hidden="true">
        {#each kmTicks.ticks.filter((k) => (k - vf) / span < 0.9) as k (k)}<span style:left={pctX(k)}>{fmtTick(k)}</span>{/each}
        <span class="ps-unit">km</span>
      </div>
    </div>
    {#if gRuns.length && gParts?.known}
      <p class="ps-groundline" data-profile-groundline>
        <span>{v ? t('Ground of this stretch:') : t('Ground:')}</span>
        {#if gParts.paved}<span class="ps-gi"><i class="ps-g-p"></i>{t('{n} % paved|ground', { n: gParts.paved })}</span>{/if}
        {#if gParts.unpaved}<span class="ps-gi"><i class="ps-g-u"></i>{t('{n} % gravel or path|ground', { n: gParts.unpaved })}</span>{/if}
        {#if gParts.single}<span class="ps-gi"><i class="ps-g-s"></i>{t('{n} % single trail|ground', { n: gParts.single })}</span>{/if}
        {#if gParts.known < 90}<span class="ps-gknown">{t('known for {n} % of the way|ground', { n: gParts.known })}</span>{/if}
      </p>
    {/if}
    <p class="ps-read" aria-live="polite" data-profile-read>
      {#if at}
        <b>{t('km {km}', { km: fmtKm(at.km) })}</b>
        <span>{num(at.m)} m</span>
        <span class:ps-steep={Math.abs(at.grade) >= 8} title={t('Gradient of the 100 m here')}>{at.grade > 0 ? '+' : ''}{at.grade} %</span>
        {#if turn}<span data-profile-turn>{turn.kind === 'summit' ? t('summit in {d} km ({m} m)', { d: fmtKm(turn.distKm), m: num(turn.m) }) : t('valley in {d} km ({m} m)', { d: fmtKm(turn.distKm), m: num(turn.m) })}</span>{/if}
        {#if eta}<span>{t('there {when}', { when: when(eta) })}</span>{/if}
        {#if near}<span class="ps-stopname" data-profile-stopname>{near.label}</span>{/if}
        {#if water && water.d >= 0.1 && near?.kind !== 'water'}<span class="ps-water" data-profile-nextwater>{waterText(water)}</span>{/if}
      {:else}
        {withMap ? t('Tap or drag on the profile: the map shows the place.') : t('Tap or drag on the profile: you see the height and the gradient there.')}
      {/if}
    </p>
    <details class="ps-help">
      <KlappZeile>{t('Colours and how to zoom')}</KlappZeile>
      <p class="ps-key">
        {#each STEEPNESS as c (c.key)}<span class="ps-ki"><span class="ps-k ps-{c.key}"></span>{t(c.name)}</span>{/each}
        {#if nights.length}<span class="ps-ki"><span class="ps-k ps-k-night"></span>{t('in the dark (your plan)')}</span>{/if}
        {#if snow.length}<span class="ps-ki"><span class="ps-k ps-k-snow"></span>{t('snow or above the snow line')}</span>{/if}
        {#if gaps?.length}<span class="ps-ki"><span class="ps-k ps-k-dry"></span>{t('stretch without water, shop or petrol station')}</span>{/if}
        {#if stops?.some((x) => x.shut)}<span class="ps-ki"><span class="ps-k ps-k-shut"></span>{t('closed when you arrive')}</span>{/if}
        {#if bandShort}<span class="ps-ki"><span class="ps-k ps-k-dry ps-k-dry-bad"></span>{t('your bottles do not last there')}</span>{/if}
        {#if !gaps && dry}<span class="ps-ki"><span class="ps-k ps-k-dry"></span>{t('longest stretch without a known fountain')}</span>{/if}
      </p>
      <p class="ps-note">{withMap ? t('Zoom with «+» and «−», two fingers or the mouse wheel. Drag sideways to move along. «Select stretch» (or Shift and drag): drag over a stretch to see it large; the map shows the same stretch.') : t('Zoom with «+» and «−», two fingers or the mouse wheel. Drag sideways to move along. «Select stretch» (or Shift and drag): drag over a stretch to see it large.')}</p>
      {#if f.coarse}<p class="ps-note" data-profile-coarse>{t('This route has only a coarse profile. Load its GPX file again: then the profile has a point every 50 to 100 m.')}</p>{/if}
    </details>
  </div>
{/if}

<style>
  .ps {
    /* the steepness colours (like komoot): green to dark red up, blue down */
    --ps-u0: #bcd9b0;
    --ps-u1: #e9d46c;
    --ps-u2: #f0a33c;
    --ps-u3: #e2692c;
    --ps-u4: #c8331f;
    --ps-u5: #7c1b12;
    --ps-d1: #c4dbef;
    --ps-d2: #8fb6dd;
    --ps-d3: #4d7fb4;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .ps-tools {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .ps-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 44px;
    min-height: var(--tap);
    padding: 0 10px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .ps-btn:disabled {
    color: var(--ink-3);
    cursor: default;
    opacity: 0.6;
  }
  .ps-btn[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .ps-range,
  .ps-read {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 12px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-variant-numeric: tabular-nums;
  }
  .ps-range b,
  .ps-read b {
    color: var(--ink);
  }
  .ps-hint {
    margin: 0;
    padding: 6px 10px;
    border-radius: 8px;
    background: var(--hi-soft);
    color: var(--ink);
    font-size: var(--fs-small);
  }
  .ps-plot {
    display: grid;
    grid-template-columns: 40px minmax(0, 1fr);
    column-gap: 4px;
    min-width: 0;
  }
  .ps-axis {
    position: relative;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .ps-axis span {
    position: absolute;
    right: 0;
    transform: translateY(-50%);
  }
  .ps-box {
    position: relative;
    height: 180px;
    border-radius: 8px;
    background: var(--paper);
    border: 1px solid var(--line);
    overflow: hidden;
    touch-action: pan-y;
    cursor: crosshair;
    user-select: none;
  }
  .ps-box.ps-selecting {
    touch-action: none;
    outline: 2px solid var(--hi);
    outline-offset: -2px;
  }
  @media (min-width: 900px) {
    .ps-box {
      height: 240px;
    }
  }
  .ps-box:focus-visible {
    outline: var(--focus-ring);
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  .ps-grid {
    stroke: var(--line);
    stroke-width: 1;
    opacity: 0.6;
  }
  .ps-sec {
    opacity: 0.8;
  }
  .s0 {
    fill: var(--l1);
  }
  .s1 {
    fill: var(--l2);
  }
  .s2 {
    fill: var(--l3);
  }
  .s3 {
    fill: var(--l4);
  }
  .s4 {
    fill: var(--hi);
  }
  .s5 {
    fill: var(--ok);
  }
  .ps-night {
    fill: var(--ink);
    opacity: 0.12;
  }
  .ps-fog {
    fill: var(--ink-3);
    opacity: 0.28;
  }
  .ps-fogtag {
    position: absolute;
    right: 6px;
    transform: translateY(-100%);
    padding: 0 4px;
    border-radius: 4px;
    background: var(--paper);
    color: var(--ink-2);
    font: 500 var(--fs-tiny) var(--font-body);
    pointer-events: none;
  }
  .ps-fill {
    stroke-width: 0.6;
  }
  .ps-u0 {
    fill: var(--ps-u0);
    stroke: var(--ps-u0);
    background: var(--ps-u0);
  }
  .ps-u1 {
    fill: var(--ps-u1);
    stroke: var(--ps-u1);
    background: var(--ps-u1);
  }
  .ps-u2 {
    fill: var(--ps-u2);
    stroke: var(--ps-u2);
    background: var(--ps-u2);
  }
  .ps-u3 {
    fill: var(--ps-u3);
    stroke: var(--ps-u3);
    background: var(--ps-u3);
  }
  .ps-u4 {
    fill: var(--ps-u4);
    stroke: var(--ps-u4);
    background: var(--ps-u4);
  }
  .ps-u5 {
    fill: var(--ps-u5);
    stroke: var(--ps-u5);
    background: var(--ps-u5);
  }
  .ps-d1 {
    fill: var(--ps-d1);
    stroke: var(--ps-d1);
    background: var(--ps-d1);
  }
  .ps-d2 {
    fill: var(--ps-d2);
    stroke: var(--ps-d2);
    background: var(--ps-d2);
  }
  .ps-d3 {
    fill: var(--ps-d3);
    stroke: var(--ps-d3);
    background: var(--ps-d3);
  }
  .ps-ridge {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.5;
  }
  .ps-snow {
    fill: var(--l3);
    opacity: 0.55;
  }
  .ps-dry-st {
    fill: var(--warn);
  }
  .ps-dry-st.ps-dry-bad {
    fill: var(--bad);
  }
  .ps-snow.lies {
    opacity: 0.9;
  }
  .ps-cut {
    stroke: var(--line-strong);
    stroke-width: 1;
    stroke-dasharray: 3 3;
  }
  .ps-mark {
    stroke: var(--brand);
    stroke-width: 2;
  }
  .ps-sel {
    fill: var(--hi);
    opacity: 0.18;
  }
  .ps-cur {
    stroke: var(--hi);
    stroke-width: 2;
  }
  .ps-stop {
    position: absolute;
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    margin: -30px 0 0 -11px;
    border: 2px solid var(--paper);
    border-radius: 50%;
    background: var(--warn);
    color: var(--paper);
    pointer-events: none;
  }
  .ps-stop.water {
    background: var(--info-soft);
    color: var(--ink);
  }
  .ps-stop.shop,
  .ps-stop.repair {
    background: var(--ok);
  }
  .ps-stop.fuel {
    background: var(--ink-2);
  }
  .ps-stop.hot {
    outline: 2px solid var(--ink);
  }
  /* closed when you get there (Noah «5d» 29.12.2026): an empty dot with a red ring */
  .ps-stop.shut {
    background: var(--paper);
    color: var(--bad);
    border-color: var(--bad);
  }
  .ps-poi {
    position: absolute;
    top: 100%;
    width: 8px;
    height: 8px;
    margin: -11px 0 0 -4px;
    border: 1.5px solid var(--paper);
    border-radius: 50%;
    background: var(--ink-2);
    pointer-events: none;
  }
  .ps-poi.water {
    background: var(--info-soft);
    border-color: var(--ink-2);
  }
  .ps-poi.shop,
  .ps-poi.repair {
    background: var(--ok);
  }
  .ps-poi.shut {
    background: var(--paper);
    border-color: var(--bad);
  }
  .ps-poi.hot {
    width: 12px;
    height: 12px;
    margin: -13px 0 0 -6px;
    border-color: var(--ink);
  }
  .ps-stopname {
    font-weight: 600;
  }
  .ps-dot {
    position: absolute;
    width: 12px;
    height: 12px;
    margin: -6px 0 0 -6px;
    border: 2px solid var(--paper);
    border-radius: 50%;
    background: var(--hi);
    pointer-events: none;
  }
  .ps-me {
    width: 16px;
    height: 16px;
    margin: -8px 0 0 -8px;
    background: var(--l3);
    border-width: 3px;
  }
  .ps-ground {
    grid-column: 2;
    width: 100%;
    height: 8px;
    margin-top: 3px;
    border-radius: 2px;
    background: var(--line);
  }
  .ps-g-s {
    fill: var(--ok);
    background: var(--ok);
  }
  .ps-g-u {
    fill: var(--warn);
    background: var(--warn);
  }
  .ps-g-p {
    fill: var(--ink-3);
    background: var(--ink-3);
  }
  .ps-g-x {
    fill: transparent;
  }
  .ps-groundline {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 12px;
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-variant-numeric: tabular-nums;
  }
  .ps-gi {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .ps-gi i {
    display: inline-block;
    width: 12px;
    height: 8px;
    border-radius: 2px;
  }
  .ps-gknown {
    color: var(--ink-3);
  }
  .ps-km {
    grid-column: 2;
    position: relative;
    height: 18px;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
    font-variant-numeric: tabular-nums;
  }
  .ps-km span {
    position: absolute;
    top: 2px;
    transform: translateX(-50%);
    white-space: nowrap;
  }
  .ps-km .ps-unit {
    left: auto;
    right: 0;
    transform: none;
    background: var(--paper);
    padding-left: 4px;
  }
  .ps-steep {
    color: var(--bad);
    font-weight: 600;
  }
  .ps-key {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ps-note {
    margin: 6px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .ps-ki {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .ps-k {
    flex: none;
    width: 14px;
    height: 10px;
    border-radius: 2px;
  }
  .ps-k-night {
    background: var(--ink);
    opacity: 0.3;
  }
  .ps-k-snow {
    background: var(--l3);
  }
  .ps-k-dry {
    background: repeating-linear-gradient(135deg, var(--warn) 0 3px, transparent 3px 6px);
    box-shadow: inset 0 0 0 1px var(--warn);
  }
  .ps-k-shut {
    border-radius: 50%;
    background: var(--paper);
    box-shadow: inset 0 0 0 2px var(--bad);
  }
  .ps-k-dry-bad {
    background: repeating-linear-gradient(135deg, var(--bad) 0 3px, transparent 3px 6px);
    box-shadow: inset 0 0 0 1px var(--bad);
  }
</style>
