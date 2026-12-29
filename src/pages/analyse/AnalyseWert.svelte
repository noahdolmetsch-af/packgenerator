<script>
  import KlappZeile from '../../lib/ui/KlappZeile.svelte';
  /**
   * «Analyse» M6 (Noah 27.10.2026 «alle Mockups 1:1»): the page of one value, #/auswerten/analyse/<key>.
   * For every value of the Analyse list (Fitbit, Strava, body, «Wi gaht's?», every Aktiv activity): day,
   * week, month, 3 months, year or everything, back in time with ‹ ›; four boxes (mean or total, lowest,
   * highest, your typical range); the course with your typical range, trips as bands, the 7-day mean, up to
   * two more values as layers and the year before; per weekday; the days, newest first. A tap on a point
   * shows that day with every value. Only to look at, nothing is rated. Rules in lib/analyse/detail.js.
   */
  import { ChevronLeft, ChevronRight, X } from '@lucide/svelte';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import Seg from '../../lib/ui/Seg.svelte';
  import { herkunft } from '../../lib/nav/herkunft.svelte.js';
  import { backOf } from '../../lib/nav/herkunft.js';
  import SourceLine from '../../lib/ui/SourceLine.svelte';
  import Empty from '../../lib/ui/Empty.svelte';
  import Help from '../../lib/ui/Help.svelte';
  import { analyseData } from '../../lib/analyse/data.svelte.js';
  import { analyseGroups, itemsByKey, detailHref } from '../../lib/analyse/catalog.js';
  import { valueText, unitText, axisOf } from '../../lib/analyse/format.js';
  import { LABEL_MAX } from '../../lib/charts/axis.js';
  import GridLines from '../../lib/charts/GridLines.svelte';
  import YTicks from '../../lib/charts/YTicks.svelte';
  import { RANGES, DEFAULT_RANGE, windowOf, bucketsOf, statsOf, mean7, weekdays, weekdayExtremes, tripBands, yearBefore, firstDay } from '../../lib/analyse/detail.js';
  import { addDays } from '../../lib/analyse.js';
  import { LOAD_WEIGHTS } from '../../lib/analyse/own.js';
  import { lastExample, FIXED_EXAMPLE, loadExample } from '../../lib/analyse/rechnung.js';
  import { tripRows, RIDES_HREF } from '../../lib/analyse/tourliste.js';
  import { db } from '../../lib/db.js';
  import { dailyLimit } from '../../lib/analyse/wochenbalken.js';
  import { sumBand } from '../../lib/analyse/ueblich.js';
  import { doneOn, doneText } from '../../lib/analyse/tagdavor.js';
  import { topDays, whatText } from '../../lib/analyse/hoechste.js';
  import { BAND_DAYS, bandOf, bandWith, runsOutside, hasSignals } from '../../lib/analyse/signals.js';
  import FitbitStand from '../../lib/health/FitbitStand.svelte';
  import { health } from '../../lib/health/client.svelte.js';
  import { fitbitStand } from '../../lib/health/emptyline.js';
  import { localDay } from '../../lib/localday.js';
  import { tripEnd } from '../../lib/tripstate.js';
  import { actName } from '../../lib/flow/ui.svelte.js';
  import { t, num, locale } from '../../lib/i18n.svelte.js';
  import { contractOf, coverageOf, PER_TEXT, SOURCE_TEXT, MIN as USUAL_MIN } from '../../lib/auswerten/kennzahlen.js';
  import { WORD } from '../../lib/auswerten/heute.js'; // «aus n Tagen in 12 Monaten»: the proof next to the usual range (Noah «1a» 16.12.2026)

  let { key, range: asked = null } = $props(); // asked: a period from a link (valueHref), wins once

  const LS = 'pg.analyse.wert';
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(LS) ?? '{}') ?? {};
    } catch {
      return {};
    }
  })();
  // svelte-ignore state_referenced_locally
  const mine = saved[key] ?? {};
  // svelte-ignore state_referenced_locally
  let range = $state(asked ?? (RANGES.some((r) => r.key === mine.range) ? mine.range : DEFAULT_RANGE));
  let back = $state(0);
  let layers = $state(Array.isArray(mine.layers) ? mine.layers.slice(0, 2) : []);
  let prevYear = $state(mine.prevYear === true);
  let picked = $state(null);
  let allDays = $state(false);
  let allTours = $state(false);
  $effect(() => {
    try {
      const all = JSON.parse(localStorage.getItem(LS) ?? '{}') ?? {};
      all[key] = { range, layers, prevYear };
      localStorage.setItem(LS, JSON.stringify(all));
    } catch {
      /* a private window: only for now */
    }
  });

  const data = analyseData({ from: () => addDays(data.today, -800) });
  const today = data.today;
  const groups = $derived(analyseGroups({ table: data.table, weights: data.weights, ctx: data.ctx, acts: data.acts, log: data.log, ownKeys: data.ownKeys }));
  const byKey = $derived(itemsByKey(groups));
  const item = $derived(byKey.get(key) ?? null);
  const COLORS = { heart: 'var(--pz6)', sleep: 'var(--l3)', move: 'var(--pz3)', sports: 'var(--pz5)', body: 'var(--l4)', felt: 'var(--pz4)', aktiv: 'var(--l1)', garmin: 'var(--ink-3)' };
  const LAYER_COLORS = ['var(--l3)', 'var(--l4)'];
  const color = $derived(COLORS[item?.group] ?? 'var(--hi)');
  const layerItems = $derived(layers.map((k) => byKey.get(k)).filter((x) => x && !x.later && x.key !== key));

  // the first day the app has anything (for «Alles»)
  const first = $derived.by(() => {
    if (!item?.get) return null;
    const keys = [...data.table.keys(), ...data.log.map((e) => e.day)].filter((d) => typeof d === 'string').sort();
    if (!keys.length) return null;
    const days = windowOf('all', today, 0, keys[0]).days;
    return firstDay(days, item.get);
  });
  const win = $derived(windowOf(range, today, back, first));
  const isDay = $derived(range === 'd');
  const hours = $derived(isDay && item?.hoursOf ? item.hoursOf(win.to) : null);
  const get = (it) => (d) => (it?.get ? it.get(d) : null);
  // on «T» with hours: the boxes count the hours of that day (lowest and highest name the hour)
  const HOURS = Array.from({ length: 24 }, (_, i) => String(i));
  const st = $derived(item?.get ? (hours ? statsOf(HOURS, (h) => hours[Number(h)], !!item.sum) : statsOf(win.days, item.get, !!item.sum)) : null);
  const when = (d) => (hours ? `${d.padStart(2, '0')}:00` : dfmt(d, { day: 'numeric', month: 'short' }));
  // «deine übliche Spanne» (Noah «4a» 16.12.2026, one «üblich» everywhere): the middle half of the 12 months before today,
  // the same rule and the same numbers as «Übliche Spanne» on Stand (bandOf → auswerten/normal.js; under 30 days no box)
  const typWith = $derived(item?.get && !item.sum && !hours ? bandWith(windowOf('y', addDays(today, -1)).days, item.get) : null);
  const typical = $derived(typWith ? [typWith.lo, typWith.hi] : null);
  // «Datenvertrag» (P0 Soll-Ist, Noah «3b» 16.12.2026): what the value is and how many days of the 12 months have one, in the
  // source line and under «Wie wird gerechnet?» (auswerten/kennzahlen.js)
  const contract = $derived(contractOf(item));
  const cov = $derived(item?.get && contract ? coverageOf(windowOf('y', addDays(today, -1)).days, item.get, { sum: !!item.sum }) : null);
  const covNote = $derived(cov?.n ? (item.sum ? t('on {n} days in 12 months|vertrag', { n: num(cov.n) }) : t('measured on {n} of {of} days|vertrag', { n: num(cov.n), of: num(cov.of) })) : '');
  const covText = $derived.by(() => {
    if (!cov) return '';
    if (!cov.n) return t('No value in the last 12 months.|vertrag');
    const parts = [t('{n} of {of} days in the last 12 months.|vertrag', { n: num(cov.n), of: num(cov.of) })];
    if (cov.status === 'old') parts.push(t('No new value since {day}.|vertrag', { day: dfmt(cov.last, { day: 'numeric', month: 'long' }) }));
    if (cov.status === 'few') parts.push(t('Too few days for your usual range yet (from {n} days).|vertrag', { n: num(USUAL_MIN) }));
    if (!item.sum && cov.longest) parts.push(t('{n} days without a value, the longest gap {len} days ({from} to {to}).|vertrag', { n: num(cov.gaps), len: num(cov.longest.len), from: dfmt(cov.longest.from, { day: 'numeric', month: 'short' }), to: dfmt(cov.longest.to, { day: 'numeric', month: 'short' }) }));
    else if (!item.sum) parts.push(t('No gaps.|vertrag'));
    return parts.join(' ');
  });
  // Idea B: values that add up (cardio load, minutes) show one bar per week from 3 months on (90 day bars are hard to read); the days stay behind a tap
  const maxDaily = $derived(dailyLimit(!!item?.sum));
  const pts = $derived(item?.get ? (hours ? hours.map((v, i) => ({ key: `${i}`, v, days: [win.to] })) : bucketsOf(win.days, item.get, !!item.sum, maxDaily)) : []);
  // Idea C: values that add up have no typical range as a box, but the chart can show where your days or weeks usually lie
  // (the middle half of the last 12 months like everywhere, Noah «4a» 16.12.2026; per week when the bars are weeks)
  const perWeek = $derived(!hours && pts.length > 0 && pts.length < win.days.length);
  const typBand = $derived.by(() => {
    if (!item?.sum || !item.get || hours || isDay) return null;
    return sumBand(windowOf('y', today).days, item.get, perWeek);
  });
  const typShown = $derived(typical ?? typBand);
  const avg7 = $derived(item?.sum || hours ? [] : mean7(pts));
  const layerPts = $derived(layerItems.map((it) => (hours ? [] : bucketsOf(win.days, it.get, !!it.sum, maxDaily))));
  const prevPts = $derived(prevYear && item?.get && !hours ? bucketsOf(yearBefore(win.days), item.get, !!item.sum, maxDaily) : []);
  const bands = $derived(hours ? [] : tripBands(data.trips, win.days, tripEnd).map((b) => ({ ...b, a: Math.floor(b.a / (pts.length < win.days.length ? 7 : 1)), b: Math.floor(b.b / (pts.length < win.days.length ? 7 : 1)) })));
  const bars = $derived(!!item?.sum || !!item?.bars);
  // «Zurück zu Heute» (UI-Prüfung A2, Noah «4a»): the page you came from, when it is not Auswerten itself
  const cameFrom = $derived.by(() => {
    const b = backOf(herkunft.from);
    return b ? { href: b.href, label: t(b.place) } : null;
  });
  // Idea A: the trips of the shown days, each with the mean of the value over its days (newest first)
  // trips with saved rides (only the distinct trip ids are read, not the rides): their row gets a second tip «Rides ›»
  let rideTrips = $state(new Set());
  $effect(() => {
    let live = true;
    db.rides.orderBy('tripId').uniqueKeys().then((ks) => live && (rideTrips = new Set(ks.filter((k) => k != null)))).catch(() => {});
    return () => (live = false);
  });
  const tours = $derived(hours || !item?.get ? [] : tripRows(data.trips, win.days, tripEnd, item.get, today));
  const weekPts = $derived(picked ? pts.find((p) => p.days.includes(picked)) : null);
  const weekly = $derived(!hours && pts.length > 0 && pts.length < win.days.length);

  // «Gesundheitssignale» (Noah 03.11.2026): your range of the last 12 months (Noah «1 a» 29.11.2026, one rule) up to the last day shown, and the runs of 3 days or more outside it
  const sig = $derived.by(() => {
    if (!hasSignals(item) || hours || isDay) return null;
    const base = windowOf('all', win.to, 0, addDays(win.to, -(BAND_DAYS - 1))).days;
    const band = bandOf(base, item.get);
    return { band, runs: runsOutside(win.days, item.get, band) };
  });

  // the scales (Noah «genaue Werte»): round, labelled steps; bars from 0, lines near their values; a layer
  // has its own axis on the right
  const axis = $derived(axisOf(item, [...pts.map((p) => p.v), ...prevPts.map((p) => p.v), ...(typShown ?? [])], num, { zero: bars }));
  const sc = $derived(axis.sc);
  const laxes = $derived(layerPts.map((lp, i) => axisOf(layerItems[i], lp.map((p) => p.v), num, { zero: !!layerItems[i]?.sum })));
  const lsc = $derived(laxes.map((a) => a.sc));
  const W = 1000;
  const H = 260;
  const xOf = (i, n) => (n > 1 ? 20 + (i / (n - 1)) * (W - 40) : W / 2);
  const yOf = (v, s) => H - 16 - ((v - s.lo) / (s.hi - s.lo || 1)) * (H - 40);
  const path = (list, s, k = 'v') => {
    let d = '';
    let open = false;
    list.forEach((p, i) => {
      const v = typeof p === 'number' || p == null ? p : p[k];
      if (v == null) {
        open = false;
        return;
      }
      d += `${open ? 'L' : 'M'}${xOf(i, list.length).toFixed(1)} ${yOf(v, s).toFixed(1)}`;
      open = true;
    });
    return d;
  };
  const barW = $derived(Math.max(2, (W - 40) / Math.max(pts.length, 1) - 2));

  function tap(e) {
    if (!pts.length) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const i = Math.max(0, Math.min(pts.length - 1, Math.round(((x - 20) / (W - 40)) * (pts.length - 1))));
    picked = pts[i]?.days?.at(-1) ?? null;
  }
  function key2(e, i) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      picked = pts[i]?.days?.at(-1) ?? null;
    }
  }

  // texts
  const dfmt = (d, o) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', ...o });
  const dayText = (d) => dfmt(d, { weekday: 'short', day: 'numeric', month: 'short' });
  // a bar of a week (Idea B): «6. – 12. Okt.»
  const weekText = (p) => `${dfmt(p.days[0], { day: 'numeric', month: 'short' })} – ${dfmt(p.days.at(-1), { day: 'numeric', month: 'short' })}`;
  const pointText = (p, d) => (weekly && p?.days?.length > 1 ? weekText(p) : dayText(d));
  const rangeText = $derived.by(() => {
    if (isDay) return dfmt(win.to, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
    const a = new Date(`${win.from}T12:00:00Z`);
    const b = new Date(`${win.to}T12:00:00Z`);
    if (range === 'w' || range === 'm') return `${dfmt(win.from, { day: 'numeric', month: 'short' })} – ${dfmt(win.to, { day: 'numeric', month: 'short', year: 'numeric' })}`;
    if (a.getUTCFullYear() === b.getUTCFullYear()) return `${dfmt(win.from, { month: 'short' })} – ${dfmt(win.to, { month: 'short', year: 'numeric' })}`;
    return `${dfmt(win.from, { month: 'short', year: 'numeric' })} – ${dfmt(win.to, { month: 'short', year: 'numeric' })}`;
  });
  const WD = $derived(Array.from({ length: 7 }, (_, i) => dfmt(addDays('2026-10-05', i), { weekday: 'short' })));
  const WD_LONG = $derived(Array.from({ length: 7 }, (_, i) => dfmt(addDays('2026-10-05', i), { weekday: 'long' })));
  const RANGE_NAMES = { d: 'D|range', w: 'W|range', m: 'M|range', m3: '3 M|range', y: 'Y|range', all: 'All|range' };
  const rangeOpts = $derived(RANGES.map((r) => ({ key: r.key, name: t(RANGE_NAMES[r.key]) })));
  const v = (x, val) => valueText(x, val, num);
  const tripOn = (d) => data.trips.find((tr) => tr.startDate && tr.startDate <= d && (tripEnd(tr) ?? tr.startDate) >= d);
  // «Quelle einmal» (UI-Prüfung A2, Noah «3a»): the source, its last fetch and the way to it in one line under the title; a failed fetch keeps its button
  const fstand = $derived(item?.src === 'fitbit' ? fitbitStand(health) : null);
  const standText = $derived.by(() => {
    if (!fstand?.at) return '';
    const d = new Date(fstand.at);
    const hm = d.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
    return t('As of {time}', { time: localDay(d) === localDay() ? hm : `${d.toLocaleDateString(locale(), { weekday: 'short' })} ${hm}` });
  });
  const SRC_TEXT = {
    fitbit: 'Fitbit · from your watch via Google.',
    strava: 'Strava · from your activities.',
    body: 'Your own entries and what the app counts.',
    check: "Your answers in «Wi gaht's?».",
    aktiv: 'Your ticks in Aktiv.',
  };
  const wdList = $derived(item?.get && !isDay ? weekdays(win.days, item.get) : []);
  const wdTop = $derived(Math.max(...wdList.map((x) => x.v ?? 0), 0) || 1);
  // the bars start a bit under the lowest weekday, so the differences show (for sums too: they are means per weekday)
  const wdLo = $derived.by(() => {
    const vals = wdList.filter((x) => x.v != null).map((x) => x.v);
    if (!vals.length) return 0;
    const lo = Math.min(...vals), hi = Math.max(...vals);
    return hi > lo ? lo - (hi - lo) * 0.7 : lo * 0.9;
  });
  const ext = $derived(weekdayExtremes(wdList));
  let plotW = $state(0);
  const bandLabels = $derived.by(() => {
    const out = []; let right = -1e9;
    for (const b of bands) {
      const x = 56 + (plotW - 56 - (layerItems[0] ? 62 : 0)) * (xOf(b.a, pts.length) / W);
      const w = b.name.length * 6.4 + 12;
      if (x >= right + 6 && x + w < plotW) { out.push({ ...b, x }); right = x + w; }
    }
    return out;
  });
  // the rows of «Tage»: newest first, the first layer next to it, and what you did the day before
  const rows = $derived(item?.get ? [...win.days].reverse().map((d) => ({ d, v: item.get(d), l: layerItems[0]?.get(d) ?? null })).filter((r) => r.v != null) : []);
  const names = $derived(new Map(data.acts.map((a) => [a.id, actName(a)])));
  // what was recorded on a day, from every source: Fitbit workouts, your ticks in Aktiv, Strava rides (Idea F)
  const doneBy = (day, max = 2) => {
    const ticked = [...new Set(data.log.filter((e) => e.day === day).map((e) => names.get(e.actId)).filter(Boolean))];
    const rides = (data.table.get(day)?.acts ?? []).map((a) => a.sportName ?? a.type).filter(Boolean);
    const workouts = data.table.get(day)?.fit?.exercises ?? [];
    return doneOn({ ticked, rides, workouts }, max);
  };
  // Idea E: the three highest days of the range, each with what was recorded on it (trip, workout, ride, ticks)
  const topList = $derived(item?.get && !isDay && !hours ? topDays(win.days, item.get, 3).map((r) => ({ ...r, what: whatText(tripOn(r.day) ? (tripOn(r.day).title ?? tripOn(r.day).name) : '', doneText(doneBy(r.day))) })) : []);
  const dayBefore = (d) => doneText(doneBy(addDays(d, -1))) || null;
  // every value of the picked day, grouped (D6 short)
  const dayAll = $derived(
    picked
      ? groups
          .map((g) => ({ ...g, items: g.items.filter((it) => !it.later && it.get).map((it) => ({ ...it, value: it.get(picked) })).filter((it) => it.value != null) }))
          .filter((g) => g.items.length)
      : [],
  );
  // suggestions for a layer: sleep, the activity ticked most often, bike km
  const suggest = $derived.by(() => {
    const counts = new Map();
    for (const e of data.log) if (e.day >= win.from && e.day <= win.to) counts.set(e.actId, (counts.get(e.actId) ?? 0) + 1);
    const topAct = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    return ['sleep', topAct ? `act:${topAct}` : null, 'km:bike'].filter((k) => k && k !== key && byKey.has(k) && !layers.includes(k)).slice(0, 3);
  });
  // F04 (robot test 1.11.2026): two suggestions can share a name (the activity «Velo» and the bike km): «(km)» tells them apart
  const chipName = (k) => {
    const it = byKey.get(k);
    return suggest.some((o) => o !== k && byKey.get(o)?.name === it.name) && it.unit === 'km' ? `${it.name} (km)` : it.name;
  };
  const addLayer = (k) => {
    if (!k || layers.includes(k) || k === key) return;
    layers = [...layers, k].slice(-2);
  };
  const dropLayer = (k) => (layers = layers.filter((x) => x !== k));
  let pick = $state('');

  // Idea D: «How is it calculated?» for the cardio load, with the newest day of the range that has zone minutes as the example
  const ZONE_NAMES = { light: 'light|loadzone', mod: 'moderate|loadzone', vig: 'hard|loadzone', peak: 'peak|loadzone' };
  const calcOf = (ex) => ex.parts.map((p) => t('{min} min {zone} ×{f}|analyse', { min: num(p.min), zone: t(ZONE_NAMES[p.zone]), f: p.weight })).join(' + ') + ` = ${t('{n} points|analyse', { n: num(ex.total) })}`;
  const example = $derived(key === 'cardioLoad' ? lastExample(win.days, (d) => data.table.get(d)?.fit?.hrZones) : null);
  const exampleText = $derived(example ? t('Example, {day}: {sum}|analyse', { day: dayText(example.day), sum: calcOf(example) }) : t('For example: {sum}|analyse', { sum: calcOf(loadExample(FIXED_EXAMPLE)) }));
</script>

{#if data.loading}
  <p class="hint" role="status">{t('Loading …')}</p>
{:else if !item}
  <Empty text={t('This value is not there (any more).')} action={{ label: t('Back to Analyse'), href: '#/auswerten/analyse' }} />
{:else}
  <div class="wv" style="--c: {color}" data-detail={key}>
    <header>
      <Crumb path={[{ href: '#/auswerten', label: t('Analysis|place') }, { href: '#/auswerten/analyse', label: t('Analyse|page') }]} here={item.name} back={cameFrom} />
      <PageHead title={item.name} sub={`${item.how ?? t(SRC_TEXT[item.src] ?? SRC_TEXT.body)} ${t('Only to look at.|analyse')}`} />
      <SourceLine src={item.src} stand={standText} note={covNote} data-source={item.src} />
      {#if fstand?.failed}<FitbitStand />{/if}
      {#if key === 'cardioLoad'}
        <!-- the technical words of this page, explained behind a «?» (Noah 08.11.2026 «1-3 ok», suggestion 3) -->
        <div class="words" data-words>
          <span>{t('What do «points», «hard» and «peak» mean?|analyse')}</span>
          <Help label={t('points, hard and peak|analyse')}>
            <p>{t('Points: your watch counts the minutes your pulse spent in each zone. Each minute gives points, more in a higher zone. More points means more work for your heart that day. It is not a grade.|analyse')}</p>
            <p>{t('Zones are pulse ranges of your watch: light (easy), moderate (brisk), hard (strenuous, talking gets difficult) and peak (close to your limit, only for a short time). Light counts ×1, moderate ×2, hard ×3, peak ×4.|analyse')}</p>
          </Help>
        </div>
      {/if}
    </header>

    {#if item.later}
      <Empty text={item.later === 'garmin' ? t('Garmin does not give this out') : t('Google does not give this out; the app will count its own')} />
    {:else}
      <section class="card top" aria-label={t('Range|analyse')}>
        <div class="bar">
          <Seg options={rangeOpts} value={range} onchange={(r) => ((range = r), (back = 0), (picked = null))} label={t('Range|analyse')} full={false} />
          {#if range !== 'all'}
            <div class="pager">
              <button type="button" class="nav" aria-label={t('Earlier|analyse')} data-back onclick={() => ((back += 1), (picked = null))}><ChevronLeft size={20} aria-hidden="true" /></button>
              <b data-range-text>{rangeText}</b>
              <button type="button" class="nav" aria-label={t('Later|analyse')} data-fwd disabled={back === 0} onclick={() => ((back = Math.max(0, back - 1)), (picked = null))}><ChevronRight size={20} aria-hidden="true" /></button>
            </div>
          {/if}
        </div>
        <div class="boxes">
          <div class="box" data-box="avg"><b class="num">{v(item, item.sum ? st?.total : st?.avg)}{#if unitText(item)}<small> {unitText(item)}</small>{/if}</b><span>{item.sum ? t('total|analyse') : t('average|analyse')}</span></div>
          <div class="box" data-box="lo"><b class="num">{v(item, st?.lo?.v)}</b><span>{st?.lo ? t('lowest ({day})|analyse', { day: when(st.lo.day) }) : t('lowest|analyse')}</span></div>
          <div class="box" data-box="hi">
            <b class="num">{v(item, st?.hi?.v)}</b>
            <span>{st?.hi ? (!hours && tripOn(st.hi.day) ? t('highest ({day})|analyse', { day: (tripOn(st.hi.day).title ?? tripOn(st.hi.day).name) }) : t('highest ({day})|analyse', { day: when(st.hi.day) })) : t('highest|analyse')}</span>
          </div>
          {#if typical}<div class="box" data-box="typ"><b class="num">{v(item, typical[0])}–{v(item, typical[1])}</b><span>{t('your typical range|analyse')}</span><small data-basis>{t(WORD.basis, { n: num(typWith.n) })}</small></div>{/if}
        </div>
      </section>

      <section class="card chart" aria-labelledby="wv-course">
        <div class="ch">
          <h2 id="wv-course">{hours ? t('Over the day|analyse') : t('Course|analyse')}</h2>
          <small>{hours ? t('per hour|analyse') : bars ? (weekly ? t('per week|analyse') : t('per day|analyse')) : t('points and 7-day mean|analyse')}</small>
        </div>
        {#if !hours}
          <div class="chips" role="group" aria-label={t('Layers|analyse')}>
            <span class="chip on main"><i class="dot" style="background:{color}"></i>{item.name}</span>
            {#each layerItems as l, i (l.key)}
              <span class="chip on" data-layer={l.key}><i class="dot" style="background:{LAYER_COLORS[i]}"></i>{l.name}<button type="button" class="x" aria-label={t('Remove {name}|analyse', { name: l.name })} onclick={() => dropLayer(l.key)}><X size={14} aria-hidden="true" /></button></span>
            {/each}
            {#if layers.length < 2}
              {#each suggest as k (k)}
                <button type="button" class="chip" data-suggest={k} onclick={() => addLayer(k)}>+ {chipName(k)}</button>
              {/each}
              <label class="chip sel">
                <span class="sr">{t('Add another value|analyse')}</span>
                <select bind:value={pick} onchange={() => (addLayer(pick), (pick = ''))} data-add-layer>
                  <option value="">+ {t('Value|analyse')}</option>
                  {#each groups as g (g.key)}
                    <optgroup label={g.name}>
                      {#each g.items.filter((x) => !x.later && x.key !== key && !layers.includes(x.key)) as x (x.key)}<option value={x.key}>{x.name}</option>{/each}
                    </optgroup>
                  {/each}
                </select>
              </label>
            {/if}
            <button type="button" class="chip" class:on={prevYear} aria-pressed={prevYear} data-prev-year onclick={() => (prevYear = !prevYear)}>{t('Year before alongside|analyse')}</button>
          </div>
        {/if}
        {#if !pts.some((p) => p.v != null)}
          <p class="hint" role="status">{isDay && !item.hoursOf ? t('One value per day: see the week or month for its course.|analyse') : t('No value in this range.|analyse')}</p>
        {:else}
          <div class="plot" bind:clientWidth={plotW}>
            <YTicks ticks={sc.ticks} y={(t) => yOf(t, sc)} h={H} text={axis.text} unit={unitText(item)} width={56} />
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
            <svg viewBox="0 0 {W} {H}" preserveAspectRatio="none" role="img" aria-label={t('Course of {name}|analyse', { name: item.name })} onclick={tap}>
              {#each bands as b, bi (bi)}
                <rect class="band" x={xOf(b.a, pts.length) - 4} width={Math.max(8, xOf(b.b, pts.length) - xOf(b.a, pts.length) + 8)} y="4" height={H - 20} />
              {/each}
              <GridLines ticks={sc.ticks} y={(x) => yOf(x, sc)} x1={0} x2={W} />
              {#if typShown}<rect class="typ" x="20" width={W - 40} y={yOf(typShown[1], sc)} height={Math.max(1, yOf(typShown[0], sc) - yOf(typShown[1], sc))} data-typ-band />{/if}
              {#if prevPts.length}<path class="prev" d={path(prevPts, sc)} vector-effect="non-scaling-stroke" />{/if}
              {#if bars}
                {#each pts as p, i (p.key)}
                  {#if p.v != null}<rect class="b" class:pk={picked && p.days.includes(picked)} x={xOf(i, pts.length) - barW / 2} width={barW} y={yOf(p.v, sc)} height={Math.max(1, H - 16 - yOf(p.v, sc))} rx="2" />{/if}
                {/each}
              {:else}
                <path class="ln" d={path(pts, sc)} vector-effect="non-scaling-stroke" />
                {#if avg7.length}<path class="m7" d={path(avg7, sc)} vector-effect="non-scaling-stroke" />{/if}
              {/if}
              {#each layerPts as lp, li (li)}
                <path class="lay" style="stroke:{LAYER_COLORS[li]}" d={path(lp, lsc[li])} vector-effect="non-scaling-stroke" />
              {/each}
              {#if picked}
                {@const i = pts.findIndex((p) => p.days.includes(picked))}
                {#if i >= 0}<line class="pick" x1={xOf(i, pts.length)} x2={xOf(i, pts.length)} y1="4" y2={H - 16} vector-effect="non-scaling-stroke" />{/if}
              {/if}
            </svg>
            {#if !layerItems.length && pts.filter((p) => p.v != null).length <= LABEL_MAX}
              {#each pts as p, i (p.key)}{#if p.v != null}<span class="vl num" style="left:calc(62px + (100% - 62px) * {xOf(i, pts.length) / W}); top:{(yOf(p.v, sc) / H) * 100}%" data-point-label>{v(item, p.v)}</span>{/if}{/each}
            {/if}
            {#if picked}
              {@const i = pts.findIndex((p) => p.days.includes(picked))}
              {#if i >= 0 && pts[i].v != null}<span class="pv num" class:end={xOf(i, pts.length) / W > 0.7} style="left:calc(62px + (100% - 62px) * {xOf(i, pts.length) / W})" data-picked-value>{pointText(pts[i], picked)}: <b>{v(item, pts[i].v)}{#if unitText(item)}&nbsp;{unitText(item)}{/if}</b></span>{/if}
            {/if}
            {#if layerItems[0] && laxes[0]}<YTicks ticks={lsc[0].ticks} y={(t) => yOf(t, lsc[0])} h={H} text={laxes[0].text} unit={unitText(layerItems[0])} side="right" color={LAYER_COLORS[0]} width={56} />{/if}
            {#each bandLabels as b, bi (bi)}<span class="bn" style="left:{b.x + 4}px">{b.name}</span>{/each}
          </div>
          <div class="xl" aria-hidden="true">
            {#if hours}<span>0</span><span>6</span><span>12</span><span>18</span><span>24 h</span>{:else}<span>{dfmt(win.from, { day: 'numeric', month: 'short' })}</span><span>{dfmt(win.days[Math.floor(win.days.length / 2)], { day: 'numeric', month: 'short' })}</span><span>{dfmt(win.to, { day: 'numeric', month: 'short' })}</span>{/if}
          </div>
          <ul class="legend">
            <li><i class="lsw" style="background:{color}"></i>{item.name}{#if layerItems.length}&nbsp;({t('left|axis')}){/if}</li>
            {#each layerItems as l, i (l.key)}<li><i class="lsw dash" style="border-color:{LAYER_COLORS[i]}"></i>{l.name}{#if i === 0}&nbsp;({t('right|axis')}){/if}</li>{/each}
            {#if typShown}<li><i class="lsw typ"></i>{typBand && !typical ? (perWeek ? t('your typical range per week|analyse') : t('your typical range per day|analyse')) : t('your typical range|analyse')}</li>{/if}
            {#if prevPts.length}<li><i class="lsw prev"></i>{t('year before|analyse')}</li>{/if}
            {#if bands.length}<li><i class="lsw band"></i>{t('{n} trips, names only where there is room|analyse', { n: bands.length })}</li>{/if}
          </ul>
          {#if typBand && !typical}<p class="hint" data-typ-note>{perWeek ? t('The grey band: where the middle half of your weeks in the last 12 months lay.|analyse') : t('The grey band: where the middle half of your days in the last 12 months lay.|analyse')}</p>{/if}
          {#if !hours}<p class="hint">{t('Tap a point: the day with all its values (sleep, training, ticks, mood).')}</p>{/if}
          <!-- the points as buttons for the keyboard -->
          <div class="sr">
            {#each pts as p, i (p.key)}{#if p.v != null}<button type="button" onkeydown={(e) => key2(e, i)} onclick={() => (picked = p.days.at(-1))}>{pointText(p, p.days.at(-1))}: {v(item, p.v)}</button>{/if}{/each}
          </div>
        {/if}
      </section>

      {#if tours.length}
        <section class="card tours" aria-labelledby="wv-tours" data-trip-list>
          <div class="ch"><h2 id="wv-tours">{t('Trips in this range|analyse')}</h2><small>{item.sum ? t('mean per day on the trip|analyse') : t('mean on the trip|analyse')}</small></div>
          <ul class="tl">
            {#each allTours ? tours : tours.slice(0, 5) as r (r.id ?? r.from)}
              <li class="tli">
                <svelte:element this={r.href ? 'a' : 'div'} class="trow" href={r.href ?? undefined} data-trip-row>
                  <span class="tn"><b>{r.name || t('Trip|analyse')}</b><small>{r.from === r.to ? dfmt(r.from, { day: 'numeric', month: 'short' }) : `${dfmt(r.from, { day: 'numeric', month: 'short' })} – ${dfmt(r.to, { day: 'numeric', month: 'short' })}`}</small></span>
                  <span class="tv num">{r.avg == null ? t('no value|analyse') : `Ø ${v(item, r.avg)}`}</span>
                </svelte:element>
                {#if r.href && rideTrips.has(r.id)}<a class="trides" href={RIDES_HREF} data-trip-rides aria-label={t('Rides of {trip}|analyse', { trip: r.name || t('Trip|analyse') })}>{t('Rides|analyse')} ›</a>{/if}
              </li>
            {/each}
          </ul>
          {#if tours.length > 5}<button type="button" class="lk more" data-all-tours onclick={() => (allTours = !allTours)}>{allTours ? t('Show fewer|analyse') : t('Show all {n} trips in this range|analyse', { n: tours.length })}</button>{/if}
        </section>
      {/if}

      {#if sig}
        <section class="card sig" aria-labelledby="wv-sig" data-signals>
          <div class="ch"><h2 id="wv-sig">{t('What stands out|signals')}</h2><small>{t('observation, no diagnosis|signals')}</small></div>
          {#if sig.band}
            <p class="sigband" data-sig-band>{t('Your range: {lo} to {hi}|signals', { lo: v(item, sig.band[0]), hi: `${v(item, sig.band[1])}${unitText(item) ? ` ${unitText(item)}` : ''}` })}</p>
            <p class="hint">{t('The middle half of your last 12 months, like on Stand.|signals')}</p>
            {#if sig.runs.length}
              <ul class="runs">
                {#each sig.runs as r (r.from)}
                  <li><button type="button" class="lk" data-sig-run={r.from} onclick={() => (picked = r.to)}>{r.side === 'above' ? t('{n} days in a row above your range|signals', { n: r.n }) : t('{n} days in a row below your range|signals', { n: r.n })}<small>{r.n === 1 ? dayText(r.from) : `${dfmt(r.from, { day: 'numeric', month: 'short' })} – ${dfmt(r.to, { day: 'numeric', month: 'short' })}`}</small></button></li>
                {/each}
              </ul>
            {:else}
              <p class="hint" data-sig-none>{t('Nothing stands out: no 3 days in a row outside your range.|signals')}</p>
            {/if}
          {:else}
            <p class="hint" data-sig-none>{t('Your range appears after 30 days with a value.|signals')}</p>
          {/if}
        </section>
      {/if}

      {#if contract && !hours}
        <section class="card calc" aria-labelledby="wv-calc">
          <details data-calc>
            <KlappZeile id="wv-calc">{t('How is it calculated?|analyse')}</KlappZeile>
            <dl class="vertrag" data-vertrag>
              <div><dt>{t('What|vertrag')}</dt><dd data-vertrag-what>{t(contract.what)}</dd></div>
              <div><dt>{t('Source|vertrag')}</dt><dd>{t(SOURCE_TEXT[item.src] ?? SOURCE_TEXT.body)}</dd></div>
              <div><dt>{t('Counted|vertrag')}</dt><dd>{t(PER_TEXT[contract.per])}{#if !item.sum}{' '}{t('Usual: the middle half of the last 12 months, from {n} days.|vertrag', { n: num(USUAL_MIN) })}{/if}</dd></div>
              <div><dt>{t('Day without a value|vertrag')}</dt><dd>{t('It does not count, never as 0.|vertrag')}</dd></div>
              <div><dt>{t('Counts twice?|vertrag')}</dt><dd data-vertrag-double>{t(contract.double)}</dd></div>
              {#if covText}<div><dt>{t('Days|vertrag')}</dt><dd data-vertrag-days>{covText}</dd></div>{/if}
            </dl>
            {#if key === 'cardioLoad'}
            <p class="hint">{t('Your watch measures how many minutes your pulse spent in each zone. A minute counts more the higher the zone:|analyse')}</p>
            <ul class="zw">
              {#each Object.entries(LOAD_WEIGHTS) as [z, f] (z)}<li><span>{t(ZONE_NAMES[z])}</span><b class="num">×{f}</b></li>{/each}
            </ul>
            <p class="ex" data-calc-example>{exampleText}</p>
            <p class="hint">{t('The points are only to look at, nothing is rated.|analyse')}</p>
            {/if}
          </details>
        </section>
      {/if}

      {#if picked}
        <section class="card dayall" aria-labelledby="wv-day" data-day={picked}>
          <div class="ch">
            <h2 id="wv-day">{dfmt(picked, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h2>
            <button type="button" class="nav" aria-label={t('Close')} onclick={() => (picked = null)}><X size={20} aria-hidden="true" /></button>
          </div>
          {#if tripOn(picked)}<p class="trip">{t('Trip|analyse')}: {tripOn(picked).title ?? tripOn(picked).name}</p>{/if}
          {#if weekly && weekPts}
            <div class="wkdays" role="group" aria-label={t('Days of this week|analyse')} data-week-days>
              {#each weekPts.days as d (d)}
                <button type="button" class="wkd" class:on={d === picked} aria-pressed={d === picked} data-week-day={d} onclick={() => (picked = d)}><small>{dfmt(d, { weekday: 'short' })}</small><b class="num">{item.get(d) == null ? '–' : v(item, item.get(d))}</b></button>
              {/each}
            </div>
          {/if}
          {#each dayAll as g (g.key)}
            <h3>{g.name}</h3>
            <ul class="vals">
              {#each g.items as x (x.key)}<li><a href={detailHref(x.key)}><span>{x.name}</span><b class="num">{v(x, x.value)}{#if unitText(x)}<small> {unitText(x)}</small>{/if}</b></a></li>{/each}
            </ul>
          {:else}
            <p class="hint">{t('No values on this day.|analyse')}</p>
          {/each}
          <div class="dnav">
            <button type="button" class="btn" onclick={() => (picked = addDays(picked, -1))}><ChevronLeft size={16} aria-hidden="true" />{t('Day before|analyse')}</button>
            <button type="button" class="btn" disabled={picked >= today} onclick={() => (picked = addDays(picked, 1))}>{t('Next day|analyse')}<ChevronRight size={16} aria-hidden="true" /></button>
          </div>
        </section>
      {/if}

      {#if topList.length > 1}
        <section class="card top3" aria-labelledby="wv-top" data-top-days>
          <div class="ch"><h2 id="wv-top">{t('Highest days|analyse')}</h2><small>{t('with what was recorded|analyse')}</small></div>
          <ol class="tp">
            {#each topList as r (r.day)}
              <li><button type="button" class="tprow" data-top-day={r.day} onclick={() => (picked = r.day)}><span class="tn"><b>{dayText(r.day)}</b><small>{r.what || t('nothing recorded|analyse')}</small></span><span class="tv num">{v(item, r.v)}{#if unitText(item)}<small> {unitText(item)}</small>{/if}</span></button></li>
            {/each}
          </ol>
        </section>
      {/if}

      {#if !isDay}
        <div class="two">
          <section class="card wd" aria-labelledby="wv-wd">
            <div class="ch"><h2 id="wv-wd">{t('Per weekday|analyse')}</h2><small>{t('average|analyse')}</small></div>
            <div class="wdbars" aria-hidden="true">
              {#each wdList as x (x.wd)}
                <div class="wdc"><b class="wvl num">{x.v == null ? '' : v(item, x.v)}</b><div class="barbox"><i style="height:{x.v == null ? 0 : Math.max(4, ((x.v - wdLo) / (wdTop - wdLo || 1)) * 100)}%"></i></div><span>{WD[x.wd]}</span></div>
              {/each}
            </div>
            <p class="hint">{t('The bars start a little under the lowest value, the numbers above them are exact.|analyse')}</p>
            {#if ext}<p class="hint" data-wd-note>{t('Highest on {hi}, lowest on {lo}.|analyse', { hi: WD_LONG[ext.hi], lo: WD_LONG[ext.lo] })}</p>{/if}
          </section>
          <section class="card days" aria-labelledby="wv-days">
            <div class="ch"><h2 id="wv-days">{t('Days|analyse')}</h2><small>{t('newest first|analyse')}</small></div>
            <table>
              <thead><tr><th>{t('Day|analyse')}</th><th class="n">{item.name}</th>{#if layerItems[0]}<th class="n">{layerItems[0].name}</th>{/if}<th class="n">{t('Done the day before|analyse')}</th></tr></thead>
              <tbody>
                {#each allDays ? rows : rows.slice(0, 7) as r (r.d)}
                  <tr><td><button type="button" class="lk" onclick={() => (picked = r.d)}>{dayText(r.d)}</button></td><td class="n num"><b>{v(item, r.v)}</b></td>{#if layerItems[0]}<td class="n num">{v(layerItems[0], r.l)}</td>{/if}<td class="n sm">{dayBefore(r.d) ?? t('nothing recorded|analyse')}</td></tr>
                {/each}
              </tbody>
            </table>
            {#if rows.length > 7}<button type="button" class="lk more" data-all-days onclick={() => (allDays = !allDays)}>{allDays ? t('Show fewer|analyse') : t('Show all {n} days|analyse', { n: rows.length })}</button>{/if}
          </section>
        </div>
      {/if}
      {#if item.old}<p class="hint"><a href={item.old}>{item.tick ? t('Also in «Sports year»|analyse') : t('Also in the older view|analyse')}</a></p>{/if}
    {/if}
  </div>
{/if}

<style>
  .wv {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .wv section {
    min-width: 0;
  }
  .words {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 10px 16px;
  }
  .pager {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .nav {
    display: inline-grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 1px solid var(--line);
    border-radius: 50%;
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
  }
  .nav:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .boxes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 8px;
    margin-top: 12px;
  }
  .box {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--paper-2);
  }
  .box b {
    font-size: var(--fs-sub);
  }
  .box b small {
    margin-left: 3px;
    font-weight: 400;
  }
  .box small,
  .box span {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ch {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .ch h2 {
    margin: 0;
    font-size: var(--fs-section); font-weight: 700;
  }
  .ch small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 10px 0;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 4px 12px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .chip.on {
    border-color: var(--c);
    background: var(--paper-2);
    color: var(--ink);
    font-weight: 600;
  }
  .chip.main {
    cursor: default;
  }
  .chip .x {
    display: inline-grid;
    place-items: center;
    margin: 0 -6px 0 0;
    padding: 2px;
    border: 0;
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  /* Etappe 6 (E6-003): the list of all values is long; the chip keeps to the page width (320 px) and the select to the chip */
  .chip.sel {
    max-width: 100%;
    min-width: 0;
  }
  .chip.sel { flex: none; display: inline-flex; width: fit-content; }
  .chip.sel select {
    width: 7.5em;
    max-width: 100%;
    min-width: 0;
    text-overflow: ellipsis;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  @media (pointer: coarse) {
    .chip {
      min-height: var(--tap);
    }
  }
  .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
  }
  .plot {
    position: relative;
    display: flex;
    gap: 6px;
  }
  .plot svg {
    flex: 1;
    min-width: 0;
    width: 100%;
    height: 240px;
    cursor: crosshair;
  }
  .vl {
    position: absolute;
    transform: translate(-50%, -140%);
    color: var(--ink-2);
    font-size: var(--fs-label);
    white-space: nowrap;
    pointer-events: none;
  }
  .pv {
    position: absolute;
    top: 0;
    transform: translateX(6px);
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--paper);
    border: 1px solid var(--line);
    font-size: var(--fs-small);
    white-space: nowrap;
    pointer-events: none;
  }
  .pv.end {
    transform: translateX(calc(-100% - 6px));
  }
  .bn {
    position: absolute;
    top: 2px;
    transform: translateX(4px);
    color: var(--ink-2);
    font-size: var(--fs-label);
    /* E6: a long name (a bike called like a sentence) stays inside the chart, it must not widen the page.
       Notentest 30.11.2026 (C): it wraps to a second line instead of ending in «…» */
    max-width: 45%;
    white-space: normal;
    overflow-wrap: break-word;
    line-height: 1.25;
  }
  .band {
    fill: var(--pz4);
    fill-opacity: 0.16;
  }
  .typ {
    fill: var(--ink-3);
    fill-opacity: 0.1;
  }
  .ln {
    fill: none;
    stroke: var(--c);
    stroke-width: 1.5;
    stroke-opacity: 0.55;
  }
  .m7 {
    fill: none;
    stroke: var(--c);
    stroke-width: 3;
    stroke-linejoin: round;
  }
  .lay {
    fill: none;
    stroke-width: 2.5;
    stroke-dasharray: 6 5;
  }
  .prev {
    fill: none;
    stroke: var(--ink-3);
    stroke-width: 2;
    stroke-opacity: 0.5;
  }
  .b {
    fill: var(--c);
    fill-opacity: 0.75;
  }
  .b.pk {
    fill-opacity: 1;
  }
  .pick {
    stroke: var(--ink);
    stroke-width: 1.5;
  }
  .xl {
    display: flex;
    justify-content: space-between;
    padding: 0 0 0 62px;
    color: var(--ink-3);
    font-size: var(--fs-label);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .legend li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .lsw {
    width: 16px;
    height: 3px;
    border-radius: 2px;
  }
  .lsw.dash {
    height: 0;
    border-top: 3px dashed;
    background: none;
  }
  .lsw.typ {
    height: 10px;
    background: var(--ink-3);
    opacity: 0.2;
  }
  .lsw.prev {
    background: var(--ink-3);
    opacity: 0.5;
  }
  .lsw.band {
    height: 10px;
    background: var(--pz4);
    opacity: 0.35;
  }
  .hint a {
    display: inline-block;
    padding-block: 13px; /* F03: a 44 px tap area, the layout stays (negative margin) */
    margin-block: -13px;
  }
  .hint {
    margin: 8px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .two {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 16px;
    align-items: start;
  }
  .wdbars {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    height: 150px;
    margin-top: 12px;
  }
  .wdc {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    gap: 4px;
    height: 100%;
  }
  .barbox { width: 100%; height: 96px; display: flex; align-items: flex-end; }
  .wvl { font-size: var(--fs-label); color: var(--ink-2); font-weight: 600; min-height: 16px; }
  .wdc i {
    width: 100%;
    border-radius: 4px 4px 0 0;
    background: var(--c);
    opacity: 0.4;
  }
  .wdc span {
    color: var(--ink-3);
    font-size: var(--fs-label);
  }
  table {
    width: 100%;
    margin-top: 8px;
    border-collapse: collapse;
    font-size: var(--fs-small);
  }
  th,
  td {
    padding: 7px 4px;
    border-bottom: 1px solid var(--line);
    text-align: left;
  }
  th {
    color: var(--ink-3);
    font-weight: 500;
  }
  .n {
    text-align: right;
  }
  td.sm {
    color: var(--ink-2);
  }
  .lk {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: underline;
    text-decoration-color: var(--line);
    cursor: pointer;
  }
  .lk.more {
    margin-top: 8px;
    color: var(--ink-2);
  }
  .sigband {
    margin: 10px 0 0;
    font-weight: 600;
  }
  .runs {
    display: grid;
    gap: 2px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
  }
  .runs .lk {
    min-height: var(--tap);
    text-align: left;
  }
  .runs small {
    display: block;
    color: var(--ink-3);
  }
  .sig .ch {
    flex-wrap: wrap;
  }
  .sig .src {
    margin-top: 12px;
  }
  .dayall h3 {
    margin: 12px 0 4px;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .vals {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 4px 16px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .vals a {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding: 6px 0;
    border-bottom: 1px solid var(--line);
    color: var(--ink);
    text-decoration: none;
  }
  .vals small {
    color: var(--ink-3);
  }
  .trip {
    margin: 6px 0 0;
    color: var(--ink-2);
  }
  .vertrag {
    display: grid;
    gap: var(--sp-2);
    margin: var(--sp-2) 0 0;
  }
  .vertrag div {
    display: grid;
    grid-template-columns: minmax(90px, 30%) 1fr;
    gap: var(--sp-3);
  }
  .vertrag dt {
    color: var(--ink-3);
  }
  .vertrag dd {
    margin: 0;
  }
  .zw {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 8px 0;
    padding: 0;
    list-style: none;
  }
  .zw li {
    display: inline-flex;
    gap: 8px;
    padding: 4px 12px;
    border-radius: 999px;
    background: var(--paper-2);
    font-size: var(--fs-small);
  }
  .ex {
    margin: 8px 0 0;
    font-weight: 600;
  }
  .tl {
    display: grid;
    gap: 2px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
  }
  .tli {
    display: flex;
    align-items: center;
    gap: 10px;
    border-bottom: 1px solid var(--line);
  }
  .tli .trow {
    flex: 1;
    min-width: 0;
    border-bottom: 0;
  }
  .trides {
    flex: none;
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 6px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    text-decoration: underline;
    text-decoration-color: var(--line);
  }
  .trow {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    min-height: var(--tap);
    padding: 6px 0;
    border-bottom: 1px solid var(--line);
    color: var(--ink);
    text-decoration: none;
  }
  .tn {
    display: grid;
    min-width: 0;
  }
  /* a long trip name breaks into a second line (the row grows) instead of ending in «…» with no way to read the rest */
  .tn b {
    overflow-wrap: break-word;
  }
  .tn small {
    color: var(--ink-3);
  }
  .tv {
    flex: none;
    font-weight: 600;
  }
  .wkdays {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 4px;
    margin: 4px 0 8px;
  }
  .wkd {
    display: grid;
    gap: 2px;
    justify-items: center;
    min-height: var(--tap);
    padding: 4px 2px;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--paper);
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-label);
    cursor: pointer;
  }
  .wkd b {
    font-size: var(--fs-small);
    color: var(--ink);
  }
  .wkd.on {
    border-color: var(--c);
    background: var(--paper-2);
    font-weight: 600;
  }
  .tp {
    display: grid;
    gap: 2px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
  }
  .tprow {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: var(--tap);
    padding: 6px 0;
    border: 0;
    border-bottom: 1px solid var(--line);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .tprow .tn {
    display: grid;
    min-width: 0;
  }
  .tprow .tn small {
    color: var(--ink-3);
    /* Notentest 30.11.2026 (C): a long line wraps instead of ending in «…» */
    overflow-wrap: break-word;
  }
  .tprow .tv {
    flex: none;
    font-weight: 600;
  }
  .tprow .tv small {
    font-weight: 400;
    color: var(--ink-3);
  }
  .dnav {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin-top: 12px;
  }
</style>
