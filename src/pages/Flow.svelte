<script>
  import KlappZeile from '../lib/ui/KlappZeile.svelte';
  /**
   * v0.51.0 «Im Flow – kleiner Start» (mockups ImFlow-Phone / -Desktop, approved 9.10.2026).
   * «Aktiv neu» (Noah 22.10.2026, spec «Aktiv-Bereich: Beschreibung»): Aktiv is the place to do things, with
   * four tabs (Heute, Meine Sportarten, Training, Erholung); what you look at is the place «Auswerten»
   * (pages/AuswertenStart.svelte and the addresses below marked «Auswerten»), the same addresses as before.
   *   #/flow             the start: «Heute abhaken» (the stopwatch in its head), «Diese Woche», the rings
   *   #/flow/sports      «Meine Sportarten» (pages/flow/MySports.svelte); #/flow/goals shows it too
   *   #/flow/sport/<id>  one sport with its goal, history, milestones, sport bag and blocks (pages/flow/Sport.svelte, lazy)
   *   #/flow/edit/<id>   edit one sport; #/flow/new a new one (the same form, empty)
   *   #/flow/activity    hobby pages 1: suggestions, ideas and connections (pages/flow/Activity.svelte), from «Meine Sportarten»
   *   #/flow/training    «Training» TR2: every Strava activity with its heart rate zones (pages/flow/Training.svelte);
   *                      …/a/<id> one activity (TR3, TrainingAct.svelte); …/w/<day|start|type> one workout of the Fitbit watch (TrainingWatch.svelte)
   *   #/flow/plans       «Trainingspläne»: sample plans for ultracycling, …/<id> one plan (pages/flow/TrainingPlans.svelte, lazy)
   *   #/flow/geschafft   «Geschafft» (Noah 19.11.2026 «1-5a»): the page after a tick, ?e=<entry id> (pages/flow/Geschafft.svelte, lazy)
   *   #/flow/jahr        «Mein Jahr» (Noah «1-5a» 01.01.2027): the bike year looked back on, offers for the goals of the next year (pages/flow/Jahr.svelte, lazy)
   *   #/flow/ziele       «Ziele im Blick» (Noah 05.12.2026 «1c 2c»): where you are on course, where a little gas fits (pages/flow/Ziele.svelte, lazy)
   *   #/flow/trainingsplan  «Mein Trainingsplan» (Noah 21.11.2026 «ich möchte alle entwürfe 1-3 umsetzen», S6): plan and what you did on one page, only to look at (pages/flow/Meinplan.svelte, lazy)
   *   #/flow/wochenplan  «Wochenplan» (Noah 09.11.2026): hours per week → units with times, +/− per unit (pages/flow/Wochenplan.svelte, lazy)
   *   #/flow/rest        «Erholung» (mockup AK2): the recovery ring, a pause hint, ticks (pages/flow/Rest.svelte)
   *   #/flow/week        v0.130.0 «Woche» (mockup AK1): the week with fixed dates and suggestions (pages/flow/Week.svelte)
   *   #/flow/review/alle «Alle Beobachtungen» of a week by theme (?w=)
   *   #/flow/review/obs  «Alle Zahlen dahinter» of one observation (?kind=&w=)
   *   #/flow/review/tile «Verlauf und alle Zahlen» of one tile or sentence (?k=&w=)
   *   #/flow/review      «Wochenrückblick» (W1–W6, Noah 15.10.2026 «1-5 a»), ?w=<Monday> (lib/flow/WochenRueckblick.svelte, at the end of Auswerten › Woche since 29.11.2026)
   *   #/flow/bags        «Sporttasche» (mockup AK3): a packing list per sport (pages/flow/Bags.svelte)
   *   #/flow/challenges  «Challenges» (Noah 21.11.2026 «4a»): Draussen and own daily goals with «Tick off» (pages/flow/Challenges.svelte, lazy)
   *   #/flow/gipfelbuch/karte  «Gipfel-Karte mit Lücken» (Noah 24.11.2026): the summits and passes on the map, the gaps near you, tours toward them (pages/flow/GipfelKarte.svelte, lazy)
   *   #/flow/gipfelbuch/<id>  «Eine Seite pro Gipfel» (Noah 24.11.2026): one place with its visits, photos and notes (pages/flow/GipfelOrt.svelte, lazy)
   *   #/flow/gipfelbuch  v0.165.0 «Gipfelbuch für alle»: passes, summits, trails and places of every sport (pages/flow/Gipfelbuch.svelte)
   *   #/flow/act/<id>    hobby pages 2: Meditation's own page (Meditation.svelte, B1); …/timer the
   *                      intervals (MedTimer.svelte, B2); the running session is in FlowLayer (B7)
   *   …/done/<sid>       hobby pages 3: the evaluation after the gong (MedDone.svelte, B3)
   *   …/log              hobby pages 3: the log, list · calendar · chart (MedLog.svelte, B4 + B6)
   *   …/s/<sid>          hobby pages 3: one session in full (MedSession.svelte, B5)
   *   …/muster           v0.105.0 Design-Refresh P8 (A14c): the patterns of the log (MedPatterns.svelte)
   *   …/rueckblick       «Meditation» (mockup ME3): the Rückblick by week, month or year (MedReview.svelte)
   *   …/mehr             v0.86.0 «Meditation einfach»: «Mehr», the rare things folded (MedMore.svelte, C)
   * Auswerten:
   *   #/flow/form        «Form und Erholung» (Noah 20.10.2026): readiness, 12 weeks, tour readiness (pages/flow/Form.svelte, lazy)
   *   #/flow/stats/<id>  Körperwerte and the Garmin-Übersicht of one sport (pages/flow/Stats.svelte, lazy)
   *   #/flow/auswertung  «Haken ausgewertet»: what you tick, evaluated like a ride (pages/flow/TickReview.svelte, lazy)
   *   #/flow/milestones  all milestones (pages/flow/Milestones.svelte), ?act=, ?tune=1; #/flow/trophies the trophies
   *   #/flow/ideen       «Meine Ideen» (HN4c): tips for the balance and the own ideas list (pages/flow/Ideas.svelte)
   * The rules are pure and tested (lib/flow.js, flowcheck.js, flowtimer.js, flowbowl.js).
   */
  import Ideas from './flow/Ideas.svelte';
  import LiveStart from '../lib/live/LiveStart.svelte';
  import { Plus, Snowflake, ChevronRight } from '@lucide/svelte';
  import { inSeason } from '../lib/ski.js';
  import { flowQuery, seedIfNeeded } from '../lib/flow/data.svelte.js';
  import { restRows } from '../lib/flow/restlist.js';
  import { flowStates, rings as ringsOf } from '../lib/flow.js';
  import { weekShare } from '../lib/flow/weekunits.js';
  import { shareLine } from '../lib/woche/words.js';
  import { ringHrefs, ringParts, TICKS_HREF } from '../lib/flow/ringweg.js';
  import { openTimer, actName } from '../lib/flow/ui.svelte.js';
  import Rings from '../lib/flow/Rings.svelte';
  import TickGrid from '../lib/flow/TickGrid.svelte';
  import OutdoorCard from '../lib/home/OutdoorCard.svelte'; // Challenges (Noah 22.11.2026): running challenges can be ticked off here too
  import ZielCards from '../lib/challenges/ZielCards.svelte';
  import PullRefresh from '../lib/home/PullRefresh.svelte'; // pull down: sync phone and computer (Noah 10.11.2026 «ja»)
  import SyncLine from '../lib/flow/SyncLine.svelte'; // «Abgeglichen vor 12 s» (Noah 10.11.2026)
  import WeekGlance from '../lib/flow/WeekGlance.svelte';
  import RestWoche from '../lib/flow/RestWoche.svelte';
  import JahresZeile from '../lib/flow/JahresZeile.svelte';
  import Sec from '../lib/flow/kit/Sec.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import HintCard from '../lib/pageinfo/HintCard.svelte';
  import { seasonNow } from '../lib/flow/aktiv.js';
  import MedStartSheet from '../lib/flow/MedStartSheet.svelte';
  import { isMedAct } from '../lib/flow/hobby/medstart.js';
  import ActEditor from '../lib/flow/ActEditor.svelte';
  import Activity from './flow/Activity.svelte';
  import MySports from './flow/MySports.svelte';
  import DoppeltZeile from '../lib/flow/DoppeltZeile.svelte'; // «Zusammenlegen?» (Noah 27.11.2026 «3a»): the same sport twice
  import FitbitZaehlen from '../lib/flow/FitbitZaehlen.svelte'; // «Zählen?» (Noah 27.11.2026 «2a»): the watch workouts without a tick, under the tiles
  import FeelAsk from '../lib/training/plans/FeelAsk.svelte'; // «Von selbst» (T3): «How was it?» about the newest Strava activity
  import Training from './flow/Training.svelte';
  import TrainingAct from './flow/TrainingAct.svelte';
  import Milestones from './flow/Milestones.svelte';
  import Trophies from './flow/Trophies.svelte';
  import Gipfelbuch from './flow/Gipfelbuch.svelte';
  import Week from './flow/Week.svelte';
  import Bags from './flow/Bags.svelte';
  import Rest from './flow/Rest.svelte';
  import TickSuggest from '../lib/strava/TickSuggest.svelte';
  import Meditation from './flow/Meditation.svelte';
  import MedTimer from './flow/MedTimer.svelte';
  import MedDone from './flow/MedDone.svelte';
  import MedLog from './flow/MedLog.svelte';
  import MedSession from './flow/MedSession.svelte';
  import MedMore from './flow/MedMore.svelte';
  import MedPatterns from './flow/MedPatterns.svelte';
  import MedReview from './flow/MedReview.svelte';
  import PinnedLists from '../lib/merken/PinnedLists.svelte';
  import AllHere from '../lib/ui/AllHere.svelte'; // «Alles hier» on top of Aktiv (Noah 03.11.2026 «1a»)
  import WeekGoals from '../lib/flow/WeekGoals.svelte'; // Aktiv 4b (Noah 05.11.2026): own goals for the week Monday to Sunday
  import NachtragHint from '../lib/flow/NachtragHint.svelte'; // Gestern nachtragen (Noah 21.11.2026): the morning hint «Gestern nichts abgehakt?»
  import RuhetagHint from '../lib/flow/RuhetagHint.svelte'; // Aktiv 4a (Noah 05.11.2026): after three hard days one gentle line
  import { sportHref } from '../lib/flow/mysports.js';
  import { localDay } from '../lib/localday.js';
  import { sonntagsFaden } from '../lib/sonntag.js';
  import { phone, cols } from '../lib/media.svelte.js';
  import LinkRow from '../lib/ui/LinkRow.svelte';
  import { t, tn, locale } from '../lib/i18n.svelte.js';

  let { sub = '' } = $props();
  const today = localDay();
  const q = flowQuery(today);
  const data = $derived($q);
  $effect(() => {
    seedIfNeeded(data);
  });
  const states = $derived(data ? flowStates(data.acts, data.log, today, data.tripDays) : []);
  const live = $derived(states.filter((s) => !s.resting));
  const rings = $derived(ringsOf(states, data?.log ?? [], today));
  const ringSports = $derived(ringParts(states)); // «Zahl mit Weg» (Noah «2a»): a ring with several sports folds open
  const ringLinks = $derived(ringHrefs(states)); // «Zahl mit Weg»: a tap on a ring row leads to its value in Analyse
  // WS6 (Noah 3a): what counts for «Erholung», in the fold under the rings, with «zuletzt am»
  const faden = sonntagsFaden();
  const rest = $derived(restRows(states, data?.log ?? [], today));
  const lastLine = (r) => (r.last ? [t('last {date}', { date: fmt(r.last.day, { weekday: 'short', day: 'numeric', month: 'short' }) }), r.last.min ? t('{n} min', { n: r.last.min }) : ''].filter(Boolean).join(' · ') : t('not yet'));
  const fmt = (d, o) => new Date(`${d}T00:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', ...o });
  const season = $derived(data ? seasonNow(data.acts, today) : null);
  // Noah 08.11.2026 «1-5 a»: ONE number for the goals of the week: all goals. The head, «Heute abhaken», the week card
  // («12 goals open») and the week review («1 of 13») all count the same 13; only the ring «Bewegen» says it counts its part.
  // V3 (Noah «3a» of the Vereinfachen order): ONE number for the week, «k of n units» Monday to Sunday (ticked and planned);
  // the goals themselves stay on the week page («Goals this week») and the rings keep their own 7-day window.
  const share = $derived(data && $weekShare ? $weekShare : null); // «x von y geplanten Einheiten» (Noah «a» 14.12.2026): the one place wochenzahlen.js; empty until it is read
  const moveLine = $derived(share && (share.of || share.extra) ? t('this week {share} (Mon to Sun)', { share: shareLine(share) }) : '');
  // Impeccable Aktiv (Noah «1-5a» 29.12.2026, F2): the number of the week stands once, in the head of the week card; the line under the title says only the day and the season
  const todayLine = $derived(
    [fmt(today, { weekday: 'long', day: 'numeric', month: 'short' }), season ? (season.half === 'summer' ? t('Summer') : t('Winter')) : ''].filter(Boolean).join(' · '),
  );
  // Impeccable Aktiv (Noah «1-5a» 29.12.2026, F-Kleinigkeiten): the line «Tap ticks · long press …» under the tiles stands until the first tick, then it is known
  const hasTicked = $derived(!!data && data.log.length > 0);
  const tickSub = $derived(moveLine ? `${moveLine.charAt(0).toUpperCase()}${moveLine.slice(1)}` : '');

  // hobby pages 1: the sub address may carry a query (#/flow/milestones?act=meditation)
  const route = $derived(sub.split('?')[0].split('/'));
  const params = $derived(new URLSearchParams(sub.split('?')[1] ?? ''));
  const editId = $derived(route[0] === 'edit' ? decodeURIComponent(route[1] ?? '') : route[0] === 'new' ? 'new' : null);
  // «Aktiv neu»: the editor leads back to the sport's page when it was opened there
  const editBack = $derived(params.get('from') === 'sport' && editId && editId !== 'new' ? sportHref({ id: editId }) : params.get('from') === 'activity' ? '#/flow/activity' : '');

  /* v0.86.0 «Meditation einfach»: a tap on Meditation in «Heute abhaken» opens the start sheet (mockup A) */
  let medFor = $state(null);
  const medSt = $derived(medFor ? (states.find((s) => s.act.id === medFor) ?? null) : null);
  const hasMed = $derived(live.some((s) => isMedAct(s.act)));
</script>

{#if route[0] === 'training' && route[1] === 'a'}
  {#key sub}<TrainingAct id={decodeURIComponent(route[2] ?? '')} />{/key}
{:else if route[0] === 'training' && route[1] === 'w'}
  <!-- «Fitbit-Einheiten mit Pulsverlauf» (Noah 01.12.2026): one workout of the watch, loaded only when opened -->
  {#await import('./flow/TrainingWatch.svelte') then m}{#key sub}<m.default id={decodeURIComponent(route[2] ?? '')} />{/key}{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'alle'}
  <!-- «Alle Aktivitäten» (Noah 23.12.2026 «1c»): one table of everything done; loaded only when opened -->
  {#await import('./flow/AlleAktivitaeten.svelte') then m}<m.default {params} />{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'training'}
  <Training {params} />
{:else if route[0] === 'plans'}
  <!-- «Trainingspläne» (Noah 19.10.2026): loaded only when opened -->
  {#await import('./flow/TrainingPlans.svelte') then m}{#key route[1]}<m.default id={decodeURIComponent(route[1] ?? '')} {params} />{/key}{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'geschafft'}
  <!-- «Geschafft» (Noah 19.11.2026 «1-5a», T1): the page after a tick; loaded only when opened -->
  {#await import('./flow/Geschafft.svelte') then m}<m.default {params} />{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'jahr'}
  <!-- «Mein Jahr» (Noah «1-5a» 01.01.2027): the year looked back on and offers for the next goals; loaded only when opened -->
  {#await import('./flow/Jahr.svelte') then m}<m.default />{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'ziele'}
  <!-- «Ziele im Blick» (Noah 05.12.2026 «1c 2c»): where you are on course and where a little gas fits; loaded only when opened -->
  {#await import('./flow/Ziele.svelte') then m}<m.default />{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'trainingsplan'}
  <!-- «Mein Trainingsplan» (Noah 21.11.2026, S6): loaded only when opened -->
  {#await import('./flow/Meinplan.svelte') then m}<m.default />{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'wochenplan'}
  <!-- «Wochenplan» (Noah 09.11.2026): loaded only when opened -->
  {#await import('./flow/Wochenplan.svelte') then m}<m.default />{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'form'}
  <!-- «Form und Erholung» (Noah 20.10.2026 «3a»): loaded only when opened -->
  {#await import('./flow/Form.svelte') then m}<m.default />{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'stats'}
  <!-- Garmin-Übersicht: one sport or the heart rate, 7 days / 4 weeks / 1 year -->
  {#await import('./flow/Stats.svelte') then m}{#key route[1]}<m.default id={decodeURIComponent(route[1] ?? 'bike')} />{/key}{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'auswertung'}
  <!-- «Auswertung wie Training» (Noah 20.10.2026): what you tick, evaluated like a ride; loaded only when opened -->
  {#await import('./flow/TickReview.svelte') then m}<m.default {params} />{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'sports' || route[0] === 'goals'}
  <!-- «Aktiv neu» (Noah 22.10.2026 «4a»): «Ziele», «Aktivität» and «Sportarten» are one list «Meine Sportarten» -->
  <MySports />
{:else if route[0] === 'sport'}
  {#await import('./flow/Sport.svelte') then m}{#key route[1]}<m.default id={decodeURIComponent(route[1] ?? '')} />{/key}{/await}
{:else if route[0] === 'activity'}
  <Activity />
{:else if route[0] === 'milestones'}
  <Milestones {params} />
{:else if route[0] === 'challenges'}
  <!-- «Challenges» (Noah 21.11.2026 «4a»): the page of every challenge with a daily goal; loaded only when opened -->
  {#await import('./flow/Challenges.svelte') then m}<m.default />{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'trophies'}
  <Trophies {params} />
{:else if route[0] === 'gipfelbuch' && route[1] === 'karte'}
  <!-- «Gipfel-Karte mit Lücken» (Noah 24.11.2026): the map of summits and passes; loaded only when opened -->
  {#await import('./flow/GipfelKarte.svelte') then m}<m.default />{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'gipfelbuch' && route[1]}
  <!-- «Eine Seite pro Gipfel» (Noah 24.11.2026): one place of the summit book with its visits; loaded only when opened -->
  {#await import('./flow/GipfelOrt.svelte') then m}{#key route[1]}<m.default id={decodeURIComponent(route[1])} />{/key}{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'gipfelbuch'}
  <Gipfelbuch {params} />
{:else if route[0] === 'week'}
  <Week {params} />
{:else if route[0] === 'review' && route[1] === 'alle'}
  <!-- «Alle Beobachtungen» (Noah 09.12.2026): every observation of a week by theme; loaded only when opened -->
  {#await import('../lib/lernen/ObsAlle.svelte') then m}{#key sub}<m.default {params} />{/key}{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'review' && route[1] === 'obs'}
  <!-- «Alle Zahlen dahinter» (Noah 01.11.2026 «2a»): one observation of a week; loaded only when opened -->
  {#await import('../lib/lernen/ObsDetail.svelte') then m}{#key sub}<m.default {params} />{/key}{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'review' && route[1] === 'tile'}
  <!-- «Verlauf und alle Zahlen» (Noah 02.11.2026 «1a»): one tile or sentence of a week over 8 weeks; loaded only when opened -->
  {#await import('../lib/flow/WeekDetail.svelte') then m}{#key sub}<m.default {params} />{/key}{:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
{:else if route[0] === 'bags'}
  <Bags {params} />
{:else if route[0] === 'rest'}
  <Rest />
{:else if route[0] === 'ideen'}
  <Ideas />
{:else if route[0] === 'act' && route[2] === 'done'}
  {#key sub}<MedDone actId={decodeURIComponent(route[1] ?? '')} id={decodeURIComponent(route[3] ?? '')} {params} />{/key}
{:else if route[0] === 'act' && route[2] === 'log'}
  {#key sub}<MedLog actId={decodeURIComponent(route[1] ?? '')} {params} />{/key}
{:else if route[0] === 'act' && route[2] === 's'}
  {#key sub}<MedSession actId={decodeURIComponent(route[1] ?? '')} id={decodeURIComponent(route[3] ?? '')} />{/key}
{:else if route[0] === 'act' && route[2] === 'muster'}
  {#key sub}<MedPatterns actId={decodeURIComponent(route[1] ?? '')} />{/key}
{:else if route[0] === 'act' && route[2] === 'mehr'}
  {#key sub}<MedMore actId={decodeURIComponent(route[1] ?? '')} {params} />{/key}
{:else if route[0] === 'act' && route[2] === 'rueckblick'}
  <!-- «Meditation» (mockup ME3): the Rückblick by week, month or year -->
  {#key sub}<MedReview actId={decodeURIComponent(route[1] ?? '')} />{/key}
{:else if route[0] === 'act' && route[2] === 'timer'}
  {#key sub}<MedTimer actId={decodeURIComponent(route[1] ?? '')} {params} />{/key}
{:else if route[0] === 'act'}
  {#key route[1]}<Meditation actId={decodeURIComponent(route[1] ?? 'meditation')} />{/key}
{:else if editId}
  {#if data}<ActEditor id={editId} acts={data.acts} log={data.log} {today} tripDays={data.tripDays} back={editBack} group={params.get('group') ?? ''} />{/if}
{:else}
  <div class="flow">
    <PullRefresh />
    <header class="ph">
      <h1 class="title">{t('Active|place')}</h1>
      <p class="sub" data-today-line>{todayLine}</p>
      <!-- «Skitouren»: in season (November–May) one small row to Touren › Skitouren -->
      {#if inSeason(today)}<a class="skl" href="#/ski" data-to="ski"><Snowflake size={16} aria-hidden="true" />{t('Plan a ski tour')}<ChevronRight size={16} aria-hidden="true" /></a>{/if}
      <!-- Paket U3 «Live-Karte» (Noah 19.10.2026 «5a» «Aktiv „Ausfahrt starten"»): one small line to the live map -->
      <LiveStart />
      {#await import('../lib/wetter/DraussenTipp.svelte') then m}<m.default />{:catch}{/await}
    </header>

    {#if data && !states.length}
      <Empty icon={Plus} text={t('No sports yet. Add the first one: name, goal, done.')} action={{ label: t('New sport'), href: '#/flow/new' }} />
      <FeelAsk />
      <HintCard page="aktiv" intro="aktiv" />
    {:else if data}
      <!-- «Aktiv neu» (Noah 22.10.2026, spec «Startseite Aktiv»): one question, «Was mache ich heute, und bin ich im
           Soll?», in three parts: tick off today, this week, the rings. The form card, Strava, «Wi gaht's?» and the
           tiles moved to Auswerten; the lake and the air to the weather page. -->
      <RuhetagHint {today} />
      <NachtragHint {today} log={data.log} acts={live.map((s) => s.act)} />
      {#snippet ringeSec()}
        <Sec id="ring-h" title={t('Rings')} sub={t('this week against your goals')} more={{ href: '#/flow/form', label: t('See your form') }}>
          <div class="card ringc">
            <Rings {rings} size={phone.matches ? 112 : 140} quiet hrefs={ringLinks} parts={ringSports} nameOf={actName} allHref={TICKS_HREF} />
            <!-- WS6 (Noah 3a): what counts for «Erholung», with «zuletzt am» -->
            {#if rest.length}
              <details class="restf" data-rest>
                <KlappZeile><span>{t('What counts for recovery')}</span><small class="num">{t('this week')}</small></KlappZeile>
                <ul>
                  {#each rest as r (r.act.id)}
                    <li><span>{actName(r.act)}</span><small class="num">{lastLine(r)}</small></li>
                  {/each}
                </ul>
                <a class="link" href="#/flow/sports">{t('Change in My sports')}</a>
              </details>
            {/if}
            <!-- «Was zählt wofür?» (spec «Ringe»): what each ring counts -->
            <details class="restf" data-ring-help>
              <KlappZeile><span>{t('What counts for what?')}</span></KlappZeile>
              <p class="rhelp">{t('Each ring shows this week, Monday to Sunday, against your goals: Move (sport and training), Mindful (meditation) and Recovery (sauna, walks, sleep). A full ring means every goal of that ring is on track.')}</p>
              <a class="link" href="#/flow/sports">{t('Change in My sports')}</a>
            </details>
          </div>
        </Sec>
      {/snippet}
      <div class="lay">
        <div class="col">
          <!-- the stopwatch sits in the head of this part (was Aktiv › Mehr › Stoppuhr) -->
          <Sec id="tick-h" quiet title={t('Tick off today')} sub={tickSub} edit={{ href: '#/flow/sports', label: t('Edit|acts') }} more={{ label: t('Stopwatch'), onclick: () => openTimer() }}>
            <!-- the help line (spec «Heute abhaken»), the same as on Heute -->
            <TickGrid states={live} {today} cols={phone.matches ? 2 : 4} compact help={!hasTicked} medHelp={hasMed} jump onmed={(s) => (medFor = s.act.id)} />
            <SyncLine />
            <!-- «Challenges» (Noah 22.11.2026): running challenges (Outdoors, own daily goals) with «Tick off», only when one runs -->
            <div class="chal" data-aktiv-challenges>
              <OutdoorCard {today} offerLine={false} fold />
              <ZielCards {today} skipMed={hasMed} />
            </div>
            <!-- package G #156: Strava activities waiting for «Count» (only when ticking is set to «suggest first») -->
            <TickSuggest />
          </Sec>
          <!-- «Heute abhaken: Kacheln zuerst» (Noah 24.11.2026 «1-5a»): the tiles stand right under the help line; the question
               «Wie war's?» of a new Strava activity (T3, three words, for every sport) and the Einstieg of Aktiv
               (Noah 19.10 «2a», after the first visit one quiet line) come below them -->
          <FeelAsk />
          <FitbitZaehlen />
          <DoppeltZeile />
          <HintCard page="aktiv" intro="aktiv" />
          <!-- Impeccable Aktiv 2 (Noah «1b 2a 3a 4a 5a» 01.01.2027, F4): on a computer «Rings» stands at the end of the left column so both columns end alike; on a phone it stays after «My week goals» -->
          {#if cols.matches}{@render ringeSec()}{/if}
        </div>
        <div class="col">
          <Sec id="week-h" title={t('This week')} sub={t('your ticks and fixed dates · a tap plans the week')}>
            <WeekGlance acts={data.acts} {states} log={data.log} {today} share={$weekShare ?? null} />
            <!-- Impeccable Aktiv 3 (Noah «alles umsetzen» 01.01.2027): from Thursday one quiet line offers to plan the open goals on the days left (a tap, Undo) -->
            <RestWoche acts={data.acts} {states} log={data.log} {today} />
            <!-- «Aktiv und Auswerten» 3a (Noah 03.11.2026): the way to the Wochenrückblick starts here; «Planen und Rückschau vereinen» 4a (Noah 27.11.2026):
                 two links, «Meine Woche» (Training › Woche with the tabs Mein Trainingsplan and Trainingspläne) and the Wochenrückblick;
                 from Friday evening to Monday the Sunday thread says the week is nearly over -->
            {#if faden}<a class="faden" href="#/auswerten/woche" data-week-faden>{t(faden.text)}<ChevronRight size={16} aria-hidden="true" /></a>{/if}
            <LinkRow class="wklinks" fill style="margin-top: var(--sp-1)">
              <a class="btn btn-link sm" href="#/flow/geschafft" data-to-geschafft>{t('Done|page')}<ChevronRight size={16} aria-hidden="true" /></a>
              <a class="btn btn-link sm" href="#/flow/training" data-to-planen>{t('My week|plan')}<ChevronRight size={16} aria-hidden="true" /></a>
              <a class="btn btn-link sm" href="#/auswerten/woche" data-to-review>{t('Week in review')}<ChevronRight size={16} aria-hidden="true" /></a>
            </LinkRow>
          </Sec>
          <WeekGoals acts={data.acts} log={data.log} tripDays={data.tripDays} {today} />
          <JahresZeile {today} />
          {#if !cols.matches}{@render ringeSec()}{/if}
        </div>
      </div>
    {/if}
    <!-- «Auswerten aufräumen» 5a (Noah 07.11.2026): a list pinned to «Aktiv» stands here, not on Auswerten -->
    <PinnedLists place="active" />
    <!-- Hilfen neu 1b (Noah 21.11.2026): «Alles hier» at the end of the page, as one line -->
    <AllHere area="aktiv" />
  </div>
{/if}

{#if medSt}<MedStartSheet st={medSt} {today} onclose={() => (medFor = null)} />{/if}

<style>
  /* v0.105.0 Design-Refresh P8 «Aktiv» (A1, A5): the page head, two columns (the main column and the
     side column), white cards; one column on a phone */
  .flow {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 1240px;
    margin: 0 auto;
    min-width: 0;
  }
  /* 0.136.0: on a phone the small running clock floats over the page end; room below the last tiles */
  @media (max-width: 719px) {
    .flow {
      padding-bottom: 72px;
    }
  }
  .ph .sub {
    margin: var(--sp-1) 0 0;
    color: var(--ink-3);
    font: 400 var(--fs-body) / 1.45 var(--font-body);
  }
  /* Challenges on Aktiv: the cards stand under the tiles; without a running challenge the box is empty and takes no room */
  .chal {
    display: grid;
    gap: var(--sp-2);
  }
  .chal:has(> :global(section)) {
    margin-top: var(--sp-3);
  }
  .lay {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-5);
    align-items: start;
  }
  @media (min-width: 1000px) {
    .lay {
      grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
    }
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: var(--sp-5);
    min-width: 0;
  }
  .hint {
    margin: var(--sp-2) 2px 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  /* «Aktiv und Auswerten» 3a: links under the week card (one row of chips on a phone, `LinkRow`, Noah «3a» 01.01.2027) */
  /* On a phone the three chips share one row only without the chevrons (they would need 385 of 358 px). */
  @media (max-width: 700px) {
    :global(.wklinks .btn svg) {
      display: none;
    }
  }
  .faden {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
    min-height: var(--tap);
    margin-top: var(--sp-2);
    padding: 0 var(--sp-4);
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    color: var(--ink);
    font-weight: 600;
    text-decoration: none;
  }
  .ringc {
    padding: var(--sp-4) var(--sp-5);
  }
  .restf {
    margin-top: var(--sp-3);
    border-top: 1px solid var(--line);
  }
  .restf small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .restf ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .restf li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .restf li small {
    text-align: right;
  }
  .restf .link {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
  }
  .rhelp {
    margin: 0 0 var(--sp-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .skl {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    color: var(--accent);
    font-size: var(--fs-small);
    font-weight: 600;
    text-decoration: none;
  }
</style>
