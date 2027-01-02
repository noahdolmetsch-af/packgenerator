<script>
  import { readLite } from '../actlite.js';
  import Skeleton from '../ui/Skeleton.svelte'; // the page builds up in one go, not card by card (Impeccable Auswerten 01.01.2027, F2)
  import Empty from '../ui/Empty.svelte'; // «Leere Zustände»: one calm sentence, the same block everywhere
  /**
   * «Wochenrückblick» (mockups W1–W6, Noah 15.10.2026 «1-5 a»): Aktiv › Heute › Woche › Wochenrückblick.
   *   #/auswerten/woche        the week shown by default (weekreview.js defaultMonday: on a Monday the week
   *                           just finished, from Tuesday on the running week)
   *   #/auswerten/woche?w=<day>   the week of that day; ‹ › step a week back and forth
   * Five cards: the week in five numbers (W1), the strip Monday to Sunday (W2), two or three calm sentences
   * (W3), the highlights (W4) and one suggestion for next week (W5). A card without data shows nothing.
   * Observation only.
   * The rules are pure and tested (lib/weekreview.js).
   */
  import { liveQuery } from 'dexie';
  import { ChevronRight, ArrowUp, ArrowDown, Minus, Moon, Smile, Mountain, Timer, Zap, Star } from '@lucide/svelte';
  import { db } from '../db.js';
  import KindIcon from '../strava/KindIcon.svelte';
  import { zones } from '../strava/zones.svelte.js';
  import { normAct, tripDays } from '../flow.js';
  import { homeTrips } from '../home/heute.js';
  import { rideTimeS } from '../review/fmt.js';
  import { PLAN_KEY, planOf, mondayOf, shiftDay, isoWeek, typeKey } from '../training.js';
  import { dauerSek } from '../dauer.js';
  import { SLEEP_Q, MOOD_Q, weekParam, weekSums, weekEnd, weekFive, weekStrip, weekGoalRows, weekStreak, weekTrend, weekNotes, weekHighs, weekAhead, diffText, hasAnything } from '../weekreview.js';
  import { weekSources } from '../weeksources.js';
  import { loadWeekData, weekShareOf } from '../training/wochenzahlen.js'; // «x von y geplanten Einheiten»: the one place
  import { shareLine } from '../woche/words.js';
import { usualWeek, usualWeeks } from '../weekrhythm.js'; // the one «usual» week (Noah «3a» 13.12.2026)
  import { localDay } from '../localday.js';
  import WeekForm from '../flow/form/WeekForm.svelte';
  import WeekMore from '../flow/WeekMore.svelte';
  import WeekRhythm from '../flow/WeekRhythm.svelte';
  import Zusammenhaenge from '../flow/Zusammenhaenge.svelte';
  import AlleWoche from '../flow/AlleWoche.svelte';
  import WochenStreifen from '../flow/WochenStreifen.svelte'; // «Die letzten 12 Wochen» (Noah «4a» 13.12.2026, Paket 2b)
  import { setPeriod } from './zeitraum.svelte.js';
  import WochenRing from '../flow/WochenRing.svelte'; // «Wochenring» (Noah «D und E» 13.12.2026, Skizze D)
  import WocheSpuren from '../flow/WocheSpuren.svelte'; // «Spuren-Karte» (Skizze E)
  import { weekTracks, dayFacts, trackUsual } from '../weektracks.js';
  import { zonesWeek } from '../weekmore.js'; // seconds per pulse zone of a day (the same rule as «Zeit in Pulszonen»)
  import { allSports, orderedSports, colorOf as sportColor, CFG_KEY } from '../sportsbase.js'; // the colour of a sport, as on its page and in the mosaic
  import { DOMAINS } from '../domains.js';
  import { actSport } from './mysports.js';
  import { sportName } from '../sportpage/words.js';
  import TagesBlatt from '../flow/TagesBlatt.svelte'; // «Tagesblatt» (Noah «2a» 13.12.2026)
  import WocheTage from '../flow/WocheTage.svelte'; // «Tag für Tag» (Detailgrad «Alles»)
  import Seg from '../ui/Seg.svelte';
  import { levelNow, setDetail, atLeast } from '../flow/wochendetail.svelte.js'; // «Detailgrad» Ruhig · Mehr · Alles (Noah «1a» 13.12.2026)
  import { alleWeek } from '../flow/alle-woche.js';
  import { actName as flowActName } from '../flow/ui.svelte.js';
  import WeekAnswers from '../flow/WeekAnswers.svelte';
  import WeekWhere from '../flow/WeekWhere.svelte';
  import WeekOlder from '../flow/WeekOlder.svelte';
  import WeekNote from '../flow/WeekNote.svelte';
  import CardFold from '../ui/CardFold.svelte';
  import NormalBand from '../auswerten/NormalBand.svelte'; // «Üblich-Band»: the same band as «Dein Normal», here for the five numbers (Noah «1b 2a 3b» 12.12.2026)
  import { weekBands, weekSentence, placeOf } from '../weekband.js';
  import ErkenntnisBeleg from '../erkenntnisse/ErkenntnisBeleg.svelte';
  import { weekBeleg } from '../erkenntnisse/beleg.js';
  import GoalCheck from '../compass/GoalCheck.svelte'; // Paket N #1047: «Wie läuft's?» for your goals, this week only
  import { t, tn, num, locale } from '../i18n.svelte.js';
  import { stravaName } from '../stravanames.js';
  import { ops } from '../bedienung.svelte.js'; // «Deine Woche als Geschichte» (UX mutiger, Probe 4): a trial behind its switch
  import { wantsStory, withoutStory } from '../woche/geschichte.js';
  import { BookOpen } from '@lucide/svelte';

  // week: the Monday the page's one period switch shows (Auswerten › Woche); without it the week of ?w= or the default
  // between: something that asks for an answer (a snippet), between «This week» and «More on it»
  // after: the rest of the page (a snippet), shown inside «More on it»
  // first: what stands at the top of «More on it» (a snippet); the tick history (Noah «alle Funde» 29.12.2026, Fund F1)
  // detail: the switch Ruhig · Mehr · Alles in the head; Auswerten › Wochenblick puts it in its one control line instead (Noah 14.12.2026)
  let { params = new URLSearchParams(), week = null, between = null, first = null, after = null, detail = true } = $props();
  const today = localDay();

  // everything once (a person's data is small); the week only picks from it
  const q = liveQuery(async () => {
    const [acts, flowActs, log, checks, answers, plan, trips, cfg] = await Promise.all([
      readLite(db, (T) => T.toArray()),
      db.flowActs.toArray(),
      db.flowLog.toArray(),
      db.flowChecks.toArray(),
      db.abAnswers.where('qid').anyOf([SLEEP_Q, MOOD_Q]).toArray(),
      db.settings.get(PLAN_KEY),
      db.trips.toArray(),
      db.settings.get(CFG_KEY),
    ]);
    const src = await weekSources(db, today); // the rides, usual durations and Fitbit days of the shared week calculation (weekcalc.js)
    const weekData = await loadWeekData(db, today).catch(() => null);
    return { ...src, acts, flowActs: flowActs.map(normAct), log, checks, answers, sessions: planOf(plan?.value), sportsCfg: cfg?.value ?? {}, tripDays: tripDays(homeTrips(trips), today), weekData };
  });
  const data = $derived($q);
  const share = $derived(data?.weekData ? weekShareOf(data.weekData, monday, today) : null); // «x von y geplanten Einheiten», the one place wochenzahlen.js

  let whereOpen = $state(false);
  /* «Deine Woche als Geschichte» (UX mutiger, Probe 4, Noah «1-5a» 19.12.2026): the week as about five pictures over this page;
     the week card on Heute opens it with ?geschichte (woche/geschichte.js), the button in the head any time */
  let storyOpen = $state(typeof location !== 'undefined' && wantsStory(location.hash));
  function closeStory() {
    storyOpen = false;
    if (typeof location === 'undefined' || !wantsStory(location.hash)) return;
    try {
      history.replaceState(history.state, '', withoutStory(location.hash));
    } catch {
      /* the address stays */
    }
  }
  const monday = $derived(week ?? weekParam(params.get('w'), today));
  const sunday = $derived(shiftDay(monday, 6));
  const fmt = (d, o) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', ...o });
  const range = $derived(`${fmt(monday, { day: 'numeric', month: monday.slice(5, 7) === sunday.slice(5, 7) ? undefined : 'long' })}–${fmt(sunday, { day: 'numeric', month: 'long' })}`);
  const running = $derived(monday === mondayOf(today));
  /* «Alles, was du angelegt hast» (Noah 23.11.2026): every activity of Aktiv as times; rituals (Schritt J) stay a group of it */
  const alle = $derived(data ? alleWeek(data, monday, running ? today : sunday) : null);
  const ritNames = $derived(new Map((data?.flowActs ?? []).map((a) => [a.id, flowActName(a)])));

  const any = $derived(data ? hasAnything(data, monday) : false);
  // the five numbers stand when the week has something, or when the week still runs and there is a history (a quiet Monday is no empty app)
  const showFive = $derived(any || (running && !!data && ((data.acts?.length ?? 0) > 0 || (data.log?.length ?? 0) > 0)));
  const five = $derived(data ? weekFive(data, monday, today) : []);
  const sums = $derived(data ? weekSums(data, monday, weekEnd(monday, today)) : { nCa: 0, caSecs: 0, waiting: 0, other: { km: 0, n: 0 }, watch: { n: 0, min: 0 } });
  const strip = $derived(data ? weekStrip(data, monday, today) : []);
  const notes = $derived(data ? weekNotes(data, monday, today, zones.bounds, share) : []);
  const highs = $derived(data ? weekHighs(data.acts, monday) : null);
  /* the longest and the most climbing are often the same activity: one line, not two (Impeccable Auswerten 01.01.2027, F3) */
  const sameClimb = $derived(!!(highs?.longest && highs?.hm && highs.longest.id === highs.hm.id));
  const ahead = $derived(data ? weekAhead(data.acts, data.sessions, monday, today, (m) => weekSums(data, m, weekEnd(m, today)).secs, usualWeek(data, monday)) : null);
  /* «Üblich-Band» und «Diese Woche in einem Satz» (Noah «1b 2a 3b» 12.12.2026): where the week stands in your own usual range; no band under 8 weeks of history */
  const bands = $derived(data ? weekBands(data, monday, weekEnd(monday, today)) : null);
  const sentence = $derived(data && any ? weekSentence(five, notes, bands) : null);
  const BAND_OF = { hours: 'hours', km: 'km', hm: 'hm', n: 'n' };
  const PLACE = { below: 'Lower than usual for you', usual: 'Usual for you', above: 'Higher than usual for you' };
  const bandText = (f) => {
    const b = bands?.[BAND_OF[f.key]];
    if (!b) return '';
    const fm = (v) => (f.key === 'hours' ? dauerSek(v) : num(v));
    return `${t(valueName(f))}: ${valueOf(f)}${unitOf(f) ? ` ${unitOf(f)}` : ''}, ${t(PLACE[placeOf(b, f.value)])} (${t('Usual range: {lo} to {hi}', { lo: fm(b.q1), hi: fm(b.q3) })})`;
  };
  const valueName = (f) => FIVE[f.key];
  function sentenceText(s) {
    const v = s.vars;
    const head =
      s.key === 'busy' ? tn(v.n, 'A fuller week than usual for you: {n} session, {km} km, {h}.', 'A fuller week than usual for you: {n} sessions, {km} km, {h}.', { km: num(v.km), h: dauerSek(v.secs) })
      : s.key === 'calm' ? tn(v.n, 'A calmer week than usual for you: {n} session, {km} km, {h}.', 'A calmer week than usual for you: {n} sessions, {km} km, {h}.', { km: num(v.km), h: dauerSek(v.secs) })
      : s.key === 'usual' ? tn(v.n, 'A usual week for you: {n} session, {km} km, {h}.', 'A usual week for you: {n} sessions, {km} km, {h}.', { km: num(v.km), h: dauerSek(v.secs) })
      : tn(v.n, 'This week: {n} session, {km} km, {h}.', 'This week: {n} sessions, {km} km, {h}.', { km: num(v.km), h: dauerSek(v.secs) });
    return v.sleep === 'low' ? `${head} ${t('Sleep was a little below your own mean.')}` : v.sleep === 'high' ? `${head} ${t('Sleep was a little above your own mean.')}` : head;
  }
  /* «Wochenring» und «Spuren-Karte» (Noah «D und E» 13.12.2026): the goals as one ring, the week in tracks; both only from what the week calculation already has */
  const goalRows = $derived(data ? weekGoalRows(data, monday, today) : []);
  const streak = $derived(data ? weekStreak(data, monday, today) : null);
  const trend = $derived(data && atLeast('mehr') ? weekTrend(data, monday, today) : []);
  /* a tap on a bar of the strip shows that week: the one period switch counts the weeks back from the running week */
  const showWeek = (m) => {
    let back = 0;
    for (let x = mondayOf(today); x > m && back < 400; x = shiftDay(x, -7)) back += 1;
    setPeriod({ mode: 'week', back });
  };
  /* «Mehr Spuren» (Noah «2a» 13.12.2026): pulse zones per day, the week before as a dashed line, «Dein Üblich» behind the bars, the colour of each sport */
  const zoneDays = $derived.by(() => {
    if (!data || !atLeast('mehr')) return {};
    const out = {};
    for (const { day: d } of strip) if (d <= today) out[d] = zonesWeek(data.acts, d, d, zones.bounds)?.secs ?? null;
    return out;
  });
  const tracks = $derived(data ? weekTracks({ calc: sums, health: data.health, strip, monday, today, zoneDays }) : null);
  const PREV_HAS = (x) => ['move', 'sleep', 'rhr', 'hrv', 'steps', 'azm', 'zones'].some((k) => x.has[k] > 0);
  const prevMonday = $derived(shiftDay(monday, -7));
  const prevTracks = $derived.by(() => {
    if (!data || !atLeast('mehr')) return null;
    const stub = Array.from({ length: 7 }, (_, i) => ({ day: shiftDay(prevMonday, i), mood: null }));
    const pz = {};
    for (const d of stub) pz[d.day] = zonesWeek(data.acts, d.day, d.day, zones.bounds)?.secs ?? null;
    const t0 = weekTracks({ calc: weekSums(data, prevMonday, weekEnd(prevMonday, today)), health: data.health, strip: stub, monday: prevMonday, today, zoneDays: pz });
    return PREV_HAS(t0) ? t0 : null;
  });
  const trackBand = $derived(data && atLeast('mehr') ? trackUsual({ weeks: usualWeeks(data, monday), health: data.health, monday }) : null);
  // the sports as the sport pages list them; the bike activity stands there as a sport of trips, so it is added as its own (actSport), like its page does
  const sportList = $derived.by(() => {
    if (!data) return [];
    const list = orderedSports(allSports({ domains: DOMAINS, acts: data.flowActs }), data.sportsCfg);
    return [...list, ...data.flowActs.filter((a) => !list.some((s) => s.id === `act:${a.id}`)).map(actSport)];
  });
  const sportNameOf = (id) => sportName(sportList.find((s) => s.id === `act:${id}`)) || null;
  const sportColourOf = (id) => (sportList.some((s) => s.id === `act:${id}`) ? sportColor(`act:${id}`, sportList, data.sportsCfg) : 'var(--ink-3)');
  /* «Detailgrad» (Noah «1a» 13.12.2026): Ruhig = as before, Mehr = numbers by day and the week before in the five numbers, Alles = also «Tag für Tag» */
  const LEVEL_NAMES = $derived([{ key: 'ruhig', name: t('Calm|detail') }, { key: 'mehr', name: t('More|detail') }, { key: 'alles', name: t('Everything|detail') }]);
  const more = $derived(levelNow() !== 'ruhig');
  const weekDays = $derived(Array.from({ length: 7 }, (_, i) => shiftDay(monday, i)));
  const dayRows = $derived(data ? weekDays.map((d) => dayFacts({ calc: sums, health: data.health, strip, log: data.log, names: ritNames, day: d, today })) : []);
  const DAY_OF = { hours: (r) => r.min ?? 0, km: (r) => r.km ?? 0, hm: (r) => r.hm ?? 0, n: (r) => r.sessions.length };
  const dayBars = (f) => (DAY_OF[f.key] ? dayRows.map(DAY_OF[f.key]) : null);
  const barsLabel = (f, vals) => weekDays.map((d, i) => `${fmt(d, { weekday: 'short' }).replace('.', '')} ${f.key === 'hours' ? dauerSek(vals[i] * 60) : num(Math.round(vals[i] * 10) / 10)}`).join(', ');
  const before = (f) => (f.key === 'hours' ? dauerSek(f.value - f.diff) : f.key === 'goals' ? t('{n} of {m}', { n: f.value - f.diff, m: f.of }) : num(f.value - f.diff));
  let blatt = $state(null); // the day whose sheet is open
  const hasSleep = $derived(strip.some((d) => d.sleep != null));
  const hasMood = $derived(strip.some((d) => d.mood != null));

  /* W1 */
  const FIVE = { hours: 'Hours|five', km: 'km', hm: 'Hm', n: 'Sessions', goals: 'Goals reached' };
  const valueOf = (f) => (f.key === 'hours' ? dauerSek(f.value) : f.key === 'goals' ? t('{n} of {m}', { n: f.value, m: f.of }) : num(f.value));
  const unitOf = (f) => (f.key === 'hours' ? '' : f.key === 'km' ? 'km' : f.key === 'hm' ? 'm' : '');
  const changeOf = (f) => `${diffText(f.diff, { seconds: f.key === 'hours', fmt: num })}${unitOf(f) && f.diff ? ` ${unitOf(f)}` : ''}`;

  /* W2 */
  const KIND_WORD = { train: 'Training|strip', rest: 'Recovery|strip', mind: 'Meditation' };
  const dayLabel = (d) => `${fmt(d.day, { weekday: 'long', day: 'numeric', month: 'long' })}: ${d.kinds.length ? d.kinds.map((k) => t(KIND_WORD[k])).join(', ') : d.future ? t('still to come') : t('nothing|strip')}${d.sleep != null ? `, ${t('sleep {n}', { n: num(d.sleep) })}` : ''}${d.mood != null ? `, ${t('mood {n}', { n: num(d.mood) })}` : ''}`;

  /* W3 */
  function noteText(n) {
    const v = n.vars;
    if (n.key === 'plan-all') return tn(v.n, 'The planned session is done.', 'All {n} planned sessions are done.');
    if (n.key === 'plan-open') {
      // «x von y geplanten Einheiten» (Noah «4a» 16.12.2026); the count is the shared one, the day names the plan entry that stayed open
      if (v.share) {
        if (!v.day) return t('{share} done.', { share: shareLine(v.share) });
        const day = fmt(v.day, { weekday: 'long' });
        return v.covered ? t('{share} done; the plan for {day} stayed open.', { share: shareLine(v.share), day }) : t('{share} done; {day} stayed open.', { share: shareLine(v.share), day });
      }
      return t('{n} of {m} planned sessions done; {day} stayed open.', { n: v.n, m: v.m, day: fmt(v.day, { weekday: 'long' }) });
    }
    if (n.key === 'sleep-low') return t('Sleep was a little below your own mean ({a} against {b}).', { a: num(v.a), b: num(v.b) });
    if (n.key === 'sleep-high') return t('Sleep was a little above your own mean ({a} against {b}).', { a: num(v.a), b: num(v.b) });
    if (n.key === 'streak') return t('{n} days in a row with training, without a day off.', { n: v.n });
    if (n.key === 'hours-more') return v.n ? (v.upto ? t('{a} h moving, more than your usual {b} h (middle of the {n} weeks before, each up to {day}).', { a: dauerSek(v.a), b: dauerSek(v.b), n: v.n, day: fmt(v.upto, { weekday: 'long' }) }) : t('{a} h moving, more than your usual {b} h (middle of the {n} weeks before).', { a: dauerSek(v.a), b: dauerSek(v.b), n: v.n })) : t('{a} h moving, more than your usual {b} h.', { a: dauerSek(v.a), b: dauerSek(v.b) });
    if (n.key === 'hours-less') return v.n ? (v.upto ? t('{a} h moving, less than your usual {b} h (middle of the {n} weeks before, each up to {day}).', { a: dauerSek(v.a), b: dauerSek(v.b), n: v.n, day: fmt(v.upto, { weekday: 'long' }) }) : t('{a} h moving, less than your usual {b} h (middle of the {n} weeks before).', { a: dauerSek(v.a), b: dauerSek(v.b), n: v.n })) : t('{a} h moving, less than your usual {b} h.', { a: dauerSek(v.a), b: dauerSek(v.b) });
    if (n.key === 'hours-none') return v.n ? t('No activity this week; usually about {b} h (middle of the {n} weeks before).', { b: dauerSek(v.b), n: v.n }) : t('No activity from Strava this week; usually about {b} h.', { b: dauerSek(v.b) });
    if (n.key === 'base-more') return t('{n} % in Z1–Z2, more than your mean of {m} %.', v);
    if (n.key === 'base-less') return t('{n} % in Z1–Z2, less than your mean of {m} %.', v);
    return '';
  }

  /* the course behind a sentence (Noah 02.11.2026 «1a») */
  const NOTE_COURSE = (k) => (k.startsWith('sleep') ? 'sleepFelt' : k === 'streak' ? 'streak' : k.startsWith('hours') ? 'hours' : k.startsWith('base') ? 'zones' : null);

  /* W4 */
  const actName = (a) => stravaName(a.name) || t(typeKey(a.type));
  const BEST = { km: 'Longest distance', hm: 'Most climbing', time: 'Longest time', w20: 'Best 20 minutes' };
  const bestValue = (b) => (b.key === 'km' ? `${num(b.value)} km` : b.key === 'hm' ? `${num(b.value)} m` : b.key === 'time' ? `${dauerSek(b.value)}` : `${num(b.value)} W`);
  const bestWas = (b) => (b.key === 'km' ? `${num(b.was)} km` : b.key === 'hm' ? `${num(b.was)} m` : b.key === 'time' ? `${dauerSek(b.was)}` : `${num(b.was)} W`);

  /* W5 */
  const aheadText = $derived(
    !ahead ? '' : ahead.key === 'calmer' ? t('The load rose three weeks in a row. Next week could be a calmer one.') : ahead.key === 'running' ? (ahead.usualWeeks ? t('This week is still running. Your usual whole week has about {h} h (middle of the {n} weeks before).', { h: dauerSek(ahead.usualSecs), n: ahead.usualWeeks }) : t('This week is still running. Your usual week has about {h} h.', { h: dauerSek(ahead.usualSecs) })) : ahead.key === 'back' ? t('A quieter week lies behind you. Next week can bring your usual rhythm again, about {h} h.', { h: dauerSek(ahead.usualSecs) }) : t('Keep your rhythm: about {h} h, like this week.', { h: dauerSek(ahead.secs) }),
  );
</script>

<section class="wrv" id="wochenrueckblick" aria-labelledby="wr-title" data-wochenrueckblick>
  <header class="ph">
    <h2 id="wr-title" class="wr-h">{running ? t('This week') : t('Week {n}', { n: isoWeek(monday) })}</h2>
    <p class="wlabel num" data-week={monday}>{t('Wk {n}', { n: isoWeek(monday) })} · {range}{#if running}{' · '}{t('until today')}{/if}</p>
    {#if detail}<div class="dg" data-wr-detail><Seg options={LEVEL_NAMES} value={levelNow()} onchange={setDetail} label={t('Level of detail')} small /></div>{/if}
    {#if ops.wochengeschichte && data}<button type="button" class="wg-open" onclick={() => (storyOpen = true)} data-wg-open><BookOpen size={16} aria-hidden="true" />{t('Your week as a story')}</button>{/if}
  </header>
  {#if storyOpen && data}
    {#await import('../woche/WocheGeschichte.svelte') then g}<g.default {data} {monday} {today} onclose={closeStory} />{/await}
  {/if}

  {#if running}<GoalCheck link />{/if}

  {#if data}
    {#if !any}
      <Empty size="klein" text={t('Nothing recorded in this week yet. Activities from Strava, ticks in Aktiv and answers to «How are you?» show here.')} action={{ label: t('Tick off today'), href: '#/flow' }} />
    {/if}

    <!-- a week without anything shows the calm empty sentence above, not five cards of zeros (Impeccable Auswerten 01.01.2027, Feinschliff) -->
    {#if showFive}
    <section class="card wcard" data-wr="five" aria-labelledby="wr-five">
      <h2 id="wr-five">{t('Your week in 5 numbers')}</h2>
      {#if sentence}<p class="satz" data-wr-satz>{sentenceText(sentence)}</p>{#if bands}<ErkenntnisBeleg b={weekBeleg(bands)} />{/if}{/if}
      <ul class="five">
        {#each five as f (f.key)}
          {@const Arrow = f.diff > 0 ? ArrowUp : f.diff < 0 ? ArrowDown : Minus}
          <li data-five={f.key}>
            <span class="fl">{t(FIVE[f.key])}</span>
            <b class="fv num">{valueOf(f)}{#if unitOf(f)}{' '}<small>{unitOf(f)}</small>{/if}</b>
            <span class="fd num"><Arrow size={14} aria-hidden="true" />{changeOf(f)}<small class="fvs">{t('vs. week before')}</small></span>
            {#if f.key === 'hours' && f.ca}<span class="fa num" data-five-ca>{t('of it «ca.» {h} h', { h: dauerSek(f.ca) })}</span>{/if}
            {#if more}
              {@const bars = dayBars(f)}
              {#if bars}
                <span class="mini" role="img" aria-label={barsLabel(f, bars)} data-five-days={f.key}>{#each bars as v, i (i)}<i class:zero={!v} class:now={weekDays[i] === today} style="height:{Math.max(4, Math.round((v / Math.max(...bars, 1)) * 100))}%"></i>{/each}</span>
              {/if}
              <span class="fb num" data-five-before>{t('Week before, same days: {v}', { v: before(f) })}</span>
            {/if}
            {#if bands?.[BAND_OF[f.key]]}<NormalBand normal={bands[BAND_OF[f.key]]} value={f.value} label={bandText(f)} />{/if}
          </li>
        {/each}
      </ul>
      <p class="cap">{t('Change against the same days of the week before.')}{#if bands}{' '}{t('The band under a number is your usual range (middle half of {n} earlier weeks, the same days while the week runs); the dot is this week.', { n: bands.weeks })}{/if}{#if sums.nCa}{' '}{tn(sums.nCa, 'For {n} session the time is «ca.» (about {h} h).', 'For {n} sessions the time is «ca.» (about {h} h).', { h: dauerSek(sums.caSecs) })}{/if}{#if sums.other.n}{' '}{tn(sums.other.n, 'Running, hiking and the like: {km} km in {n} session.', 'Running, hiking and the like: {km} km in {n} sessions.', { km: num(sums.other.km) })}{/if}{#if sums.waiting}{' '}{tn(sums.waiting, '{n} ride waits in «Zum Prüfen» and is counted.', '{n} rides wait in «Zum Prüfen» and are counted.')}{/if}{#if sums.uhr?.n}{' '}{tn(sums.uhr.n, 'For {n} session the watch measured clearly longer than your tick: its time counts (+{h}).', 'For {n} sessions the watch measured clearly longer than your tick: its time counts (+{h}).', { h: dauerSek(sums.uhr.min * 60) })}{/if}{#if sums.rest?.min}{' '}{t('Plus recovery {h}, not in the hours.', { h: dauerSek(sums.rest.min * 60) })}{/if}{' '}<button type="button" class="where" onclick={() => (whereOpen = true)} data-wr-where-open>{t('Where from?')}</button></p>
      {#if levelNow() === 'alles'}<WocheTage rows={dayRows} {today} onday={(d) => (blatt = d)} />{/if}
      {#if sums.watch.n}
        <p class="cap" data-wr-watch>{tn(sums.watch.n, '{n} workout of the watch is in it ({h} h).', '{n} workouts of the watch are in it ({h} h).', { h: dauerSek(sums.watch.min * 60) })}</p>
      {/if}
    </section>
    {/if}


    {#if notes.length}
      <section class="card wcard" data-wr="notes" aria-labelledby="wr-notes">
        <h2 id="wr-notes">{t('Went well · missing')}</h2>
        <ul class="notes">
          {#each notes as n (n.key)}<li data-note={n.key}>{noteText(n)}{#if NOTE_COURSE(n.key)}{' '}<a class="tp-link" href="#/flow/review/tile?k={NOTE_COURSE(n.key)}&w={monday}" data-note-detail={n.key}>{t('Course and all numbers')}</a>{/if}</li>{/each}
        </ul>
      </section>
    {/if}


    <WeekNote {monday} />

    {@render between?.()}

    <!-- «Diese Woche» above, everything else behind one fold «Mehr dazu» (Noah 05.12.2026 «3a»); on a computer it stays open (CardFold) -->
    <CardFold id="wo:mehr" label={t('More on it')} hint={t('Observations, rhythm, strip, other weeks')} keep>
      {@render first?.()}
      <!-- Paket M «3 Beobachtungen pro Woche» (#294, #14, #247): from Sunday on, then frozen (lernen/beobachtungen.js) -->
      {#await import('../lernen/Beobachtungen.svelte')}<Skeleton rows={3} />{:then m}<m.default {monday} {today} />{/await}

      {#if atLeast('mehr')}<WeekRhythm {data} calc={sums} {monday} {today} />{/if}

      <!-- «Form und Erholung» (Noah 20.10.2026): fitness and form at the end of the week -->
      <WeekForm end={running ? today : sunday} />

      {#if goalRows.length >= 2}<WochenRing rows={goalRows} nameOf={(r) => flowActName(r.act)} {streak} />{/if}

      {#if atLeast('mehr') && trend.length}<WochenStreifen weeks={trend} band={bands?.hours ?? null} onpick={showWeek} />{/if}

      {#if alle && atLeast('alles')}<AlleWoche week={alle} names={ritNames} />{/if}

      <!-- «Mehr Daten» (Noah 01.11.2026 «3c»): body, zones, bikes, weather and appointments of the week -->
      {#if atLeast('mehr')}<WeekMore {monday} upto={running ? today : sunday} {today} />{/if}

      <!-- «Zusammenhänge» (Noah 22.11.2026 «a», Schritt L): only said from 20 times on, before that it only counts -->
      {#if atLeast('alles')}<Zusammenhaenge />{/if}

      {#if tracks?.show}<WocheSpuren {tracks} {today} onday={(d) => (blatt = d)} more={atLeast('mehr')} usual={trackBand} prev={prevTracks} colorOf={sportColourOf} nameOf={sportNameOf} quiet={{ secs: sums.quietSecs ?? 0, total: five.find((f) => f.key === 'hours')?.value ?? sums.secs }} />{/if}

      {#if atLeast('mehr')}
      <section class="card wcard" data-wr="strip" aria-labelledby="wr-strip">
        <h2 id="wr-strip">{t('Week strip')}</h2>
        <ol class="strip">
          {#each strip as d (d.day)}
            <li class:fut={d.future} class:now={d.day === today} data-strip-day={d.day} aria-label={dayLabel(d)}>
              <span class="sd">{fmt(d.day, { weekday: 'short' }).replace('.', '')}</span>
              <span class="cell" aria-hidden="true">{#each d.kinds as k (k)}<i class="k-{k}"></i>{/each}</span>
              {#if hasSleep}<span class="sv num" aria-hidden="true">{d.sleep != null ? num(d.sleep) : '–'}</span>{/if}
              {#if hasMood}<span class="sv num" aria-hidden="true">{d.mood != null ? num(d.mood) : '–'}</span>{/if}
            </li>
          {/each}
        </ol>
        <p class="legend">
          <span><i class="dot k-train"></i>{t('Training|strip')}</span>
          <span><i class="dot k-rest"></i>{t('Recovery|strip')}</span>
          <span><i class="dot k-mind"></i>{t('Meditation')}</span>
          <span><i class="dot k-none"></i>{t('nothing|strip')}</span>
          {#if hasSleep}<span><Moon size={14} aria-hidden="true" />{t('first line: sleep 1–10')}</span>{/if}
          {#if hasSleep || hasMood}<span>{t('– = no answer that day')}</span>{/if}
          {#if hasMood}<span><Smile size={14} aria-hidden="true" />{hasSleep ? t('second line: mood 1–10') : t('line: mood 1–10')}</span>{/if}
        </p>
      </section>
      {/if}

      {#if atLeast('mehr')}
        <WeekAnswers {monday} upto={weekEnd(monday, today)} />

        <WeekOlder {data} {monday} {today} />
      {/if}


      <div class="two">
        {#if highs}
          <section class="card wcard" data-wr="highs" aria-labelledby="wr-highs">
            <h2 id="wr-highs">{t('Highlights')}</h2>
            <ul class="highs">
              {#if highs.longest}
                <li data-high="longest"><KindIcon kind={highs.longest.kind} size={18} /><span class="hl">{t('Longest recorded activity')}<a href="#/flow/training/a/{encodeURIComponent(highs.longest.id)}">{actName(highs.longest)}</a></span><b class="num">{rideTimeS(highs.longest.movingS)}{#if highs.longest.km}{' · '}{num(highs.longest.km)} km{/if}{#if sameClimb}{' · '}{num(highs.hm.hm)} m{/if}</b></li>
              {/if}
              {#if highs.w20}
                <li data-high="w20"><Zap size={20} aria-hidden="true" /><span class="hl">{t('Best 20 minutes')}<a href="#/flow/training/a/{encodeURIComponent(highs.w20.id)}">{actName(highs.w20)}</a></span><b class="num">{num(highs.w20.w20)} W</b></li>
              {/if}
              {#if highs.hm && !sameClimb}
                <li data-high="hm"><Mountain size={20} aria-hidden="true" /><span class="hl">{t('Most climbing')}<a href="#/flow/training/a/{encodeURIComponent(highs.hm.id)}">{actName(highs.hm)}</a></span><b class="num">{num(highs.hm.hm)} m</b></li>
              {/if}
              {#each highs.bests as b (b.key)}
                <li data-high="best-{b.key}"><Star size={20} aria-hidden="true" /><span class="hl">{t('New best: {what}', { what: t(BEST[b.key]) })}<small>{t('before: {v}', { v: bestWas(b) })}</small></span><b class="num">{bestValue(b)}</b></li>
              {/each}
            </ul>
          </section>
        {/if}

        {#if ahead}
          <section class="card wcard" data-wr="ahead" aria-labelledby="wr-ahead">
            <h2 id="wr-ahead">{t('Looking ahead')}</h2>
            <p class="say">{aheadText}</p>
            <p class="cap"><Timer size={14} aria-hidden="true" />{ahead.plan.n ? tn(ahead.plan.n, 'Week {kw}: {n} session planned already ({h} h).', 'Week {kw}: {n} sessions planned already ({h} h).', { kw: ahead.kw, h: dauerSek(ahead.plan.mins * 60) }) : t('Week {kw}: nothing planned yet.', { kw: ahead.kw })}</p>
            <a class="more" href="#/flow/training" data-to-plan>{t('To the training plan')}<ChevronRight size={16} aria-hidden="true" /></a>
            <p class="cap">{t('Only a suggestion: you decide.')}</p>
          </section>
        {/if}
      </div>
      {@render after?.()}
    </CardFold>
  {:else}
    <Skeleton kind="home" rows={4} />
  {/if}
  {#if blatt}<TagesBlatt facts={dayFacts({ calc: sums, health: data.health, strip, log: data.log, names: ritNames, day: blatt, today })} first={monday} last={sunday} onday={(d) => (blatt = d)} onclose={() => (blatt = null)} />{/if}
  {#if whereOpen}<WeekWhere calc={sums} onclose={() => (whereOpen = false)} />{/if}
</section>

<style>
  /* the look of the other Aktiv pages (Week.svelte): calm cards, tokens only */
  .wrv {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    min-width: 0;
  }
  /* A computer from 1200 px (Platz besser nutzen): the short cards stand in two columns that fill up evenly (CSS columns, so a short card never leaves a hole under it
     like the old grid did; Noah «5a» 13.12.2026). The page keeps its order: first down the left column, then down the right one. The wide ones (the five numbers, the week
     strip, the long list «All you ticked», the tick history, the lines, the headings) span the whole width and cut the page into stretches that are filled evenly. */
  @media (min-width: 1200px) and (min-height: 501px) {
    .wrv {
      display: block;
      column-count: 2;
      column-gap: var(--sp-4);
    }
    /* the doubled class outweighs the «margin: 0» of the cards themselves (.wcard, .wn, .obs): without it the cards stood on each other (Impeccable Auswerten 01.01.2027, F1) */
    .wrv.wrv > :global(*) {
      column-span: all;
      margin-bottom: var(--sp-4);
    }
    /* a short card stands in a stretch between wide ones, alone: the second column would stay empty, so «My note» and «Observations» take the whole width like the wide ones */
    .wrv.wrv > :global(.rh),
    .wrv.wrv > :global(.wm),
    .wrv.wrv > :global(.tw),
    .wrv.wrv > :global(.hz),
    .wrv.wrv > :global([data-tagestotal]),
    .wrv.wrv > :global([data-wochenpensum]) {
      column-span: none;
      break-inside: avoid;
    }
  }
  .wr-h {
    margin: 0;
    font-size: var(--fs-section); font-weight: 700;
  }
  .ph {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .wlabel {
    margin: 0;
    min-width: 0;
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
  }
  .dg {
    margin-top: var(--sp-2);
    max-width: 22rem;
  }
  .wg-open {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    align-self: flex-start;
    min-height: var(--tap);
    margin-top: var(--sp-2);
    padding: 0 14px;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 600 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .mini {
    display: flex;
    align-items: flex-end;
    gap: 3px;
    block-size: 2.4rem;
    margin-top: var(--sp-2);
  }
  .mini i {
    flex: 1 1 0;
    min-inline-size: 0;
    border-radius: var(--r-1) var(--r-1) 0 0;
    background: color-mix(in srgb, var(--accent) 45%, var(--accent-soft));
  }
  .mini i.now {
    background: var(--accent);
  }
  .mini i.zero {
    background: var(--line);
  }
  .fb {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .quiet {
    margin: 0;
    padding: var(--sp-3) var(--sp-4);
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .wcard {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
    margin: 0;
    padding: var(--sp-4);
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
  }
  .cap {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .where {
    display: inline;
    min-height: 32px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .cap :global(svg) {
    flex: none;
  }
  .five {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--sp-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  @media (min-width: 700px) {
    .five {
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }
  }
  .five li {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    padding: var(--sp-3);
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  .satz {
    margin: 0;
    font: 600 var(--fs-body) / 1.4 var(--font-body);
    color: var(--ink);
  }
  .fl {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .fv {
    font: 700 var(--fs-section) / 1.2 var(--font-body);
  }
  .fv small {
    font: 500 var(--fs-small) / 1 var(--font-body);
    color: var(--ink-2);
  }
  .fa {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .fd {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 3px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  /* «gegen Vorwoche» names what the arrow compares with (Impeccable Auswerten 01.01.2027, Frage 5a) */
  .fd .fvs {
    flex-basis: 100%;
    font-size: inherit;
  }
  .strip {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .strip li {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }
  .sd {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .strip li.now .sd {
    color: var(--hi);
    font-weight: 600;
  }
  .cell {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 48px;
    overflow: hidden;
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  .fut .cell {
    border: 1.5px dashed var(--line);
    background: none;
  }
  .cell i {
    flex: 1;
  }
  .sv {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  /* calm tints of the one app colour (Noah «5a» 13.12.2026): training the strongest, recovery and meditation softer */
  .k-train {
    background: var(--accent);
  }
  .k-rest {
    background: color-mix(in srgb, var(--accent) 45%, var(--paper-2));
  }
  .k-mind {
    background: color-mix(in srgb, var(--accent) 22%, var(--paper-2));
  }
  .k-none {
    background: var(--paper-2);
    border: 1px solid var(--line);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2) var(--sp-4);
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .legend span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .dot {
    display: inline-block;
    width: 12px;
    height: 12px;
    border-radius: var(--r-1);
  }
  .two {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-4);
    align-items: start;
  }
  @media (min-width: 1000px) {
    .two {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .notes,
  .highs {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .notes li {
    padding: 10px 0 10px 14px;
    border-top: 1px solid var(--line);
    position: relative;
    overflow-wrap: break-word;
  }
  .notes li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 19px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--ink-3);
  }
  .notes li:first-child,
  .highs li:first-child {
    border-top: 0;
  }
  .highs li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: var(--sp-3);
    align-items: center;
    padding: 10px 0;
    border-top: 1px solid var(--line);
    color: var(--ink-2);
  }
  .hl {
    display: flex;
    flex-direction: column;
    min-width: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .hl a,
  .hl small {
    /* Notentest 30.11.2026 (C): a long name wraps instead of ending in «…» */
    overflow-wrap: break-word;
  }
  .hl a {
    color: var(--ink);
    font-size: var(--fs-body);
  }
  .highs b {
    color: var(--ink);
    font-weight: 600;
  }
  /* Notentest 30.11.2026 (C): on a phone the value sits under the name, so the whole name fits on one line */
  @media (max-width: 520px) {
    .highs li {
      grid-template-columns: auto minmax(0, 1fr);
      align-items: start;
    }
    .highs li b {
      grid-column: 2;
    }
  }
  .say {
    margin: 0;
  }
  .more {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    gap: 2px;
    min-height: var(--tap);
    color: var(--ink);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
  }
  .out {
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    padding: var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--paper-2);
    color: var(--ink-2);
    font: 400 var(--fs-small) / 1.45 var(--font-body);
    resize: vertical;
  }
  .cpy {
    align-self: flex-start;
  }
</style>
