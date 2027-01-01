<script>
  import KlappZeile from '../lib/ui/KlappZeile.svelte';
  /**
   * Paket Y «Wetter-Kern» (#/wetter, #/wetter?trip=<id>; Noah 20.10.2026 «1-5a», «1-8 alle», «1a»): one page
   * for the weather of one place (home, a trip's start, or a place you search), from the one core
   * (wetter/kern.js). Everything is a suggestion:
   * - Heute: the day in one line, warnings (thunder, storm, ice, heat, fog, snow), Föhn or Bise,
   *   «Heute lieber Zug?» and the next good hour outside;
   * - Bestes Wetterfenster (1a): the best day and start time for a ride of 2–8 hours in the next 7 days;
   * - Regenradar: the Landi radar (Noah «unbedingt überall»), opened in a new tab, and MeteoSwiss;
   * - Orte vergleichen (extra 1), Klimawerte weit voraus (extra 2), Prognose gegen Wirklichkeit (extra 6);
   * - Meine Webcams (extra 7): add, rename, order with arrows and drag, delete with Undo; on this device only.
   */
  import { liveQuery } from 'dexie';
  import { CloudRain, CloudSun, Wind, TriangleAlert, Train, Sun, ExternalLink, Search, X, Plus, Camera, Mountain, Snowflake, CalendarDays, Target, Moon, Waves, Copy, ChevronRight } from '@lucide/svelte';
  import WindVane from '../lib/wetter/WindVane.svelte'; // «Windfahne beim Wetter» (Paket D, Idee 15)
  import PageHead from '../lib/ui/PageHead.svelte';
  import { db } from '../lib/db.js';
  import { HOME_PLACE } from '../lib/know.js';
  import { localDay } from '../lib/localday.js';
  import { searchPlace } from '../lib/weather.js';
  import { compass } from '../lib/toursky.js';
  import { loadCore, hoursBetween, dayLine, warningsOf, bestWindows, packHints, darkAfter, foehnBise, trainInstead, outdoorOk, localDate, atLocal, costWord, COST_WORD, WARN_TEXT, LANDI_RADAR, METEOSWISS, SRF_WEBCAMS } from '../lib/wetter/kern.js';
  import { degRange } from '../lib/wetter/grad.js';
  import { loadClimate, climateFor } from '../lib/wetter/klima.js';
  import { SAID_KEY, noteSaid, hits } from '../lib/wetter/treffer.js';
  import WebcamList from '../lib/wetter/WebcamList.svelte';
  import FeelCard from '../lib/wetter/FeelCard.svelte';
  import HomeFeelCard from '../lib/wetter/HomeFeelCard.svelte'; // Einzelidee Heute 1: how the forecast felt at home
  import LakeChip from '../lib/lake/LakeChip.svelte';
  import LakeCard from '../lib/lake/LakeCard.svelte';
  import AirCard from '../lib/air/AirCard.svelte';
  import Regen24 from '../lib/wetter/Regen24.svelte'; // «Regen 24 h» (Noah 04.11.2026 «2a»)
  import LinkRow from '../lib/ui/LinkRow.svelte';
  import FensterBox from '../lib/wetter/FensterBox.svelte'; // Fenster für Landi-Radar und SRF-Webcams (Noah 04.11.2026 «1a», «3a»)
  import { thunderSpans } from '../lib/wetter/gewitter.js'; // «Gewitter-Hinweis mit Uhrzeit» (Noah 04.11.2026 «5 alle»)
  import Licht from '../lib/wetter/Licht.svelte'; // «Licht für die Fahrt» (Noah 04.11.2026 «5 alle»)
  import { roadState } from '../lib/wetter/strasse.js'; // Wetter-Ausbau F: the road after rain
  import { windowFacts, windowText } from '../lib/wetter/teilen.js'; // Wetter-Ausbau H: the best window as a text for the group
  import { shortPlace } from '../lib/wetter/ort.js';
  import { loadRain15 } from '../lib/wetter/regen15.js';
  import { rainStory } from '../lib/wetter/regenzeit.js'; // Wetterseite aufräumen: ONE rain start time for the whole page
  import KurzAntwort from '../lib/wetter/KurzAntwort.svelte'; // Wetterseite aufräumen: the short answer at the top
  import Regen3h from '../lib/wetter/Regen3h.svelte'; // Wetter-Ausbau B (Noah 22.11.2026): rain in 15-minute steps
  import NextHours from '../lib/wetter/NextHours.svelte'; // Ziel 6 «Die nächsten Stunden» (Noah 27.10.2026 «4a»)
  import SchneeBlock from '../lib/wetter/SchneeBlock.svelte'; // «Schneefallgrenze» (Noah 04.11.2026)
  import NebelBlock from '../lib/wetter/NebelBlock.svelte'; // «Nebelgrenze» (Noah 05.11.2026)
  import HoeheBlock from '../lib/wetter/HoeheBlock.svelte'; // «Temperaturen nach Höhe» (Noah 05.11.2026)
  import NachtBlock from '../lib/wetter/NachtBlock.svelte'; // «Nachttemperatur» (Noah 06.11.2026)
  import HomePlaceSheet from '../lib/ich/HomePlaceSheet.svelte';
  import ZurTour from '../lib/wetter/ZurTour.svelte'; // UI-Prüfung T3 «Für deine Tour»
  import WarnZeile from '../lib/wetter/WarnZeile.svelte'; // Noah «5a» 29.12.2026: Wetterwarnung und Lawinenstufe als eine ruhige Zeile
  import DarausFolgt from '../lib/wetter/DarausFolgt.svelte'; // Navigationstest 13.12.2026, Vorschlag 10: what the weather asks of you, with the way on
  import { upcomingTrip, comingUp } from '../lib/wetter/zurtour.js';
  import { t, num, locale } from '../lib/i18n.svelte.js';

  const homeQ = liveQuery(() => db.settings.get(HOME_PLACE));
  const tripsQ = liveQuery(() => db.trips.toArray());
  const saidQ = liveQuery(() => db.meta.get(SAID_KEY));

  const params = $derived(new URLSearchParams(location.hash.split('?')[1] ?? ''));
  // Noah 01.11.2026 «2a»: a choice at the top (home place or the next tour); null = what the address says
  let sel = $state(null);
  const tripId = $derived(sel === 'home' ? null : (sel ?? params.get('trip')));
  const trip = $derived(tripId ? ($tripsQ ?? []).find((x) => x.id === tripId) ?? null : null);
  const tripPlace = (x) => x?.place ?? x?.route?.start ?? null;
  const today0 = localDay();
  // the next planned tour that has a place of its own or a route start
  const nextTrip = $derived(
    [...($tripsQ ?? [])]
      .filter((x) => !x.skipped && !x.finished && x.status !== 'done' && (x.startDate ?? '') >= today0 && Number.isFinite(Number(tripPlace(x)?.lat)))
      .sort((a, b) => a.startDate.localeCompare(b.startDate))[0] ?? null,
  );
  // UI-Prüfung T3 (Noah 07.11.2026 «5b»): the card «Für deine Tour»: the trip of the address (#/wetter?trip=…) while it is still to
  // come, else the next planned trip (it does not need a place: without one the weather of the home place is shown)
  const forTrip = $derived(trip && comingUp(trip, today0) ? trip : upcomingTrip($tripsQ ?? [], today0));
  let picked = $state(null); // a searched place
  let homeSheet = $state(false);
  const place = $derived.by(() => {
    if (picked) return picked;
    const s = tripPlace(trip);
    if (s && Number.isFinite(Number(s.lat))) return { lat: Number(s.lat), lon: Number(s.lon), name: s.name || trip.title || '' };
    return $homeQ?.value ?? null;
  });

  let core = $state(null);
  let busy = $state(false);
  let err = $state('');
  let now = $state(Date.now());
  async function load(force = false) {
    if (!place) return;
    busy = true;
    err = '';
    try {
      core = await loadCore(db, place, { force });
      if (!core) err = navigator.onLine === false ? t('Offline: no weather kept for this place yet.') : t('The weather service did not answer. Try again in a moment.');
      else if (!picked && !trip) {
        const kept = (await db.meta.get(SAID_KEY))?.value ?? {};
        await db.meta.put({ key: SAID_KEY, value: noteSaid(kept, core, Date.now()) });
      }
    } finally {
      busy = false;
      now = Date.now();
    }
  }
  let lastKey = '';
  $effect(() => {
    const k = place ? `${place.lat},${place.lon}` : '';
    if (k && k !== lastKey) {
      lastKey = k;
      load();
    }
  });

  const off = $derived(core?.offset ?? 0);
  const today = $derived(core ? localDate(now, off) : '');
  const rest = $derived(core ? hoursBetween(core, now - 36e5, atLocal(today, 24, off)) : []);
  const line = $derived(dayLine(rest));
  // the rain of the next hours in quarters (kept 10 minutes; Regen3h asks the same), for the one rain story of the page
  let quarters = $state(null);
  $effect(() => {
    const pl = place;
    now;
    if (!pl) return void (quarters = null);
    loadRain15(db, pl).then((r) => (quarters = r?.rows ?? null)).catch(() => {});
  });
  const story = $derived(core ? rainStory(core, quarters, now) : null);
  const hintKeys = $derived(packHints(rest).map((h) => h.key));
  const warns = $derived(warningsOf(rest).filter((w) => w.kind !== 'thunder')); // thunderstorms: the spans below, with times
  const storms = $derived(core ? thunderSpans(core, now) : []);
  const stormText = (x) => t(x.day === 'today' ? 'Thunderstorms possible today, {from} to {to}.' : x.day === 'tomorrow' ? 'Thunderstorms possible tomorrow, {from} to {to}.' : 'Thunderstorms possible later, {from} to {to}.', { from: hm(x.from), to: hm(x.to) });
  const road = $derived(core ? roadState(core, now) : null);
  const fb = $derived(foehnBise(rest));
  const train = $derived(core ? trainInstead(core, today) : null);
  const outside = $derived(core ? outdoorOk(core, now) : null);

  // «Wetter neu» PR 2 (Noah 04.11.2026 «5 alle»): four parts instead of one long page. The part comes from the address
  // (#/wetter?tab=radar), else «Jetzt» (Noah 04.11.2026 «3b»: the page does not remember the part).
  const TABS = ['jetzt', 'radar', 'planen', 'rueckblick'];
  const TAB_LABEL = { jetzt: 'Now|wxtab', radar: 'Radar', planen: 'Plan|wxtab', rueckblick: 'Look back|wxtab' };
  let tabSel = $state(null);
  const tab = $derived(tabSel ?? (TABS.includes(params.get('tab')) ? params.get('tab') : 'jetzt'));
  const pick = (k) => (tabSel = k);

  const DURS = [2, 4, 6, 8];
  let dur = $state(4);
  const windows = $derived(core ? bestWindows(core, { durH: dur, days: 7, now }) : { days: [], best: null });
  // Wetter-Ausbau H (Noah 22.11.2026 «a»): the best window as one line for the group; only copied, nothing is sent
  const shareText = $derived(windowText(windowFacts(windows.best), { day: wd, hm, num, compass: (d) => t(compass(d)), t }));
  let copied = $state(false);
  async function copyWindow() {
    try {
      await navigator.clipboard.writeText(shareText);
      copied = true;
      setTimeout(() => (copied = false), 2500);
    } catch {
      copied = false; // the text stands under the button: it can be selected by hand
    }
  }

  const hm = (ms) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  const wd = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'numeric' });
  const warnText = (w) => t(WARN_TEXT[w.kind], { at: hm(w.at), v: num(w.value) });
  const asOf = $derived(core?.at ? new Date(core.at).toLocaleString(locale(), { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '');

  /* ---------- the place ---------- */
  let q = $state('');
  let found = $state([]);
  let searching = $state(false);
  let searchHint = $state(''); // Tote Knöpfe (Klick-Rundgang 22.10.2026): «Suchen» with an empty field says why

  // «Suche mit Sprache» (Noah 21.10.2026): «Wetter Chur» in the top search opens #/wetter?place=Chur
  let placeAsked = '';
  $effect(() => {
    const p = params.get('place');
    if (!p || p === placeAsked) return;
    placeAsked = p;
    searchPlace(p)
      .then((f) => {
        if (f?.[0]) picked = f[0];
      })
      .catch(() => {});
  });
  async function search(e) {
    e?.preventDefault();
    if (!q.trim()) return (searchHint = t('Type a place first, e.g. Bern or Andermatt.'));
    searchHint = '';
    searching = true;
    try {
      found = await searchPlace(q);
      if (!found.length) searchHint = navigator.onLine === false ? t('You are offline right now. Search again once you are online.') : t('No place found. Check the spelling.');
    } catch {
      found = [];
    } finally {
      searching = false;
    }
  }

  /* ---------- compare places (extra 1) ---------- */
  let cmp = $state([]); // [{ name, lat, lon, best, line }]
  let cq = $state('');
  let cBusy = $state(false);
  async function addCompare(e) {
    e?.preventDefault();
    if (cq.trim().length < 2 || cmp.length >= 3) return;
    cBusy = true;
    try {
      const [p] = await searchPlace(cq);
      if (p) {
        const c = await loadCore(db, p);
        const w = c ? bestWindows(c, { durH: dur, days: 7 }) : null;
        cmp = [...cmp, { ...p, best: w?.best ?? null }];
        cq = '';
      }
    } catch {
      /* the search did not answer: nothing added */
    } finally {
      cBusy = false;
    }
  }

  /* ---------- climate far ahead (extra 2) ---------- */
  let farDate = $state('');
  let clim = $state(null);
  let cErr = $state('');
  async function climate() {
    if (!place || !farDate) return;
    cErr = '';
    try {
      clim = climateFor(await loadClimate(db, place), farDate);
      if (!clim) cErr = t('No values found for this day.');
    } catch {
      clim = null;
      cErr = t('The weather archive did not answer. Try again in a moment.');
    }
  }

  const hitList = $derived(hits($saidQ?.value ?? {}).slice(0, 5));
</script>

<section class="wx" data-page="wetter">
  <PageHead title={t('Weather')} text={t('The weather for riding: today, the best time, the rain radar and your webcams.')} />

  <div class="wx-chips wx-tabs" role="tablist" aria-label={t('Parts of the weather page')} data-wx-tabs>
    {#each TABS as k (k)}
      <button type="button" class="wx-chip" role="tab" id="wx-tab-{k}" aria-selected={tab === k} onclick={() => pick(k)} data-wx-tab={k}>{t(TAB_LABEL[k])}</button>
    {/each}
  </div>

  {#if tab === 'jetzt'}
  {#if core}<KurzAntwort {story} {line} hints={hintKeys} {hm} />{/if}
  <!-- Wetterseite kürzer (Noah «3a» 29.12.2026): the choice of the place stands right under the short answer, before the tour card, because it decides what both show -->
  <div class="card wx-place">
    <!-- Wetter-Seite klarer: the choice «Wohnort / Nächste Tour» shows only when there is a choice (two or more places) -->
    {#if $homeQ?.value && nextTrip}
      <div class="wx-chips" role="group" aria-label={t('Weather for')} data-wx-pick>
        {#if $homeQ?.value}<button type="button" class="wx-chip" aria-pressed={!picked && !trip} onclick={() => ((picked = null), (found = []), (sel = 'home'))} data-wx-pick-home>{t('Home place|wx')}</button>{/if}
        {#if nextTrip}<button type="button" class="wx-chip" aria-pressed={!picked && trip?.id === nextTrip.id} onclick={() => ((picked = null), (found = []), (sel = nextTrip.id))} data-wx-pick-next>{t('Next tour: {name}', { name: nextTrip.title })}</button>{/if}
      </div>
    {/if}
    <p class="wx-where"><b>{shortPlace(place?.name) || t('No place yet')}</b>{#if asOf}<small>{t('As of {at}', { at: asOf })}{core?.old ? ` · ${t('older than 3 hours')}` : ''}</small>{/if}
      {#if !picked && !trip}<button type="button" class="btn sm wx-where-act" onclick={() => (homeSheet = true)} data-wx-home>{$homeQ?.value ? t('Change your home place') : t('Set your home place')}</button>{/if}
    </p>
    <form class="wx-search" onsubmit={search}>
      <input class="inp" type="search" bind:value={q} oninput={() => (searchHint = '')} placeholder={t('Another place')} aria-label={t('Another place')} data-wx-q />
      <button type="submit" class="btn sm" disabled={searching}><Search size={16} aria-hidden="true" />{t('Search')}</button>
      {#if picked}<button type="button" class="btn sm" onclick={() => ((picked = null), (found = []))}>{t('Back to home')}</button>{/if}
    </form>
    {#if searchHint}<p class="rc-note" role="status" data-wx-hint>{searchHint}</p>{/if}
    {#if found.length}
      <ul class="wx-found">
        {#each found as p, i (i)}<li><button type="button" class="btn sm" onclick={() => ((picked = p), (found = []), (q = ''))}>{p.name}<small>{p.detail}</small></button></li>{/each}
      </ul>
    {/if}
    {#if !place}<p class="rc-note">{t('Set your home place, or search a place above.')}</p>{/if}
  </div>
  <ZurTour trip={forTrip} fallback={$homeQ?.value ?? null} onplan={() => pick('planen')} />
  {/if}

  {#if tab !== 'jetzt'}
    <p class="wx-where wx-where-line" data-wx-where><b>{shortPlace(place?.name) || t('No place yet')}</b><button type="button" class="btn sm" onclick={() => pick('jetzt')} data-wx-change-place>{t('Change place')}</button></p>
  {/if}

  {#if err}<p class="rc-warn" role="status" data-wx-error>{err}</p>{/if}
  {#if busy && !core}<p class="rc-note">{t('Loading…')}</p>{/if}

  {#if tab === 'jetzt'}
  {#if core}
    <!-- today -->
    <section class="card wx-sec" aria-labelledby="wx-today" data-wx-today>
      <h2 id="wx-today" class="wx-h">{t('Today')}</h2>
      {#if line}
        <p class="wx-line">
          {#if line.windMax != null}<span><WindVane dir={line.dir} kmh={line.windMax} size={26} />{line.dir != null ? t('{kmh} km/h from the {dir}', { kmh: num(line.windMax), dir: t(compass(line.dir)) }) : t('{kmh} km/h', { kmh: num(line.windMax) })}</span>{/if}
        </p>
      {/if}
      {#each storms as x (x.from)}<p class="wx-warn" data-wx-warn="thunder" data-wx-thunder={x.day}><TriangleAlert size={16} aria-hidden="true" />{stormText(x)}{#if x.rainP != null}{' '}{t('Rain chance up to {p} %.', { p: num(Math.round(x.rainP)) })}{/if}</p>{/each}
      {#each warns as w (w.kind)}<p class="wx-warn" data-wx-warn={w.kind}><TriangleAlert size={16} aria-hidden="true" />{warnText(w)}</p>{/each}
      <WarnZeile />
      {#if fb}<p class="wx-note" data-wx-fb={fb}><Wind size={16} aria-hidden="true" />{fb === 'foehn' ? t('Föhn: strong, dry wind from the south. Gusty in the valleys.') : t('Bise: cold wind from the north-east. It feels colder than the number.')}</p>{/if}
      {#if train}<p class="wx-note" data-wx-train><Train size={16} aria-hidden="true" />{t('Today rather the train? On the way to and from work: {why}.', { why: train.why.map((k) => t(k === 'rain' ? 'heavy rain' : k === 'thunder' ? 'thunderstorms' : k === 'storm' ? 'storm gusts' : 'ice')).join(', ') })} <a href="https://www.sbb.ch/" target="_blank" rel="noopener noreferrer">SBB</a></p>{/if}
      {#if outside}<p class="wx-note" data-wx-outside><Sun size={16} aria-hidden="true" />{outside.now ? t('Good for outside now ({temp} °C).', { temp: num(outside.temp) }) : t('Good for outside from {at} ({temp} °C).', { at: hm(outside.at), temp: num(outside.temp) })}</p>{/if}
      {#if road}<p class="wx-note" data-wx-road={road.kind}><Waves size={16} aria-hidden="true" />{road.kind === 'raining' ? t('It rains now: the road is wet.') : road.kind === 'wet' ? (road.until ? t('Road still wet, dry again around {at}.', { at: hm(road.until) }) : t('Road stays wet: too cold to dry.')) : t('Road dry again since about {at}.', { at: hm(road.since) })}</p>{/if}
      <LinkRow pills fill>
        <a class="btn btn-link" href={LANDI_RADAR} target="_blank" rel="noopener noreferrer" data-landi><CloudRain size={16} aria-hidden="true" />{t('Landi rain radar')}<ExternalLink size={14} aria-hidden="true" /></a>
        <a class="btn btn-link" href={METEOSWISS} target="_blank" rel="noopener noreferrer">{t('MeteoSwiss')}<ExternalLink size={14} aria-hidden="true" /></a>
        <a class="btn btn-link" href="#/me/hinweise">{t('Warnings, avalanches, passes')}</a>
      </LinkRow>
    </section>

    <DarausFolgt {core} {now} trip={forTrip} />

    <!-- Wetterseite kürzer (Noah «1a» 29.12.2026): the rain of the next 3 hours and the models of the next hours are ONE card -->
    <section class="card wx-sec wx-soon" aria-labelledby="wx-soon" data-wx-soon>
      <h2 id="wx-soon" class="wx-h"><CloudSun size={20} aria-hidden="true" />{t('The next hours')}</h2>
      <Regen3h bare {place} {now} onradar={() => pick('radar')} />
      <NextHours bare {place} />
    </section>

    <!-- Wetter-Seite klarer (Noah 04.12.2026): the snow limit, the fog limit and the temperatures by height moved out of «Today» to here, under the hours -->
    <section class="card wx-sec" aria-labelledby="wx-up" data-wx-up>
      <h2 id="wx-up" class="wx-h"><Snowflake size={20} aria-hidden="true" />{t('Snow, fog and height')}</h2>
      <SchneeBlock {core} {now} />
      <NebelBlock {core} {now} />
      <HoeheBlock {place} {now} />
    </section>

    <NachtBlock {core} {now} />
  {/if}
  <!-- «Aktiv neu» (Noah 22.10.2026, spec): the lake temperature, ozone and pollen moved here from the Aktiv start -->
  <Licht {core} {now} />
  <LakeCard headingLevel={2} />
  <!-- Wetterseite aufräumen (Noah 23.11.2026): pollen and ozone are closed until you want them -->
  <details class="card wx-fold" data-wx-air-fold>
    <KlappZeile>{t('Ozone and pollen')}</KlappZeile>
    <AirCard headingLevel={3} bare />
  </details>
  {/if}

  {#if tab === 'radar'}
  <!-- Noah 04.11.2026 «1a 2a 3a 4b»: the rain strip and two windows at the bottom, next to the webcams -->
  <Regen24 {core} {now} />
  <FensterBox id="landi" title={t('Landi rain radar')} url={LANDI_RADAR} why={t('Where the rain is now and when it comes, for the next hours.')} />
  <FensterBox id="srf" title={t('SRF Meteo webcams')} url={SRF_WEBCAMS} why={t('Live pictures of many places in Switzerland.')} />

  <!-- extra 7: my webcams -->
  <section class="card wx-sec" aria-labelledby="wx-cams" data-wx-cams>
    <h2 id="wx-cams" class="wx-h"><Camera size={20} aria-hidden="true" />{t('My webcams')}</h2>
    <WebcamList />
  </section>
  {/if}

  {#if tab === 'planen'}
  {#if core}
    <!-- 1a: the best weather window -->
    <section class="card wx-sec" aria-labelledby="wx-best" data-wx-best>
      <h2 id="wx-best" class="wx-h"><Target size={20} aria-hidden="true" />{t('Best time for a ride')}</h2>
      <div class="wx-chips" role="group" aria-label={t('How long you ride')}>
        {#each DURS as d (d)}<button type="button" class="wx-chip" aria-pressed={dur === d} onclick={() => (dur = d)} data-wx-dur={d}>{t('{n} h', { n: d })}</button>{/each}
      </div>
      {#if windows.best}
        <p class="wx-bestline" data-wx-bestline>{t('Best: {day}, {from}–{to}', { day: wd(windows.best.date), from: hm(windows.best.start), to: hm(windows.best.end) })}{#if windows.best.line}{' '}· {degRange(windows.best.line.tmin, windows.best.line.tmax, num)}{/if} · {t(COST_WORD[costWord(windows.best.cost)])}</p>
        {#if darkAfter(core, windows.best.end)}<p class="wx-note" data-wx-best-dark><Moon size={16} aria-hidden="true" />{t('Back {n} min after sunset: lights on.', { n: num(darkAfter(core, windows.best.end)) })}</p>{/if}
        <div class="rc-acts"><button type="button" class="btn sm" onclick={copyWindow} data-wx-share><Copy size={16} aria-hidden="true" />{copied ? t('Copied') : t('Share this window (copy the text)')}</button></div>
        <!-- Wetterseite kürzer (Noah «4a» 29.12.2026): the best window stands ONCE (the line above); the list below holds the other days, and the text to copy is no longer printed a second time -->
        {#if windows.days.some((d) => d !== windows.best)}
        <ul class="wx-days" aria-label={t('Other days|wx')}>
          {#each windows.days.filter((d) => d !== windows.best) as d (d.date)}
            <li data-wx-day={costWord(d.cost)}>
              <b>{wd(d.date)}</b>
              <span>{hm(d.start)}–{hm(d.end)}</span>
              <span class="wx-word w-{costWord(d.cost)}">{t(COST_WORD[costWord(d.cost)])}</span>
              <small>{d.line ? `${degRange(d.line.tmin, d.line.tmax, num)} · ${d.line.rainFrom ? t('rain') : t('dry')}${d.line.windMax ? ` · ${num(d.line.windMax)} km/h` : ''}` : ''}{d.warnings.length ? ` · ${d.warnings.map((w) => t(w.kind === 'thunder' ? 'thunderstorms' : w.kind)).join(', ')}` : ''}</small>
            </li>
          {/each}
        </ul>
        {/if}
        <p class="rc-src">{t('From the forecast: rain counts most, then thunderstorms, storm and ice, then wind, cold, heat and the dark. A guide, not a promise.')}</p>
      {:else}
        <p class="rc-note">{t('No full window in the next days.')}</p>
      {/if}
    </section>

    <!-- extra 1: compare places -->
    <section class="card wx-sec" aria-labelledby="wx-cmp" data-wx-compare>
      <h2 id="wx-cmp" class="wx-h">{t('Compare places')}</h2>
      <p class="rc-note">{t('Where is the weather best for your ride? Add up to 3 places.')}</p>
      <form class="wx-search" onsubmit={addCompare}>
        <input class="inp" type="search" bind:value={cq} placeholder={t('Place|wx')} aria-label={t('Place to compare')} disabled={cmp.length >= 3} data-wx-cmpq />
        <button type="submit" class="btn sm" disabled={cBusy || cmp.length >= 3}><Plus size={16} aria-hidden="true" />{t('Add')}</button>
      </form>
      {#if cmp.length}
        <ul class="wx-days">
          {#if windows.best}<li><b>{place?.name || t('Here')}</b><span>{wd(windows.best.date)} {hm(windows.best.start)}</span><span class="wx-word w-{costWord(windows.best.cost)}">{t(COST_WORD[costWord(windows.best.cost)])}</span></li>{/if}
          {#each cmp as c, i (i)}
            <li data-wx-cmp-row>
              <b>{c.name}</b>
              <span>{c.best ? `${wd(c.best.date)} ${hm(c.best.start)}` : '–'}</span>
              {#if c.best}<span class="wx-word w-{costWord(c.best.cost)}">{t(COST_WORD[costWord(c.best.cost)])}</span>{/if}
              <button type="button" class="wx-x" aria-label={t('Remove {name}', { name: c.name })} onclick={() => (cmp = cmp.filter((_, k) => k !== i))}><X size={16} aria-hidden="true" /></button>
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  {/if}
  {#if place}
    <!-- extra 2: climate far ahead -->
    <section class="card wx-sec" aria-labelledby="wx-clim" data-wx-climate>
      <h2 id="wx-clim" class="wx-h"><CalendarDays size={20} aria-hidden="true" />{t('Far ahead: the usual weather')}</h2>
      <p class="rc-note">{t('For a day more than 16 days away: how it was on these days in the last 10 years.')}</p>
      <div class="wx-search">
        <input class="inp" type="date" bind:value={farDate} aria-label={t('Day')} data-wx-fardate />
        <button type="button" class="btn sm" onclick={climate} disabled={!farDate}>{t('Show')}</button>
      </div>
      {#if clim}<p class="wx-line" data-wx-clim><span>{t('usually {min}–{max} °C', { min: num(clim.tmin), max: num(clim.tmax) })}</span><span>{t('rain on {p} % of the days', { p: num(Math.round(clim.rainShare * 100)) })}</span><span>{t('wind up to {kmh} km/h', { kmh: num(clim.windMax) })}</span></p>{/if}
      {#if cErr}<p class="rc-warn">{cErr}</p>{/if}
    </section>
  {/if}
  {/if}

  {#if tab === 'rueckblick'}
  {#if hitList.length}
    <!-- extra 6: forecast against what came -->
    <section class="card wx-sec" aria-labelledby="wx-hits" data-wx-hits>
      <h2 id="wx-hits" class="wx-h">{t('Forecast against what came')}</h2>
      <ul class="wx-days">
        {#each hitList as h (h.date)}
          <li><b>{wd(h.date)}</b><span>{t('said {a} °C, came {b} °C', { a: num(h.said.tmax), b: num(h.had.tmax) })}</span><span class="wx-word" class:w-good={h.rainHit} class:w-poor={!h.rainHit}>{h.rainHit ? t('rain right') : t('rain wrong')}</span></li>
        {/each}
      </ul>
    </section>
  {/if}
  {#if core}
    <!-- Lernen (2a): how it felt, for next time -->
    <section class="card wx-sec" aria-labelledby="wx-feel" data-wx-feel>
      <h2 id="wx-feel" class="wx-h">{t('How was it outside?')}</h2>
      <FeelCard {core} />
      {#if !picked && !trip}<HomeFeelCard {core} />{/if}
    </section>
  {/if}
  {/if}

  <!-- «Wetter ausbauen» (Noah 22.11.2026 «a»): what usually comes next, one quiet line at the end of every part (never above the content) -->
  <p class="wx-next" data-wx-next={tab}>{t('Next:')}
    {#if tab === 'jetzt'}<button type="button" class="wx-nextlink" onclick={() => pick('planen')} data-wx-next-planen>{t('Plan a ride')}<ChevronRight size={14} aria-hidden="true" /></button> · <button type="button" class="wx-nextlink" onclick={() => pick('radar')} data-wx-next-radar>{t('Radar')}<ChevronRight size={14} aria-hidden="true" /></button> · <a href="#/pack" data-wx-next-pack>{t('Pack for the day')}<ChevronRight size={14} aria-hidden="true" /></a>
    {:else if tab === 'radar'}<button type="button" class="wx-nextlink" onclick={() => pick('planen')} data-wx-next-planen>{t('Plan a ride')}<ChevronRight size={14} aria-hidden="true" /></button> · <a href="#/ride">{t('On the way')}<ChevronRight size={14} aria-hidden="true" /></a>
    {:else if tab === 'planen'}<a href="#/neuland" data-wx-next-neuland>{t('New ground to ride into')}<ChevronRight size={14} aria-hidden="true" /></a> · <a href="#/pack">{t('Pack for the day')}<ChevronRight size={14} aria-hidden="true" /></a>
    {:else}<a href="#/heatmap" data-wx-next-heatmap>{t('Heatmap')}<ChevronRight size={14} aria-hidden="true" /></a> · <a href="#/auswerten/woche">{t('Week in review')}<ChevronRight size={14} aria-hidden="true" /></a>{/if}
  </p>

  <p class="rc-src"><Mountain size={14} aria-hidden="true" /> {t('Weather from Open-Meteo (free, open data). Avalanches: the SLF bulletin, shown as it is; the app never rates the danger itself.')}</p>
</section>

{#if homeSheet}<HomePlaceSheet current={$homeQ?.value ?? null} onclose={() => (homeSheet = false)} />{/if}

<style>
  .wx-next { margin: 14px 0 6px; font-size: var(--fs-small); color: var(--ink-2); display: flex; flex-wrap: wrap; gap: 4px 6px; align-items: center; }
  .wx-next a, .wx-nextlink { display: inline-flex; align-items: center; gap: 2px; color: var(--ink); text-decoration: underline; font: inherit; background: none; border: 0; padding: 4px 0; min-height: 32px; cursor: pointer; }
  .wx {
    display: grid;
    gap: 12px;
  }
  .wx-place,
  .wx-sec {
    padding: 12px;
    display: grid;
    gap: 8px;
  }
  .wx-where {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 10px;
    align-items: baseline;
  }
  .wx-where-line {
    align-items: center;
    justify-content: space-between;
  }
  .wx-where small {
    color: var(--ink-2);
  }
  .wx-where-act {
    margin-left: auto;
  }
  .wx-search {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .wx-search .inp {
    flex: 1;
    min-width: 0;
  }
  .wx-found {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .wx-found small {
    margin-left: 6px;
    color: var(--ink-2);
  }
  .wx-fold {
    padding: 0 12px;
  }
  .wx-soon > :global(.nh) {
    border-top: 1px solid var(--line);
    padding-top: 12px;
  }
  .wx-h {
    margin: 0;
    font-size: var(--fs-sub);
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .wx-line {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
  }
  .wx-line span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .wx-warn,
  .wx-note {
    margin: 0;
    display: flex;
    gap: 6px;
    align-items: flex-start;
    overflow-wrap: break-word;
  }
  .wx-warn {
    color: var(--bad);
  }
  .wx-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  /* the four parts stay in one row on a narrow phone (Noah «5a» 29.12.2026: «Radar» is shorter; on a narrow screen the chips sit closer) */
  @media (max-width: 360px) {
    .wx-tabs {
      gap: 4px;
    }
    .wx-tabs .wx-chip {
      min-width: 0;
      padding-inline: 8px;
    }
  }
  .wx-chip {
    min-height: var(--tap);
    min-width: 56px;
    padding: 8px 12px;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-body) var(--font-body);
    cursor: pointer;
  }
  .wx-chip[aria-pressed='true'],
  .wx-chip[aria-selected='true'] {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
  }
  .wx-bestline {
    margin: 0;
    font-weight: 600;
  }
  .wx-days {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 4px;
  }
  .wx-days li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    padding: 6px 8px;
    border-radius: 8px;
  }
  .wx-days li.best {
    background: var(--accent-soft);
  }
  .wx-days small {
    flex-basis: 100%;
    color: var(--ink-2);
  }
  .wx-word {
    font-size: var(--fs-small);
    padding: 1px 8px;
    border-radius: 999px;
    background: var(--paper-2);
  }
  .w-good {
    background: var(--ok-soft);
    color: var(--ok);
  }
  .w-ok {
    background: var(--info-soft);
  }
  .w-poor {
    background: var(--warn-soft);
    color: var(--warn);
  }
  .w-bad {
    background: var(--bad-soft);
    color: var(--bad);
  }
  .wx-x {
    margin-left: auto;
    border: 0;
    background: none;
    color: var(--ink-2);
    min-width: 44px;
    min-height: var(--tap);
    cursor: pointer;
  }
</style>
