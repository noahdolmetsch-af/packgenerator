<script>
  /**
   * «Fenster der Woche» on Heute (Noah «1-5a» 01.01.2027, Idee C; docs/decisions/fenster-der-woche.md): ONE closed line under the first cards of the day. Noah opens it
   * himself; nothing is sent, no notification comes. It names the one day of the next seven that is a good window for a longer ride (dry and light, your body
   * ready, the plan leaving the day free, no tour on it yet: `rechnen.js`) and shows four lines: weather, you, week, round. «Create tour and packing list» makes
   * the tour on that day with the round as its route and opens the packing list (Undo for a moment); «Another day» shows the next day that fits; «Not this week»
   * puts the line away until Monday (this device). When no day fits, the line only says so and names the nearest thing; it opens nothing.
   * The round is built only when the line is opened (one tap, never in the background: `runde/bauen.js`); without a router answer the tour is made without a route.
   * Tempo: nothing is read at the start of Heute; the weather and your numbers are read a moment after the first paint.
   */
  import { onMount, onDestroy } from 'svelte';
  import { CalendarCheck } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, num, locale } from '../i18n.svelte.js';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { REFRESHED } from '../home/refresh.js';
  import { bestWindows } from '../wetter/kern.js';
  import { hours as durText } from '../woche/words.js';
  import { weekdayWord } from '../erholung/words.js';
  import { shiftDays } from '../daymath.js';
  import { sortBikes } from '../bikes.js';
  import { suggestProfile } from '../live/wiefaehrst.js';
  import { SECTORS } from '../ueberraschung.js';
  import { routerMsg } from '../reroute.js';
  import { planRound } from '../runde/planen.js';
  import { buildRounds } from '../runde/bauen.js';
  import { stockRounds } from '../runde/bestand.js';
  import { hoursOf } from '../vorschlaege/regeln.js';
  import { loadFenster } from './laden.js';
  import { fensterStand } from './stand.svelte.js';
  import { kmOf, hoursFor, offers, nearest, quietDays, duLine, weekLine, closedLine } from './rechnen.js';

  let { today, place } = $props();

  const SKIP_KEY = 'pg.fensterSkip'; // the Monday of the week that is put away (this device only)
  const readSkip = () => {
    try {
      return localStorage.getItem(SKIP_KEY) ?? '';
    } catch {
      return '';
    }
  };
  let skip = $state(readSkip());
  let data = $state(null);
  let pick = $state(0);
  let ride = $state('gravel'); // the router profile of the bike you rode last
  let round = $state(null); // { round, measure, plan } | { round: null } (nothing found) | null (not built yet)
  let busy = $state(false);
  let making = $state(false);
  let err = $state('');
  let opened = false;
  let run = 0; // the reading of the week
  let brun = 0; // the building of the round
  let ctrl = null;

  async function read() {
    const mine = ++run;
    const d = await loadFenster(db, place, today).catch(() => null);
    if (mine === run) {
      data = d;
      fensterStand.level = d?.ein?.level ?? null;
      fensterStand.pending = false;
    }
  }
  onMount(() => {
    const id = setTimeout(read, 900); // Tempo: after the first paint
    const again = () => read();
    globalThis.addEventListener(REFRESHED, again);
    return () => {
      clearTimeout(id);
      globalThis.removeEventListener(REFRESHED, again);
    };
  });
  onDestroy(() => {
    fensterStand.level = null;
    run++;
    brun++;
    ctrl?.abort();
  });

  const km = $derived(data ? kmOf(data.rides, today) : 60);
  const hrs = $derived(hoursFor(km, null, data?.pace));
  const wins = $derived(data?.core ? bestWindows(data.core, { durH: hrs, days: 7 }) : { days: [], best: null });
  const quiet = $derived(data ? quietDays({ today, need: data.ein?.need ?? null, ridden: data.ein?.ridden ?? [], sessions: data.sessions, level: data.ein?.level ?? null }) : new Set());
  const list = $derived(data ? offers({ days: wins.days, today, trips: data.trips, sessions: data.sessions, ideal: data.ein?.ideal ?? null, quiet }) : []);
  const best = $derived(list.length ? list[pick % list.length] : null);
  const near = $derived(data?.core && !best ? nearest(wins.days, today) : null);
  const line = $derived(data ? closedLine({ core: data.core, best, near }) : null);
  const put = $derived(skip === data?.monday);
  // the small card «Best day to ride» stays away while this line names a day (nothing twice, and never two best days)
  $effect(() => {
    fensterStand.day = line?.key === 'day' && best && !put ? best.day : null;
    return () => (fensterStand.day = null);
  });

  const wd = (day) => (day === today ? t('today|fenster') : day === shiftDays(today, 1) ? t('tomorrow|fenster') : weekdayWord(day));
  const Wd = (day) => wd(day).charAt(0).toUpperCase() + wd(day).slice(1);
  const hm = (ms) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  const part = (ms) => {
    const h = new Date(ms).getHours();
    return h < 11 ? t('in the morning|fenster') : h < 14 ? t('at noon|fenster') : h < 18 ? t('in the afternoon|fenster') : t('in the evening|fenster');
  };

  const wxText = $derived.by(() => {
    const l = best?.line;
    if (!l) return '';
    const rain = (l.rainMm ?? 0) < 0.1 ? t('dry|fenster') : t('up to {mm} mm rain', { mm: num(Math.round(l.rainMm * 10) / 10) });
    const temp = l.tmin === l.tmax ? t('{a} °C', { a: num(Math.round(l.tmax)) }) : t('{a} to {b} °C', { a: num(Math.round(l.tmin)), b: num(Math.round(l.tmax)) });
    const wind = Number.isFinite(l.windMax) ? t('wind up to {n} km/h', { n: num(Math.round(l.windMax)) }) : '';
    return [t('{from} to {to}|fenster', { from: hm(best.start), to: hm(best.end) }), rain, temp, wind].filter(Boolean).join(', ');
  });
  const du = $derived(best && data ? duLine({ day: best.day, today, level: data.ein?.level ?? null, need: data.ein?.need ?? null, ridden: data.ein?.ridden ?? [] }) : null);
  const duText = $derived(!du ? '' : du.key === 'tired' ? t('You are rather tired today by your numbers. Tomorrow is another day.') : du.key === 'ready' ? t('Rested: your numbers of today are in your usual range.') : t('After your last long ride there is time until then.'));
  const wk = $derived(best && data ? weekLine({ day: best.day, monday: data.monday, ridden: data.ein?.ridden ?? [], sessions: data.sessions }) : null);
  const wkText = $derived.by(() => {
    if (!wk) return '';
    const longs = wk.long ? t('Long ride this week so far: {day}.', { day: weekdayWord(wk.last) }) : t('No long ride yet this week.');
    const plan = wk.plan === 'free' ? t('The plan leaves {day} free.', { day: wd(best.day) }) : t('The plan holds {time} for {day}; the ride comes on top.', { time: durText(wk.mins), day: wd(best.day) });
    return `${longs} ${plan}`;
  });

  const nameOf = (r) => (r?.plan ? t('Towards the {dir}', { dir: t(SECTORS[r.plan.sector]) }) : r?.round?.name || t('A round you rode'));
  const PROFILE_NAME = { gravel: 'Gravel|fenster', mtb: 'Mountain bike|fenster', fastbike: 'Road bike|fenster' };
  const roundText = $derived.by(() => {
    if (busy) return t('Looking for a round …');
    if (err) return err;
    if (!round) return '';
    if (!round.round) return t('No round found. The tour is made without a route.');
    const m = round.measure;
    const mins = Math.round(hoursOf({ km: m.km, up: m.gainM ?? 0 }, data?.pace) * 60);
    return [t(PROFILE_NAME[ride]), t('{km} km', { km: num(Math.round(m.km)) }), m.gainM != null ? t('{m} m', { m: num(Math.round(m.gainM)) }) : '', t('about {time} at your pace', { time: durText(mins) }), nameOf(round)].filter(Boolean).join(' · ');
  });

  /** The round, built once when the line is opened (one tap; never in the background). */
  async function build() {
    if (busy || round) return;
    busy = true;
    err = '';
    ctrl?.abort();
    ctrl = new AbortController();
    const mine = ++brun;
    try {
      const bikes = sortBikes((await db.bikes.toArray().catch(() => [])).map((b) => ({ ...b })));
      const p = suggestProfile(bikes[0]);
      if (p === 'mtb' || p === 'fastbike') ride = p;
      const res = await buildRounds({ home: place, km, trips: data?.trips ?? [], profile: ride, signal: ctrl.signal });
      if (mine !== brun) return;
      const b = res.rounds[0];
      round = b ? { round: b.round, measure: b.measure, plan: b.plan } : { round: null };
    } catch (e) {
      if (mine !== brun || e?.message === 'aborted') return;
      const stock = stockRounds(data?.trips ?? [], place, km);
      if (stock.length) {
        const r = stock[0];
        round = { round: r, measure: { km: r.km, gainM: r.gainM }, plan: null };
      } else {
        round = { round: null };
        err = t(routerMsg(e, { round: true, noroute: 'The bike router found no round there.' }));
      }
    } finally {
      busy = false;
    }
  }
  function toggled(e) {
    if (e.currentTarget.open && !opened) {
      opened = true;
      build();
    }
  }

  async function make() {
    if (making || !best) return;
    making = true;
    try {
      const m = round?.measure;
      const res = await planRound(db, round?.round ?? null, {
        trips: data?.trips ?? [],
        name: t('Round for me'),
        note: t('Tour planned for {day}. Undo deletes the trip.', { day: wd(best.day) }),
        to: 'pack',
        day: best.day,
        hours: m ? Math.max(1, Math.round(hoursOf({ km: m.km, up: m.gainM ?? 0 }, data?.pace) * 2) / 2) : hrs,
      });
      if (res === 'nobike') err = t('First add a bike: Bikes › «Add bike».');
    } finally {
      making = false;
    }
  }
  const another = () => (pick = (pick + 1) % Math.max(1, list.length));
  function notThisWeek() {
    const mon = data.monday;
    try {
      localStorage.setItem(SKIP_KEY, mon);
    } catch {
      /* not kept: the line comes back next time */
    }
    skip = mon;
    offerDone(t('The window of the week is put away until Monday.'), () => {
      try {
        localStorage.removeItem(SKIP_KEY);
      } catch {
        /* nothing to take back */
      }
      skip = '';
    });
  }
</script>

{#if line && !put}
  {#if line.key === 'none'}
    <p class="fk none" data-fenster-none>
      <CalendarCheck size={16} aria-hidden="true" />
      <span>
        <b>{t('Window of the week')}</b>:
        {#if near}{t('No good window this week, the nearest is {day} {part}.', { day: wd(near.day), part: part((near.start + near.end) / 2) })}{:else}{t('No good window this week.')}{/if}
      </span>
    </p>
  {:else if best}
    <details class="fk" ontoggle={toggled} data-fenster>
      <KlappZeile data-fenster-zeile>
        <CalendarCheck size={16} aria-hidden="true" /><b>{t('Window of the week')}</b>
        <span class="sub">{t('{day} {part}: {wx}', { day: Wd(best.day), part: part((best.start + best.end) / 2), wx: (best.line?.rainMm ?? 0) < 0.1 ? t('dry|fenster') : t('showers|fenster') })}</span>
      </KlappZeile>
      <div class="body">
        <h3 class="ttl">{t('{day} is your window', { day: Wd(best.day) })}</h3>
        <dl class="rows">
          <div data-fenster-wetter><dt>{t('Weather|fenster')}</dt><dd>{wxText}</dd></div>
          {#if duText}<div data-fenster-du><dt>{t('You|fenster')}</dt><dd class:ok={du.key !== 'tired'}>{duText}</dd></div>{/if}
          <div data-fenster-woche><dt>{t('Week|fenster')}</dt><dd>{wkText}</dd></div>
          <div data-fenster-runde><dt>{t('Round|fenster')}</dt><dd>{roundText}</dd></div>
        </dl>
        <div class="act">
          <button type="button" class="btn hi" onclick={make} disabled={making || busy} data-fenster-anlegen>{t('Create tour and packing list')}</button>
          {#if list.length > 1}<button type="button" class="btn" onclick={another} data-fenster-anderer>{t('Another day')}</button>{/if}
          <button type="button" class="btn" onclick={notThisWeek} data-fenster-nicht>{t('Not this week')}</button>
        </div>
        <p class="note">{t('A tap creates the tour ({day}, the round) and the packing list for this weather. Without your tap nothing is created.', { day: wd(best.day) })}</p>
        <p class="note">{t('Opening this line asks the free bike router once: only your home place and the points of the round go there.')}</p>
      </div>
    </details>
  {/if}
{/if}

<style>
  .fk {
    display: grid;
    gap: var(--sp-2);
    padding: 0 var(--sp-4);
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    min-width: 0;
  }
  .fk.none {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: var(--sp-3) var(--sp-4);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fk.none b {
    color: var(--ink);
  }
  .body {
    display: grid;
    gap: var(--sp-2);
    padding-bottom: var(--sp-4);
  }
  .ttl {
    margin: 0;
    font-size: var(--fs-section);
    font-weight: 700;
  }
  .rows {
    display: grid;
    margin: 0;
  }
  .rows > div {
    display: grid;
    grid-template-columns: 4.5rem 1fr;
    gap: 8px;
    padding: 6px 0;
    border-top: 1px solid var(--line);
    font-size: var(--fs-small);
  }
  .rows dt {
    color: var(--ink-2);
  }
  .rows dd {
    margin: 0;
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .rows dd.ok {
    color: var(--ok, var(--accent));
  }
  .sub {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  /* a computer: the three buttons in one row; a phone: the main button fills the row, the other two share the row under it (no half-empty row) */
  .act {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  @media (max-width: 700px) {
    .act > .btn.hi {
      flex: 1 1 100%;
    }
    .act > .btn:not(.hi) {
      flex: 1 1 0;
    }
  }
  .note {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
