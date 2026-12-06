<script>
  /**
   * Paket Y on Heute (Noah 20.10.2026 «1b» wind line, «1a» home cam): one calm line about the weather when a
   * ride is planned today (a trip on today): low–high, wind and where from (and which way round a loop
   * gives the tailwind home), the first warning, and «Radar» (the Landi rain radar) when rain comes within
   * 3 hours. Under it the home webcam as a small picture, only when one is set (Meine Webcams).
   * Then the lake chip (Seetemperatur thread) when it has a value. Nothing shows without any of them. Tap → the weather page.
   * «Wetter oben» (Noah 23.11.2026 «b», «alle Infos zwingend drin»): everything stands in ONE card, nothing behind a tap: the
   * day on the left (temperature, wind, rain, Radar), the air layers and the snow line on the right as a small ladder, fog,
   * night and the lake in one row under them. It takes about a fifth of the first screen.
   * Home.svelte mounts it with one line (owner: «Heute neu gestalten»).
   */
  import { liveQuery } from 'dexie';
  import { CloudRain, TriangleAlert } from '@lucide/svelte';
  import WindVane from './WindVane.svelte'; // «Windfahne beim Wetter» (Paket D, Idee 15)
  import { db } from '../db.js';
  import { HOME_PLACE } from '../know.js';
  import { REFRESHED } from '../home/refresh.js'; // «Ziehen zum Aktualisieren» (Paket D, Idee 10)
  import { onTripDay } from '../ride.js';
  import { compass, intoWind } from '../toursky.js';
  import { loadCore, hoursBetween, dayLine, warningsOf, rainWithin, localDate, atLocal, WARN_TEXT, LANDI_RADAR } from './kern.js';
  import { loadRain15, rain15Strip } from './regen15.js';
  import { rainStory, rainWords } from './regenzeit.js'; // the one rain start time of the page // Wetter-Ausbau B: «Rain in about 30 minutes» on a ride day
  import { WEBCAMS_KEY, camsOf, homeCam, isImage, freshSrc, camLabel } from './webcams.js';
  import LakeChip from '../lake/LakeChip.svelte';
  import HeuteSchnee from './HeuteSchnee.svelte'; // «Schneefallgrenze» (Noah 04.11.2026): one calm line for the home place
  import HeuteNebel from './HeuteNebel.svelte'; // «Nebelgrenze» (Noah 05.11.2026): one calm line under it
  import HeuteSonne from './HeuteSonne.svelte'; // «Sonnen-Ausfahrt» (Noah 06.11.2026): a ride above the fog, under the fog line
  import HeuteNacht from './HeuteNacht.svelte'; // «Nachttemperatur» (Noah 06.11.2026): one calm line under that
  import HeuteKarten from './HeuteKarten.svelte'; // «Wetter oben» W2 (Noah 23.11.2026 «b»): the week, the chain after rain, the ride window
  import HeuteHoehe from './HeuteHoehe.svelte'; // «Temperaturen nach Höhe» (Noah 05.11.2026): one calm line under that
  import { t, num, locale } from '../i18n.svelte.js';
  import { degRange } from './grad.js';
  import { readAll } from '../sharedread.js';

  let { today } = $props();
  const tripsQ = liveQuery(() => readAll(db, 'trips'));
  const homeQ = liveQuery(() => db.settings.get(HOME_PLACE));
  const camsQ = liveQuery(() => db.settings.get(WEBCAMS_KEY));

  const trip = $derived(($tripsQ ?? []).filter((tr) => !tr.skipped && onTripDay(tr, today)).sort((a, b) => (b.startDate ?? '').localeCompare(a.startDate ?? ''))[0] ?? null);
  const place = $derived.by(() => {
    const s = trip?.route?.start;
    if (s && Number.isFinite(Number(s.lat))) return { lat: Number(s.lat), lon: Number(s.lon) };
    return trip ? ($homeQ?.value ?? null) : null;
  });
  const cam = $derived(homeCam(camsOf($camsQ?.value)));

  let core = $state(null);
  let key = '';
  $effect(() => {
    const k = place ? `${place.lat},${place.lon}` : '';
    if (k === key) return;
    key = k;
    core = null;
    if (place) loadCore(db, place).then((c) => k === key && (core = c)).catch(() => {});
  });
  // after a pull to refresh on Today the weather answer is new: read it again
  $effect(() => {
    const again = () => {
      const pl = place;
      if (pl) loadCore(db, pl).then((c) => (core = c)).catch(() => {});
    };
    globalThis.addEventListener(REFRESHED, again);
    return () => globalThis.removeEventListener(REFRESHED, again);
  });
  let now = $state(Date.now());
  // Wetter-Ausbau B (Noah 22.11.2026): only on a ride day, and only when rain starts within the next hour
  let quarters = $state(null);
  $effect(() => {
    const pl = place;
    now; // asked again with the clock (every 5 minutes)
    if (!pl) return void (quarters = null);
    loadRain15(db, pl).then((r) => (quarters = r?.rows ?? null)).catch(() => {});
  });
  const soonMin = $derived.by(() => {
    const m = quarters ? rain15Strip(quarters, now)?.minutesToRain : null;
    return m != null && m <= 60 ? m : null;
  });
  $effect(() => {
    const id = setInterval(() => (now = Date.now()), 5 * 60_000);
    return () => clearInterval(id);
  });

  const off = $derived(core?.offset ?? 0);
  const hours = $derived(core ? hoursBetween(core, Math.max(now - 36e5, atLocal(localDate(now, off), 6, off)), atLocal(localDate(now, off), 21, off)) : []);
  const line = $derived(dayLine(hours));
  const warn = $derived(warningsOf(hours)[0] ?? null);
  const story = $derived(core ? rainStory(core, quarters, now) : null);
  const rainSoon = $derived(core ? rainWithin(core, now, 3) : null);
  // a loop: which way round gives the tailwind home (the wind of the day, as on the packing list)
  const loopTip = $derived.by(() => {
    const l = trip?.route?.line;
    if (!line || line.dir == null || (line.windMax ?? 0) < 12 || !l || l.length < 4) return null;
    const a = l[0];
    const b = l.at(-1);
    if (Math.abs(a[0] - b[0]) > 0.015 || Math.abs(a[1] - b[1]) > 0.02) return null;
    const w = intoWind(l, line.dir);
    if (w.total < 5) return null;
    return w.last <= -w.first ? 'keep' : 'reverse';
  });
  const hm = (ms) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  const href = $derived(trip ? `#/wetter?trip=${encodeURIComponent(trip.id)}` : '#/wetter');
</script>

<section class="hw-wx" aria-label={t('Weather')} data-heute-wetter>
  <div class="hw-card" data-heute-wetter-card>
    <div class="hw-top">
      <div class="hw-now">
        {#if trip && line}
          <a class="hw-line" {href} data-heute-wetter-line>
            <span class="hw-temp"><b>{degRange(line.tmin, line.tmax, num)}</b></span>
            {#if line.windMax != null}<span><WindVane dir={line.dir} kmh={line.windMax} size={26} />{line.dir != null ? t('{kmh} km/h from the {dir}', { kmh: num(line.windMax), dir: t(compass(line.dir)) }) : t('{kmh} km/h', { kmh: num(line.windMax) })}</span>{/if}
            <span><CloudRain size={16} aria-hidden="true" />{rainWords(story, t, hm) || t('dry')}</span>
            {#if loopTip}<span class="hw-tip" data-heute-wetter-wind>{loopTip === 'keep' ? t('Ride the loop as planned: tailwind home.') : t('Ride the loop the other way: tailwind home.')}</span>{/if}
            {#if warn}<span class="hw-warn"><TriangleAlert size={16} aria-hidden="true" />{t(WARN_TEXT[warn.kind], { at: hm(warn.at), v: num(warn.value) })}</span>{/if}
          </a>
          {#if soonMin != null}<a class="hw-soon" {href} data-heute-rain15><CloudRain size={16} aria-hidden="true" />{soonMin < 5 ? t('Rain starts now.') : t('Rain in about {min} minutes.', { min: num(soonMin) })}</a>{/if}
          {#if rainSoon}<a class="btn sm hw-radar" href={LANDI_RADAR} target="_blank" rel="noopener noreferrer" data-heute-radar><CloudRain size={16} aria-hidden="true" />{t('Radar')}</a>{/if}
        {/if}
      </div>
      <!-- the air layers and the snow line: a small ladder; each line keeps its own switch (nothing is gone) -->
      <div class="hw-ladder">
        <HeuteHoehe />
        <HeuteSchnee />
      </div>
    </div>
    <div class="hw-rest">
      <HeuteNebel />
      <HeuteNacht />
      <!-- the lake (thread «Seetemperatur und Sauna»): shows itself only with a value -->
      <LakeChip />
    </div>
  </div>
  <HeuteKarten />
  {#if cam}
    <a class="hw-cam" href={cam.url} target="_blank" rel="noopener noreferrer" data-heute-cam>
      {#if isImage(cam.url)}<img src={freshSrc(cam.url, now)} alt={t('Webcam {name}', { name: camLabel(cam) })} loading="lazy" referrerpolicy="no-referrer" />{/if}
      <small>{camLabel(cam)}</small>
    </a>
  {/if}
  <HeuteSonne />
</section>

<style>
  /* nothing to show (no ride, no home cam, no lake value): no empty space either */
  .hw-wx:not(:has(a, img, button)) {
    display: none;
  }
  .hw-card:not(:has(a, button)) {
    display: none;
  }
  .hw-card {
    flex: 1 1 100%;
    min-width: 0;
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 10px 12px;
    display: grid;
    gap: 6px;
  }
  .hw-top {
    display: grid;
    grid-template-columns: fit-content(55%) minmax(0, 1fr);
    gap: 6px 14px;
  }
  .hw-top:has(.hw-now:empty),
  .hw-top:has(.hw-ladder:not(:has(a))) {
    grid-template-columns: minmax(0, 1fr);
  }
  .hw-now {
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 3px;
  }
  .hw-now:empty {
    display: none;
  }
  .hw-temp b {
    font-size: var(--fs-sub);
    white-space: nowrap;
  }
  .hw-radar {
    margin-top: 2px;
  }
  /* the ladder: the layers one under the other, the snow line under them; the two small boxes lose their own background here */
  .hw-ladder {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
    border-left: 3px solid var(--line);
    padding-left: 10px;
  }
  .hw-ladder:not(:has(a)) {
    display: none;
  }
  .hw-ladder :global([data-heute-hoehe]),
  .hw-ladder :global([data-heute-snowline]),
  .hw-rest :global([data-heute-fogline]),
  .hw-rest :global([data-heute-nacht]) {
    flex: 0 1 auto;
    min-width: 0;
    padding: 0;
    background: none;
    border-radius: 0;
    font-size: var(--fs-small);
  }
  .hw-ladder :global([data-heute-hoehe-row]) {
    display: block;
  }
  .hw-ladder :global([data-heute-hoehe] [aria-hidden='true']) {
    display: none;
  }
  .hw-rest {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 14px;
    border-top: 1px solid var(--paper-2);
    padding-top: 6px;
  }
  .hw-rest:not(:has(a, button)) {
    display: none;
  }
  .hw-wx {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    margin: 0 0 12px;
  }
  .hw-line {
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 3px;
    color: var(--ink);
    text-decoration: none;
    font-size: var(--fs-small);
  }
  .hw-line span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .hw-soon {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink);
    text-decoration: none;
  }
  .hw-tip {
    color: var(--ink-2);
  }
  .hw-warn {
    color: var(--bad);
  }
  .hw-cam {
    display: grid;
    gap: 2px;
    width: 120px;
    color: var(--ink-2);
    text-decoration: none;
  }
  .hw-cam img {
    width: 120px;
    height: 68px;
    object-fit: cover;
    border-radius: 6px;
    background: var(--paper-2);
  }
  .hw-cam small {
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
</style>
