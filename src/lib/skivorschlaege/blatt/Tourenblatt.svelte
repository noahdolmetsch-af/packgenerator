<script>
  /**
   * «Das Tourenblatt» of a ski route (Noah 19.12.2026 «1-4a 5b, zudem Webcams»): everything the free sources know about the route, in closed rows. Each row
   * shows one sentence with the source and its age; a tap opens the details. The page rates nothing: the avalanche bulletin and the protection rules are
   * quoted as the authorities wrote them, with source and time; the turnaround time stays your own entry in the tour plan. The data loads when the route is
   * opened and is kept for three hours (also for the wish tours, in the background), so the sheet is there without a net.
   * Props: r (the route), sunText (sunrise to sunset, optional), hText (minutes → «2 h»). Loading: blatt/lade.js. Readers: blatt/quellen.js.
   */
  import { untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../../db.js';
  import { t, num, locale, lang } from '../../i18n.svelte.js';
  import { localDay } from '../../localday.js';
  import { Camera, ExternalLink, Info, Phone, RefreshCw, ShieldAlert, Snowflake, TrainFront } from '@lucide/svelte';
  import KlappZeile from '../../ui/KlappZeile.svelte';
  import HeimWahl from '../../vorschlaege/HeimWahl.svelte';
  import { HEIM_KEY } from '../../vorschlaege/fahrplan.js';
  import { loadSkiTrain } from '../skifahrplan.js';
  import { addDays } from '../wetter.js';
  import { CALLS } from '../../mountain/sos.js';
  import { BULLETIN_URL } from '../regeln.js';
  import { loadBlatt, keptBlatt, loadBulletin, findRegion, geoOf } from './lade.js';
  import { coordsOf, mapUrl, PROBLEMS } from './quellen.js';

  // The four small cards of the route page live in the sheet as closed rows: the parent passes their content as snippets
  let { r, sunText = '', hText = (m) => `${m} min`, wetter, zeit, berg, warum, koerper, zeitSub = '', bergSub = '', koerperSub = '' } = $props();

  const REGION_KEY = 'skivorschlaege.slfRegion';
  const readRegion = () => {
    try {
      return localStorage.getItem(REGION_KEY) || null;
    } catch {
      return null;
    }
  };
  let region = $state(readRegion());
  let sheet = $state.raw(null);
  let busy = $state(false);
  let bBusy = $state(false);
  const g = $derived(geoOf(r));

  async function load(force = false) {
    if (!g) return;
    busy = true;
    const mine = r.id;
    const kept = await keptBlatt(db, mine).catch(() => null);
    if (kept && r.id === mine && !sheet) sheet = kept;
    const next = await loadBlatt(db, r, { force, region, lang: lang.v }).catch(() => null);
    if (next && r.id === mine) sheet = next;
    busy = false;
  }
  $effect(() => {
    void r.id; // a new route: a new sheet
    untrack(() => {
      sheet = null;
      load(false);
    });
  });

  async function pickRegion(id) {
    region = id || null;
    try {
      if (id) localStorage.setItem(REGION_KEY, id);
      else localStorage.removeItem(REGION_KEY);
    } catch {
      /* private window: the region is just not kept */
    }
    if (!sheet) return;
    bBusy = true;
    try {
      const b = await loadBulletin(id || null, lang.v, (...a) => fetch(...a), id || !g ? null : () => findRegion(g.top, new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }), (...a) => fetch(...a)));
      sheet = { ...sheet, parts: { ...sheet.parts, bulletin: { ok: true, data: b } } };
    } catch {
      sheet = { ...sheet, parts: { ...sheet.parts, bulletin: { ok: false } } };
    }
    bBusy = false;
  }

  const P = (k) => (sheet?.parts?.[k]?.ok ? sheet.parts[k].data : null);
  const failed = (k) => !!sheet && !sheet.parts?.[k]?.ok;
  const schutz = $derived(P('schutz'));
  const winter = $derived(P('winter'));
  const stationen = $derived(P('stationen'));
  const osm = $derived(P('osm'));
  const cams = $derived(P('cams'));
  const bulletin = $derived(P('bulletin'));
  const bData = $derived(bulletin?.region ? (bulletin.data ?? null) : null);

  const dec = (n) => num(Math.round(n * 10) / 10);
  const zurichTime = (iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleString(locale(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Zurich' });
    } catch {
      return '';
    }
  };
  const when = (iso) => (iso ? zurichTime(iso) : '');
  const loadedAt = $derived(sheet?.at ? zurichTime(new Date(sheet.at).toISOString()) : '');

  // ---- the first station with numbers, for the glance and the row sentence
  const OLD_MS = 3 * 3600 * 1000;
  const old = (iso) => !!iso && Date.now() - Date.parse(iso) > OLD_MS;
  const station = $derived(stationen?.find((s) => s.tempC != null && !old(s.at)) ?? stationen?.find((s) => s.depthCm != null) ?? stationen?.[0] ?? null);
  const stationLine = (s) => {
    const parts = [];
    const oldNow = old(s.at); // a station that has not reported for hours: its temperature and wind would be an old picture, so the date goes with them
    if (s.tempC != null) parts.push(t('{c} °C', { c: dec(s.tempC) }));
    if (s.windKmh != null) parts.push(t('wind {n} km/h', { n: s.windKmh }));
    if (oldNow && (s.tempC != null || s.windKmh != null)) parts.push(t('last report {at}', { at: zurichTime(s.at) }));
    if (s.depthCm != null) parts.push(t('{cm} cm snow depth', { cm: s.depthCm }));
    return parts.join(', ');
  };

  // ---- bulletin sentences
  const levelWord = (n) => [null, t('low|slf'), t('moderate|slf'), t('considerable|slf'), t('high|slf'), t('very high|slf')][n] ?? '';
  const heightOf = (x) => (x.from != null ? t('above {m} m', { m: x.from }) : x.to != null ? t('below {m} m', { m: x.to }) : '');
  const ratingLine = (x) => `${t('Level {n} ({w})', { n: x.level, w: levelWord(x.level) })}${heightOf(x) ? ` · ${heightOf(x)}` : ''}`;
  const problemName = (p) => (PROBLEMS[p.type] ? t(PROBLEMS[p.type]) : (p.type ?? '').replace(/_/g, ' '));

  // ---- the train: asked on a tap, only the start of the route is sent
  const homeQ = liveQuery(async () => (await db.settings.get(HEIM_KEY))?.value?.name ?? null);
  const home = $derived($homeQ);
  let train = $state(null);
  let trainBusy = $state(false);
  let editHome = $state(false);
  const tourDay = $derived(addDays(localDay(), 1));
  async function lookTrain() {
    trainBusy = true;
    train = await loadSkiTrain({ home, start: r.line[0], date: tourDay });
    trainBusy = false;
  }
  const dist = (km) => (km < 1 ? t('{m} m', { m: Math.round(km * 1000) }) : t('{km} km', { km: dec(km) }));
  const phoneHref = (p) => `tel:${String(p).replace(/[^\d+]/g, '')}`;
  const startC = $derived(coordsOf(r.line?.[0]));
  const topC = $derived(coordsOf(r.line?.at(-1)));
  const places = $derived([...(osm?.lifts ?? []), ...(osm?.huts ?? []), ...(osm?.food ?? [])].filter((x) => x.phone).slice(0, 4));
  // the cameras of the map without the ones MeteoSwiss lists too, named by their site when the map has no name
  const camName = (c) => c.name || (() => { try { return new URL(c.webcam).hostname.replace(/^www\./, ''); } catch { return t('Webcam'); } })();
  const mapCams = $derived((osm?.cams ?? []).filter((c) => !(cams ?? []).some((m) => m.name === c.name) && !/meteoschweiz|roundshot/.test(c.webcam)));
  const foodAll = $derived([...(osm?.huts ?? []), ...(osm?.food ?? [])].sort((a, b) => a.km - b.km).slice(0, 8));
</script>

<section class="card pad tb" aria-labelledby="tb-h" data-tb>
  <h2 id="tb-h" class="sh">{t('The tour sheet')}</h2>

  <!-- at a glance: four short facts, each from a source -->
  <ul class="glance" data-tb-glance>
    {#if schutz}
      <li class:alert={schutz.zones.length > 0} data-tb-g="schutz">
        <ShieldAlert size={16} aria-hidden="true" />
        {#if schutz.zones.length}<span><b>{t('Protected area on the route')}</b> · {schutz.zones.map((z) => z.name).join(', ')}</span>{:else}<span>{t('No protected area found on the route')}</span>{/if}
      </li>
    {/if}
    {#if station}
      <li data-tb-g="station"><Snowflake size={16} aria-hidden="true" /><span><b>{station.name}</b> {t('{m} m|tb', { m: station.m ?? '–' })} · {stationLine(station) || t('no numbers|tb')}</span></li>
    {/if}
    {#if sunText}<li data-tb-g="sun"><span>{sunText}</span></li>{/if}
    <li data-tb-g="climb"><span>{t('Ascent after the SAC guide|tb')} · {hText(r.min)}</span></li>
  </ul>
  {#if !sheet && busy}<p class="age" role="status">{t('Loading the sources …')}</p>{/if}

  <h3 class="grp">{t('Now|tb')}</h3>

  <details class="row" data-tb-row="bulletin">
    <KlappZeile>{t('Avalanche bulletin (SLF)|tb')}
      <small>{#if bData?.ratings?.length}{ratingLine(bData.ratings[0])}{:else if bulletin && !bulletin.region}{t('choose your region|tb')}{:else if failed('bulletin')}{t('not reachable|tb')}{:else}…{/if}</small>
    </KlappZeile>
    {#if bulletin}
      <label class="reg">
        <span>{t('Region of the bulletin|tb')}</span>
        <select data-tb-region value={region ?? bulletin.region?.id ?? ''} onchange={(e) => pickRegion(e.currentTarget.value)}>
          <option value="">{bulletin.region ? t('Automatic, from the route|tb') : t('Choose …|tb')}</option>
          {#each bulletin.regions as x (x.id)}<option value={x.id}>{x.name}</option>{/each}
        </select>
      </label>
      {#if bBusy}<p class="age" role="status">{t('Loading the sources …')}</p>{/if}
      {#if bulletin.auto && !region}<p class="age" data-tb-region-auto>{t('The region was found from the top of your route. Check it; you can choose another one.|tb')}</p>{/if}
    {/if}
    {#if bData}
      <div class="quote" data-tb-bulletin>
        {#if bData.highlights}<p><b>{bData.highlights}</b></p>{/if}
        <ul class="tl">
          {#each bData.ratings as x, i (i)}<li><span>{ratingLine(x)}</span></li>{/each}
        </ul>
        {#each bData.problems as p, i (i)}
          <p class="prob"><b>{problemName(p)}</b>{#if heightOf(p) || p.aspects.length}{' '}· {[heightOf(p), p.aspects.join(' ')].filter(Boolean).join(' · ')}{/if}{#if p.comment}<br />{p.comment}{/if}</p>
        {/each}
        {#if bData.activity}<p>{bData.activity}</p>{/if}
        {#if bData.snowpack}<p><b>{t('Snowpack|tb')}</b><br />{bData.snowpack}</p>{/if}
        {#if bData.weather}<p><b>{t('Weather|tb')}</b><br />{bData.weather}</p>{/if}
        {#if bData.tendency}<p><b>{t('Tendency|tb')}</b><br />{bData.tendency}</p>{/if}
      </div>
      <p class="age">{t('Text of the SLF (CC BY 4.0), not assessed by this app. Published {at}, valid until {until}.', { at: when(bData.time), until: when(bData.until) })}</p>
    {:else if bulletin && !bulletin.region}
      <p class="age">{t('The region of your route could not be found, so you choose yours once. The choice stays on this device.')}</p>
    {:else if failed('bulletin')}
      <p class="age">{t('The bulletin could not be loaded here. Read it at the SLF.')}</p>
    {/if}
    <p class="lnk"><a class="btn btn-link" href={BULLETIN_URL} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} aria-hidden="true" />{t('Avalanche bulletin (SLF)|tb')}</a></p>
  </details>

  <details class="row" data-tb-row="stationen">
    <KlappZeile>{t('Snow and weather at stations|tb')}
      <small>{#if station}{station.name} · {stationLine(station)}{:else if failed('stationen')}{t('not reachable|tb')}{:else}…{/if}</small>
    </KlappZeile>
    {#if stationen?.length}
      <ul class="tl stn" data-tb-stations>
        {#each stationen as s (s.id ?? s.name)}
          <li>
            <span><b>{s.name}</b> <small>{s.m != null ? t('{m} m|tb', { m: s.m }) : ''} · {t('{km} km from the peak', { km: dec(s.km) })}</small></span>
            <span class="val">{[stationLine(s), s.newCm != null ? t('{cm} cm new snow, 3 days', { cm: s.newCm }) : ''].filter(Boolean).join(' · ') || t('no numbers|tb')}</span>
          </li>
        {/each}
      </ul>
      <p class="age">{t('Measured values of MeteoSwiss and the SLF, not a forecast. Stations stand in valleys and on ridges, not on your slope.')}{#if station?.at}{' '}{t('Latest value {at}.', { at: when(station.at) })}{/if}</p>
    {:else if failed('stationen')}
      <p class="age">{t('The stations could not be loaded. Try again with the internet.')}</p>
    {:else if sheet}
      <p class="age">{t('No station within 45 km.')}</p>
    {/if}
  </details>

  {#if wetter}
    <details class="row" data-tb-row="wetter">
      <KlappZeile>{t('The weather numbers')}<small>{t('Weather model, today and the next days|tb')}</small></KlappZeile>
      {@render wetter()}
    </details>
  {/if}

  <h3 class="grp">{t('Terrain|tb')}</h3>
  {#if zeit}
    <details class="row" data-tb-row="zeit">
      <KlappZeile>{t('Ascent and light')}{#if zeitSub}<small>{zeitSub}</small>{/if}</KlappZeile>
      {@render zeit()}
    </details>
  {/if}
  {#if berg}
    <details class="row" data-tb-row="berg">
      <KlappZeile>{t('On the mountain')}{#if bergSub}<small>{bergSub}</small>{/if}</KlappZeile>
      {@render berg()}
    </details>
  {/if}
  <details class="row" data-tb-row="karte">
    <KlappZeile>{t('Map with steepness and protection|tb')}<small>{t('swisstopo, opens the map')}</small></KlappZeile>
    <p class="lnk"><a class="btn" href={mapUrl(r.line.at(-1))} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" />{t('Open the swisstopo map')}</a></p>
    <p class="age">{t('Layers: ski routes, slopes over 30°, wildlife quiet zones and game reserves. Steepness and aspect of the route itself are under «The climb».')}</p>
  </details>

  <h3 class="grp">{t('Rules and nature|tb')}</h3>
  <details class="row" data-tb-row="schutz" open={schutz?.zones?.length ? true : undefined}>
    <KlappZeile>{t('Wildlife protection|tb')}
      <small>{#if schutz}{schutz.zones.length ? t('{n} on the route', { n: schutz.zones.length }) : t('none found|tb')}{:else if failed('schutz')}{t('not reachable|tb')}{:else}…{/if}</small>
    </KlappZeile>
    {#if schutz?.zones?.length}
      <ul class="zones" data-tb-zones>
        {#each schutz.zones as z (z.kind + z.name)}
          <li>
            <b>{z.name}</b> <small>{z.kind === 'jagd' ? t('Game reserve|tb') : t('Wildlife quiet zone|tb')}{z.status ? ` · ${z.status}` : ''}</small>
            {#if z.rule}<p>{z.rule}</p>{/if}
            {#if z.period}<p class="age">{t('Period: {p}', { p: z.period })}</p>{/if}
            {#if z.extra}<p class="age">{z.extra}</p>{/if}
            {#if z.url}<p class="lnk"><a class="btn btn-link" href={z.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} aria-hidden="true" />{t('Decree of the canton')}</a></p>{/if}
          </li>
        {/each}
      </ul>
      {#if schutz.ways}<p class="age">{t('Permitted ways and routes are marked on the map of the zone; check that yours is one of them.')}</p>{/if}
    {:else if schutz}
      <p class="age">{t('The route touches no game reserve and no wildlife quiet zone of the Confederation. Cantonal rules and local closures can still apply.')}</p>
    {/if}
    {#if schutz}<p class="age">{t('Source: BAFU, federal data. The route is the line of the SAC; a different track can cross other zones.')}</p>{/if}
  </details>

  <details class="row" data-tb-row="winter">
    <KlappZeile>{t('Winter trails and snowshoe routes|tb')}
      <small>{#if winter}{winter.length ? t('{n} nearby', { n: winter.length }) : t('none found|tb')}{:else if failed('winter')}{t('not reachable|tb')}{:else}…{/if}</small>
    </KlappZeile>
    {#if winter?.length}
      <ul class="tl" data-tb-winter>
        {#each winter as w, i (i)}
          <li>
            <span><b>{w.name}</b> <small>{w.kind === 'winter' ? t('winter hiking|tb') : w.kind === 'schuhe' ? t('snowshoe trail|tb') : t('snowshoe route SAC|tb')}{w.nr ? ` · ${w.nr}` : ''}</small></span>
            <span class="val">{[w.km ? t('{km} km', { km: dec(w.km) }) : '', w.hm ? t('↑ {m} m', { m: w.hm }) : '', w.min ? (w.min < 60 ? t('{n} min|tb', { n: w.min }) : hText(w.min)) : '', w.grade ?? ''].filter(Boolean).join(' · ')}{#if w.url}{' '}<a href={w.url} target="_blank" rel="noopener noreferrer" aria-label={t('Open the page of {n}', { n: w.name })}><ExternalLink size={14} aria-hidden="true" /></a>{/if}</span>
          </li>
        {/each}
      </ul>
      <p class="age">{t('Marked trails within 60 m of the route. Where they cross, expect walkers and snowshoers. Source: ASTRA, swisstopo.')}</p>
    {:else if winter}
      <p class="age">{t('No marked winter trail or snowshoe route near the route.')}</p>
    {/if}
  </details>

  <h3 class="grp">{t('There and back|tb')}</h3>
  <details class="row" data-tb-row="anreise">
    <KlappZeile>{t('Train, lift and parking|tb')}
      <small>{#if osm}{osm.lifts[0] ? osm.lifts[0].name : osm.parking.length ? t('{n} parking places', { n: osm.parking.length }) : t('none found|tb')}{:else if failed('osm')}{t('not reachable|tb')}{:else}…{/if}</small>
    </KlappZeile>
    <div class="sub" data-tb-train>
      <h4><TrainFront size={14} aria-hidden="true" />{t('Train to the start and back')}</h4>
      {#if !home || editHome}
        <p class="age">{t('Choose your home station once, then the timetable can be looked up here.')}</p>
        <HeimWahl onchosen={() => (editHome = false)} oncancel={editHome ? () => (editHome = false) : null} />
      {:else}
        <p class="age">{t('The timetable of {home} for tomorrow. Only the start of the route is sent, never your place.', { home })}</p>
        <button type="button" class="btn" disabled={trainBusy} onclick={lookTrain} data-tb-train-look>{trainBusy ? t('Looking up …') : t('Look up the timetable')}</button>
        {#if train?.error}
          <p class="age">{t('The timetable could not be loaded. Try again with the internet.')}</p>
        {:else if train?.none}
          <p class="age">{t('No stop found near the start.')}</p>
        {:else if train?.stop}
          <p><b>{train.stop.name}</b>{#if train.stop.m != null}{' '}· {train.stop.m >= 1000 ? t('{km} km from the start', { km: num(Math.round(train.stop.m / 100) / 10) }) : t('{m} m from the start', { m: train.stop.m })}{/if}</p>
          {#if train.same}
            <p class="age">{t('Your home station is this stop.')}</p>
          {:else}
            <ul class="tl">{#each train.out as c (c.dep)}<li><span class="num">{c.dep} → {c.arr}</span><small>{c.lines.join(', ')}</small></li>{/each}</ul>
            {#if train.back}<p><span class="age">{t('Last connection back found')}</span> <b class="num">{train.back.dep} → {train.back.arr}</b></p>{/if}
            <p class="age">{t('Numbers of the public timetable (transport.opendata.ch). Check the times again on the day.')}</p>
          {/if}
        {/if}
        <button type="button" class="btn btn-link" onclick={() => (editHome = true)}>{t('Change home station')}</button>
      {/if}
    </div>
    {#if osm?.lifts?.length}
      <div class="sub" data-tb-lifts>
        <h4>{t('Lifts and stops near the start|tb')}</h4>
        <ul class="tl">
          {#each osm.lifts as x, i (i)}<li><span><b>{x.name}</b></span><span class="val">{dist(x.km)}{#if x.phone}{' '}· <a href={phoneHref(x.phone)}>{x.phone}</a>{/if}{#if x.url}{' '}<a href={x.url} target="_blank" rel="noopener noreferrer" aria-label={t('Open the page of {n}', { n: x.name })}><ExternalLink size={14} aria-hidden="true" /></a>{/if}</span></li>{/each}
        </ul>
      </div>
    {/if}
    {#if osm?.parking?.length}
      <div class="sub" data-tb-parking>
        <h4>{t('Parking|tb')}</h4>
        <ul class="tl">
          {#each osm.parking as x, i (i)}<li><span>{x.name || t('Parking|tb')}{#if x.capacity}{' '}<small>{t('{n} places', { n: x.capacity })}</small>{/if}</span><span class="val">{dist(x.km)}{#if x.fee != null}{' '}· {x.fee ? t('fee|tb') : t('free|tb')}{/if}</span></li>{/each}
        </ul>
      </div>
    {/if}
    {#if osm}<p class="age">{t('Source: OpenStreetMap, volunteers. Opening times and prices are not in it.')}</p>{:else if failed('osm')}<p class="age">{t('The map data could not be loaded. Try again with the internet.')}</p>{/if}
  </details>

  <h3 class="grp">{t('On the way|tb')}</h3>
  <details class="row" data-tb-row="einkehr">
    <KlappZeile>{t('Huts and places to eat|tb')}
      <small>{#if osm}{foodAll.length ? t('{n} near the start', { n: foodAll.length }) : t('none found|tb')}{:else if failed('osm')}{t('not reachable|tb')}{:else}…{/if}</small>
    </KlappZeile>
    {#if foodAll.length}
      <ul class="tl" data-tb-food>
        {#each foodAll as x, i (i)}
          <li>
            <span><b>{x.name ?? t('Hut without a name|tb')}</b> <small>{x.stay ? t('lodging|tb') : x.wild ? t('open hut|tb') : x.what ? t('restaurant|tb') : t('hut|tb')}{x.ele ? ` · ${t('{m} m|tb', { m: x.ele })}` : ''}{x.beds ? ` · ${t('{n} beds', { n: x.beds })}` : ''}</small></span>
            <span class="val">{dist(x.km)}{#if x.phone}{' '}· <a href={phoneHref(x.phone)}>{x.phone}</a>{/if}{#if x.url}{' '}<a href={x.url} target="_blank" rel="noopener noreferrer" aria-label={t('Open the page of {n}', { n: x.name ?? '' })}><ExternalLink size={14} aria-hidden="true" /></a>{/if}</span>
          </li>
        {/each}
      </ul>
      <p class="age">{t('Source: OpenStreetMap. Phone first: opening times in winter are not in the data.')}</p>
    {:else if osm}
      <p class="age">{t('No hut or restaurant within 3.5 km of the start.')}</p>
    {/if}
  </details>

  <details class="row" data-tb-row="aussicht">
    <KlappZeile>{t('View from the summit|tb')}
      <small>{#if osm?.view?.length}{osm.view.slice(0, 3).map((p) => p.name).join(', ')}{:else if failed('osm')}{t('not reachable|tb')}{:else if osm}{t('none found|tb')}{:else}…{/if}</small>
    </KlappZeile>
    {#if osm?.view?.length}
      <ul class="tl" data-tb-view>
        {#each osm.view as p, i (i)}<li><span><b>{p.name}</b> <small>{t('{m} m|tb', { m: p.ele })}</small></span><span class="val">{p.sector} · {p.dir}° · {t('{km} km', { km: dec(p.km) })}</span></li>{/each}
      </ul>
      <p class="age">{t('The peaks that stand above the summit, the highest in the sky first. Whether a ridge or clouds hide them is not checked. Source: OpenStreetMap.')}</p>
    {/if}
  </details>

  <details class="row" data-tb-row="webcams">
    <KlappZeile><Camera size={14} aria-hidden="true" />{t('Webcams|tb')}
      <small>{#if cams?.length}{cams[0].name} · {dist(cams[0].km)}{:else if mapCams.length}{camName(mapCams[0])}{:else if failed('cams') && failed('osm')}{t('not reachable|tb')}{:else if cams || osm}{t('none found|tb')}{:else}…{/if}</small>
    </KlappZeile>
    {#if cams?.length || mapCams.length}
      <ul class="tl" data-tb-cams>
        {#each cams ?? [] as c, i (i)}
          <li><span><b>{c.name}</b> <small>{c.m != null ? t('{m} m|tb', { m: c.m }) : ''} · MeteoSwiss</small></span><span class="val">{dist(c.km)}{#if c.url}{' '}<a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={t('Open the page of {n}', { n: c.name })}><ExternalLink size={14} aria-hidden="true" /></a>{/if}</span></li>
        {/each}
        {#each mapCams as c, i (i)}
          <li><span><b>{camName(c)}</b> <small>OpenStreetMap</small></span><span class="val">{dist(c.km)} <a href={c.webcam} target="_blank" rel="noopener noreferrer" aria-label={t('Open the page of {n}', { n: camName(c) })}><ExternalLink size={14} aria-hidden="true" /></a></span></li>
        {/each}
      </ul>
      <p class="age">{t('The pictures open at their own sites, nothing is loaded from them here. The distance is from the summit; a camera far away shows the region, not your slope.')}</p>
    {:else if cams || osm}
      <p class="age">{t('No webcam within 16 km of the summit.')}</p>
    {/if}
  </details>

  <details class="row" data-tb-row="notfall">
    <KlappZeile>{t('Emergency|tb')}<small>{CALLS.map((c) => c.number).join(' · ')}</small></KlappZeile>
    <ul class="calls" data-tb-calls>
      {#each CALLS as c (c.key)}<li><a class="btn" href={phoneHref(c.number)}><Phone size={16} aria-hidden="true" />{t(c.label)}</a></li>{/each}
    </ul>
    {#if startC && topC}
      <ul class="tl" data-tb-coords>
        <li><span>{t('Start|tb')}</span><b class="num">{startC.lat}, {startC.lon} · {startC.e} / {startC.n}</b></li>
        <li><span>{t('Summit|tb')}</span><b class="num">{topC.lat}, {topC.lon} · {topC.e} / {topC.n}</b></li>
      </ul>
      <p class="age">{t('Degrees and Swiss coordinates (LV95), as the rescue asks for them. Your own position is in the emergency page.')}</p>
    {/if}
    {#if places.length}
      <p class="age">{t('Phone numbers near the start:')} {places.map((x) => `${x.name ?? ''} ${x.phone}`).join(' · ')}</p>
    {/if}
  </details>

  {#if warum || koerper}
    <h3 class="grp">{t('For you|tb')}</h3>
    {#if warum}
      <details class="row" data-tb-row="warum">
        <KlappZeile>{t('Why this suggestion?')}</KlappZeile>
        {@render warum()}
      </details>
    {/if}
    {#if koerper}
      <details class="row" data-tb-row="koerper">
        <KlappZeile>{t('Your numbers of the last days')}{#if koerperSub}<small>{koerperSub}</small>{/if}</KlappZeile>
        {@render koerper()}
      </details>
    {/if}
  {/if}

  <h3 class="grp">{t('Sources|tb')}</h3>
  <details class="row" data-tb-row="quellen">
    <KlappZeile>{t('Sources and state|tb')}<small>{loadedAt ? t('loaded {at}', { at: loadedAt }) : t('not loaded|tb')}</small></KlappZeile>
    <ul class="tl">
      {#each [['bulletin', 'SLF, avalanche bulletin'], ['stationen', 'MeteoSwiss and SLF, stations'], ['schutz', 'BAFU, wildlife protection'], ['winter', 'ASTRA and swisstopo, trails'], ['osm', 'OpenStreetMap, places'], ['cams', 'MeteoSwiss, webcams']] as [k, name] (k)}
        <li><span>{t(name)}</span><b>{sheet?.parts?.[k]?.ok ? t('ok|tb') : sheet ? t('not reachable|tb') : '…'}</b></li>
      {/each}
    </ul>
    {#if sheet?.stale}<p class="age">{t('Some parts are older answers kept on this device.')}</p>{/if}
    <p class="age">{t('All sources are free and need no account. The sheet is kept on this device for three hours, so it is here without a net.')}</p>
    <button type="button" class="btn" disabled={busy} onclick={() => load(true)} data-tb-reload><RefreshCw size={16} aria-hidden="true" />{busy ? t('Loading the sources …') : t('Load again')}</button>
  </details>
  <p class="age"><Info size={14} aria-hidden="true" /> {t('This sheet rates nothing. Your turnaround time stays your own entry in «Plan a ski tour».')}</p>
</section>

<style>
  .tb h3.grp { margin: var(--sp-3) 0 var(--sp-1); font-size: var(--fs-label); font-weight: 700; color: var(--ink-2); }
  .glance { list-style: none; margin: 0 0 var(--sp-2); padding: 0; display: grid; gap: var(--sp-1); }
  .glance li { display: flex; gap: 8px; align-items: flex-start; padding: 6px 10px; border-radius: var(--r-3, 12px); background: var(--paper-2); font-size: var(--fs-small); }
  .glance li :global(svg) { flex: none; margin-top: 3px; }
  .glance li.alert { background: var(--warn-soft); }
  .glance li.alert :global(svg) { color: var(--warn); }
  details.row { border-top: 1px solid var(--line); }
  details.row :global(summary small) { display: block; color: var(--ink-3); font-weight: 400; margin: 0; }
  details.row > :global(*:not(summary)) { margin-inline: 0; }
  .tl { list-style: none; margin: 0 0 var(--sp-2); padding: 0; display: grid; }
  .tl li { display: flex; justify-content: space-between; gap: 12px; padding: 6px 0; border-bottom: 1px solid var(--line); flex-wrap: wrap; }
  .tl li:last-child { border: 0; }
  .tl .val { color: var(--ink-2); text-align: right; overflow-wrap: break-word; }
  .tl small { color: var(--ink-3); }
  .tl b { overflow-wrap: break-word; }
  .age { margin: 0 0 var(--sp-2); color: var(--ink-3); font-size: var(--fs-small); }
  .age :global(svg) { vertical-align: -2px; }
  .lnk { margin: 0 0 var(--sp-2); }
  .reg { display: grid; gap: 4px; margin: var(--sp-2) 0; font-size: var(--fs-small); color: var(--ink-2); }
  .reg select { min-height: var(--tap); font: inherit; border: 1px solid var(--line); border-radius: var(--r-3, 12px); background: var(--card); color: var(--ink); padding: 0 var(--sp-2); }
  .quote { border-inline-start: 3px solid var(--line); padding-inline-start: var(--sp-3); margin: var(--sp-2) 0; display: grid; gap: var(--sp-2); }
  .quote p { margin: 0; white-space: pre-line; overflow-wrap: break-word; }
  .zones { list-style: none; margin: var(--sp-2) 0; padding: 0; display: grid; gap: var(--sp-3); }
  .zones p { margin: 4px 0 0; overflow-wrap: break-word; }
  .zones small { color: var(--ink-3); }
  .sub { margin: var(--sp-2) 0; display: grid; gap: var(--sp-1); }
  .sub h4 { margin: 0; font-size: var(--fs-label); display: flex; gap: 6px; align-items: center; }
  .calls { list-style: none; margin: var(--sp-2) 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--sp-2); }
</style>
