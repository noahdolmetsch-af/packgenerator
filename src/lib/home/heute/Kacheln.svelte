<script module>
  // Heute in Bausteine (Noah 29.11.2026 «a»): a new tile of the wall docks itself: a file in ./kacheln/ with «export const id = 'name'» in its
  // module script (the same id as its row in lib/home/tiles.js). It is drawn when none of the tiles below knows the id. See README.md.
  const found = import.meta.glob('./kacheln/*.svelte', { eager: true });
  const DOCKED = Object.fromEntries(Object.values(found).filter((m) => m.id).map((m) => [m.id, m.default]));
</script>

<script>
  import MeineTour from '../MeineTour.svelte';
  import { moodOf } from '../heutebild.js';
  import { openTrip, openNew, openPlay, openData } from '../../nav.js';
  import KmCard from '../KmCard.svelte';
  import { phone } from '../../media.svelte.js';
  import { Check } from '@lucide/svelte';
  import BalanceTile from '../BalanceTile.svelte';
  import FlowCard from '../FlowCard.svelte';
  import TagesKarte from '../TagesKarte.svelte';
  import { t, nameOf } from '../../i18n.svelte.js';
  import { countUse } from '../usage.js';
  import DuTile from '../DuTile.svelte';
  import BodyTile from '../BodyTile.svelte';
  import DueToday from '../DueToday.svelte';
  import { MERKEN_KEY } from '../../merkendb.js';
  import HakenBlock from '../HakenBlock.svelte';
  import ActsTile from '../ActsTile.svelte';
  import { HABITS_KEY } from '../habits.js';
  import AktivTile from '../AktivTile.svelte';
  import SeriesTile from '../SeriesTile.svelte';
  import NewsTile from '../NewsTile.svelte';
  import { TILE } from '../tiles.js';
  import HabitCards from '../HabitCards.svelte';
  import MedTile from '../MedTile.svelte';
  import SmallTile from '../SmallTile.svelte';
  import SkiTile from '../SkiTile.svelte';
  import BikeCards from '../BikeCards.svelte';
  import YearRow from '../YearRow.svelte';
  import { todayTrip, liveHref } from '../../live/start.js';
  import { suggest } from '../../clear/suggest.svelte.js';
  import TodaySuggest from '../TodaySuggest.svelte';
  import TipWeek from '../../clear/TipWeek.svelte';
  import RoutineTile from '../RoutineTile.svelte';
  import WeighTile from '../WeighTile.svelte';
  import VitalsTile from '../VitalsTile.svelte';
  import HeuteCheckTile from '../HeuteCheckTile.svelte';
  import MomentTile from '../MomentTile.svelte';
  import SpruchTile from '../SpruchTile.svelte';
  import { packedOf, homeTrips } from '../heute.js';
  import DiscoverTile from '../DiscoverTile.svelte';
  import { wochentraum } from '../../dreams/wochentraum.js';
  import WochenTraumTile from '../WochenTraumTile.svelte';
  import Vo2Tile from '../Vo2Tile.svelte';
  import DataWidget from '../../wohl/DataWidget.svelte';
  import WeekTile from '../WeekTile.svelte';
  import MonthTile from '../MonthTile.svelte';
  import NextMsTile from '../NextMsTile.svelte';
  import { strava } from '../../strava/client.svelte.js';
  import StravaTile from '../../strava/StravaTile.svelte';
  import RoundTile from '../RoundTile.svelte';
  import ChronikKarte from '../../lernen/ChronikKarte.svelte';
  import PinsTile from '../PinsTile.svelte';
  import { FUNCTIONS } from '../functions.js';
  import TourKarte from './TourKarte.svelte';
  import JetztKarte from './JetztKarte.svelte';
  import { heute } from './kontext.js';

  const h = heute();
  let { x } = $props(); // the tile of the wall (id, size, …)
  const S = $derived(h.S);
  const allTrips = $derived(h.allTrips);
  const backup = $derived(h.backup);
  const badges = $derived(h.badges);
  const bikes = $derived(h.bikes);
  const bild = $derived(h.bild);
  const bildInCard = $derived(h.bildInCard);
  const bildTrip = $derived(h.bildTrip);
  const careRows = $derived(h.careRows);
  const debrief = $derived(h.debrief);
  const debriefs = $derived(h.debriefs);
  const demoQ = h.demoQ;
  const due = $derived(h.due);
  const evening = $derived(h.evening);
  const favLive = $derived(h.favLive);
  const fc = $derived(h.fc);
  const fnSub = h.fnSub;
  const focus = $derived(h.focus);
  const hrs = h.hrs;
  const important = $derived(h.important);
  const items = $derived(h.items);
  const itemsById = $derived(h.itemsById);
  const loaded = $derived(h.loaded);
  const meineCard = $derived(h.meineCard);
  const milestones = $derived(h.milestones);
  const momentOnce = $derived(h.momentOnce);
  const newTile = h.newTile;
  const newsDays = $derived(h.newsDays);
  const next = $derived(h.next);
  const nextBike = h.nextBike;
  const notes = $derived(h.notes);
  const now = $derived(h.now);
  const on = h.on;
  const onWall = $derived(h.onWall);
  const packed = $derived(h.packed);
  const place = $derived(h.place);
  const ready = $derived(h.ready);
  const ridesQ = h.ridesQ;
  const runFn = h.runFn;
  const seriesParty = $derived(h.seriesParty);
  const showFirst = $derived(h.showFirst);
  const shown = $derived(h.shown);
  const shownWall = $derived(h.shownWall);
  const spDue = $derived(h.spDue);
  const startQuick = h.startQuick;
  const stepHere = h.stepHere;
  const suggestion = $derived(h.suggestion);
  const tasks = $derived(h.tasks);
  const tipUsed = $derived(h.tipUsed);
  const today = $derived(h.today);
  const tomorrowTrip = $derived(h.tomorrowTrip);
  const tripMerged = $derived(h.tripMerged);
  const trips = $derived(h.trips);
  const tripsDone = $derived(h.tripsDone);
  const used = $derived(h.used);
  const visits = $derived(h.visits);
  const weight = $derived(h.weight);
  const wochen = $derived(h.wochen);
  const wx = $derived(h.wx);
</script>

{#if x.id === 'meinetour'}{#if meineCard && bildTrip}<div class="stack"><MeineTour trip={bildTrip} card={meineCard} {now} {today} season={momentOnce} pack={tripMerged ? { packed, weight } : null} route={tripMerged && h.prof && bildTrip.route?.km ? { km: bildTrip.route.km, gainM: bildTrip.route.gainM, points: h.prof } : null} more={tripMerged ? h.moreTours : 0} bild={bildInCard ? { line: bild, mood: moodOf(now.getHours(), wx?.dry === false), weather: '', href: stepHere(bildTrip).href, onopen: () => openTrip(bildTrip.id) } : null} />{#if tripMerged && ready}<KmCard {today} />{/if}</div>{/if}
{:else if x.id === 'trip'}
  <!-- Start-Karten ST1/ST2 (HN4): the card travels with the trip card, right before it (with one tour: with «Meine Tour») -->
  {#if focus || shown || (loaded && !showFirst)}<div class="stack"><TourKarte half={x.size === 'l' && !phone.matches} />{#if ready && x.size !== 'l'}<KmCard {today} />{/if}</div>{/if}
{:else if x.id === 'important'}<JetztKarte line={x.size === 'long'} />
{:else if x.id === 'flow'}
  {#if x.join}
    <!-- 4a: the balance inside; its own data-tile so a long press on it customises the balance -->
    <!-- Tages-Check T3b (Noah 18.10.2026 «2b»): the big balance ring first, in place of the 3 small Im-Flow rings -->
    {#snippet balAside()}<div class="joined" data-tile="balance" data-size={x.join}><BalanceTile {today} size="l" isnew={newTile('balance')} {bikes} {tripsDone} bare big /></div>{/snippet}
    <FlowCard {today} round={!onWall.has('daycard')} aside={balAside} rings={false} asideFirst />
  {:else}<FlowCard {today} round={!onWall.has('daycard')} rings={!onWall.has('balance')} />{/if}
{:else if x.id === 'daycard'}<TagesKarte {today} {now} {fc} {items} {trips} {bikes} {tasks} {visits} rides={$ridesQ ?? []} idea={suggestion ? { text: t('Ride up to {h} h with the {bike}, today', { h: hrs(suggestion.hours), bike: suggestion.bike.name }) } : null} onquick={startQuick} onplan={() => (countUse('trip'), openNew('list'))} onother={suggestion ? nextBike : null} onkm={() => (countUse('km'), openNew('km'))} {debrief} care={careRows} careN={due.points} careInJetzt={h.careInJetzt} hasPlace={h.hasPlace} covered={{ body: onWall.has("body"), haken: onWall.has("haken") }} tomorrowTrip={tomorrowTrip} />
{:else if x.id === 'du'}<DuTile {today} />
{:else if x.id === 'body'}<div class="bodyw"><BodyTile {today} />{#if ready}<DueToday todos={S[MERKEN_KEY] ?? []} {today} care={h.careInJetzt ? 0 : due.points} sp={spDue} />{/if}</div>
{:else if x.id === 'haken'}<HakenBlock {today} />
{:else if x.id === 'acts'}<ActsTile {today} top={shownWall.some((w) => w.id === 'meditation' && w.size === 'long')} haken={onWall.has('haken')} cfg={S[HABITS_KEY] ?? null} calm={h.calmDay} />
{:else if x.id === 'aktiv'}<AktivTile {today} rides={$ridesQ ?? []} size={x.size} hm={`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`} />
{:else if x.id === 'series'}<SeriesTile {today} size={x.size} party={seriesParty} />
{:else if x.id === 'news'}<NewsTile size={x.size} days={newsDays} onremove={() => h.dropTile('news')} />
{:else if x.id === 'meditation'}{#if x.size === 'long'}<HabitCards {today} cfg={S[HABITS_KEY] ?? null} onpick={h.openHabits} skipMed={h.medInFuer} haken={onWall.has('haken')} />{:else if !h.medInFuer}<MedTile {today} size={x.size} isnew={newTile('meditation')} />{/if}
{:else if x.id === 'play'}<SmallTile tile={TILE.play} size={x.size} isnew={newTile('play')} sub={$demoQ?.play ? t('The playground is running') : t('try without risk')} onclick={openPlay} />
{:else if x.id === 'ski'}<SkiTile {today} size={x.size} isnew={newTile('ski')} />
{:else if x.id === 'bikes'}{#if ready}<div data-section="bikes"><BikeCards {bikes} {tasks} {visits} {next} {today} /></div>{/if}
{:else if x.id === 'year'}<div data-section="year"><YearRow {today} /></div>
{:else if x.id === 'milestones'}<SmallTile tile={TILE.milestones} size={x.size} href="#/flow/milestones" />
{:else if x.id === 'features'}<SmallTile tile={TILE.features} size={x.size} href="#/features" />
{:else if x.id === 'tools'}<SmallTile tile={TILE.tools} size={x.size} href="#/me/tools" />
{:else if x.id === 'diary'}<SmallTile tile={TILE.diary} size={x.size} href="#/tagebuch?neu" isnew={newTile('diary')} sub={t('write or dictate')} />
{:else if x.id === 'liveride'}{@const lt = todayTrip(trips, today)}<SmallTile tile={TILE.liveride} size={x.size} href={liveHref(lt)} isnew={newTile('liveride')} sub={lt ? lt.title : t('a free ride, without a trip')} />
{:else if x.id === 'inbox'}<SmallTile tile={TILE.inbox} size={x.size} href="#/inbox" badge={notes.length} />
{:else if x.id === 'data'}<SmallTile tile={TILE.data} size={x.size} onclick={openData} badge={backup.due ? 1 : 0} />
{:else if x.id === 'suggest'}<TodaySuggest {today} haken={onWall.has('haken')} />
{:else if x.id === 'tipweek'}<TipWeek used={tipUsed} />
{:else if x.id === 'routine'}<RoutineTile {today} isnew={newTile('routine')} haken={onWall.has('haken')} />
{:else if x.id === 'weighin'}<WeighTile {today} isnew={newTile('weighin')} onsaved={h.markWeighed} onstop={() => h.dropTile('weighin')} />
{:else if x.id === 'vitals'}<VitalsTile {today} isnew={newTile('vitals')} />
{:else if x.id === 'heutecheck'}<HeuteCheckTile {today} isnew={newTile('heutecheck')} calm={h.calmDay} />
{:else if x.id === 'moment'}<MomentTile {today} hour={now.getHours()} weekday={now.getDay()} {trips} debriefDone={(tr) => debriefs.some((d) => d.tripId === tr.id && d.status === 'done')} careDue={h.careInJetzt ? 0 : due.points} inbox={notes.length} isnew={newTile('moment')} />
{:else if x.id === 'spruch'}<SpruchTile {today} {now} forecast={fc} trip={bildTrip} packed={bildTrip ? packedOf(bildTrip, itemsById, nameOf) : null} place={place?.lat != null ? { lat: Number(place.lat), lon: Number(place.lon) } : null} isnew={newTile('spruch')} />
{:else if x.id === 'discover'}<DiscoverTile isnew={newTile('discover')} />
{:else if x.id === 'wochentraum'}<WochenTraumTile pick={wochen} isnew={newTile('wochentraum')} />
{:else if x.id === 'vo2max'}<Vo2Tile {today} isnew={newTile('vo2max')} />
{:else if x.id === 'values'}<DataWidget idp="hdw" />
{:else if x.id === 'week'}<WeekTile {today} rides={$ridesQ ?? []} isnew={newTile('week')} />
{:else if x.id === 'month'}<MonthTile {today} rides={$ridesQ ?? []} ridesReady={$ridesQ !== undefined} isnew={newTile('month')} />
{:else if x.id === 'nextms'}<NextMsTile {bikes} {tripsDone} isnew={newTile('nextms')} />
{:else if x.id === 'strava'}<StravaTile isnew={newTile('strava')} />
{:else if x.id === 'balance'}<BalanceTile {today} size={x.size} isnew={newTile('balance')} {bikes} {tripsDone} big />
{:else if x.id === 'morningcheck'}<RoundTile {today} size={x.size} isnew={newTile('morningcheck')} />
<!-- Paket M #1027 (Noah «1b»): the Chronik-Karte «Früher um diese Zeit» replaces «Vor einem Jahr»; the tile id stays -->
{:else if x.id === 'yearago'}<ChronikKarte trips={homeTrips(allTrips)} {debriefs} {today} rides={$ridesQ ?? null} size={x.size} isnew={newTile('yearago')} />
{:else if x.id === 'pins'}<PinsTile live={favLive} />
{:else if DOCKED[x.id]}
  {@const Docked = DOCKED[x.id]}
  <Docked {x} />
{:else if TILE[x.id]?.fn}
  {@const f = FUNCTIONS.find((y) => y.id === TILE[x.id].fn)}
  <SmallTile tile={TILE[x.id]} size={x.size} fn={f.id} badge={badges[f.id] ?? 0} sub={fnSub(f.id)} onclick={() => runFn(f)} />
{/if}

<style>
  /* v0.94.0 «Kachel-Wand»: the trip tile stacks the card, the slim row and the week km */
  .stack {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  /* «Alltag sichtbar»: «Heute fällig» right under «Dein Körper heute», inside its tile; the body card keeps filling the tile */
  .bodyw {
    display: flex;
    flex-direction: column;
  }
  .bodyw > :global(section.bd) {
    flex: 1 1 auto;
  }
</style>
