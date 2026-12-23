<script>
  import { readLite } from '../../lib/actlite.js';
  /**
   * «Training» TR2 (Noah 13.10.2026 «1-5a», «tr1-4 ok»): Aktiv › Training, every activity from Strava
   * (rides, runs, hikes …, 2a; only rides count for the bikes) with date, time, km, Hm, Ø heart rate
   * and the time in the zones. Chips by kind and a month; a tap opens one activity (TR3,
   * #/flow/training/a/<id>). The zones come from Strava and can be changed here (3a, ?zones=1).
   * TR4: «Woche» (the default view) plans the week and looks back (TrainingWeek.svelte); «Aktivitäten»
   * (?view=list) is the list.
   * Observation only: no value is rated.
   */
  import { untrack, tick } from 'svelte';
  import AreaIntro from '../../lib/intro/AreaIntro.svelte'; // «Einstieg» on top (Noah «4a»)
  import { liveQuery } from 'dexie';
  import { ChevronRight, RefreshCw } from '@lucide/svelte';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import Sec from '../../lib/flow/kit/Sec.svelte';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import ItemMenu from '../../lib/ui/ItemMenu.svelte';
  import { notDoneRow } from '../../lib/flow/nichtgemacht.js';
  import Empty from '../../lib/ui/Empty.svelte';
  import TrainingTabs from '../../lib/training/TrainingTabs.svelte'; // Woche, Aktivitäten, Analysen and the three pages of the week (Planen und Rückschau, Schritt 2)
  import TrainingWeek from './TrainingWeek.svelte';
  import WeekAnalyses from '../../lib/training/week/WeekAnalyses.svelte';
  import AnaSheet from '../../lib/training/AnaSheet.svelte';
  import ZoneBar from '../../lib/strava/ZoneBar.svelte';
  import FtpCard from '../../lib/strava/FtpCard.svelte';
  import { localDay } from '../../lib/localday.js';
  import KindIcon from '../../lib/strava/KindIcon.svelte';
  import { db } from '../../lib/db.js';
  import { strava, STRAVA_HASH } from '../../lib/strava/client.svelte.js';
  import { zones, saveZones } from '../../lib/strava/zones.svelte.js';
  import { dayWhen } from '../../lib/strava/when.js';
  import { rideTimeS } from '../../lib/review/fmt.js';
  import PasstHier from '../../lib/ui/PasstHier.svelte'; // Zwift und Indoor (Noah 19.11.2026): older rides, the plan from TrainingPeaks
  import { isIndoorBike, ftpGuess, byNewest, kindCounts, monthsOf, typeKey, KIND_NAMES, ZONE_NAMES, zoneRange, validBounds } from '../../lib/training.js';
  import { abgeschlossenQ } from '../../lib/flow/abgeschlossen-lesen.js'; // «Letzte Aktivität» (Noah 06.12.2026): Strava, the watch and the ticked sports in one list
  import { hrefOfRow } from '../../lib/flow/abgeschlossen.js';
  import { actName } from '../../lib/flow/ui.svelte.js';
  import { watchTitle } from '../../lib/flow/uhrkurve.js';
  import { call } from '../../lib/health.js';
  import { ownPulse, watchPulse } from '../../lib/flow/listpuls.js';
  import { pulsZahlen } from '../../lib/flow/pulszahlen.js';
  import { compactLine } from '../../lib/flow/pulszahlentext.js';
  import { t, num, locale } from '../../lib/i18n.svelte.js';
  import { stravaName } from '../../lib/stravanames.js';

  let { params = new URLSearchParams() } = $props();

  const PAGE = 40;
  const today = localDay();
  // UI-Test Training 17.11.2026 (Fund 4): three views. «Woche» plans and looks back, «Aktivitäten» is the list, «Analysen» holds
  // the analyses over the weeks, the heart rate zones and the FTP (they stood under the week before). ?zones=1 shows the zones.
  const view = $derived(params.get('zones') === '1' || params.get('view') === 'ana' ? 'ana' : params.get('view') === 'list' ? 'list' : 'week');
  const actsQ = liveQuery(async () => (await readLite(db, (T) => T.toArray())).sort(byNewest));
  const acts = $derived($actsQ ?? []);
  // everything that was done, every sport, in ONE list (flow/abgeschlossen.js, the same list as the card «Letzte Aktivität» on Heute): the Strava
  // activities, the workouts only the watch knows (not the same session as a Strava activity, no plain walk, none left out with «Nicht zählen») and the
  // sports that were only ticked (they open «Geschafft»). Read only when the list is open.
  const rowsQ = $derived(view === 'list' ? abgeschlossenQ('') : null);
  const rows = $derived((rowsQ ? $rowsQ : null) ?? []);
  const isWatch = (a) => a.fromWatch === true;
  const isTick = (a) => a.fromTick === true;
  // a workout of the watch is called like the person's activity it counts for («Indoor-Velo», Noah 01.12.2026), the word of the watch stands small beside it
  const myActsQ = liveQuery(() => db.flowActs.toArray());
  const watchName = (a) => watchTitle({ name: a.name, type: a.exType, km: a.exKm }, $myActsQ ?? [], actName, t('Workout'));
  const titleOf = (a) => (isWatch(a) ? watchName(a).title : isTick(a) ? actName($myActsQ?.find((m) => m.id === a.actId)) || t('Activity') : stravaName(a.name) || t(typeKey(a.type)));
  const rowHref = hrefOfRow;
  // the pulse of every shown row from ONE source (flow/listpuls.js): Strava's when it makes sense, else the watch; the watch's curve is the kept one, the
  // newest few missing ones are asked from the server once
  let extra = $state({});
  const ASK_MAX = 12;
  const own = (a) => ownPulse(a, zones.bounds);
  const pulse = (a) => own(a) ?? extra[a.id] ?? null;
  let tried = new Set();
  let asked = 0;
  $effect(() => {
    if (view !== 'list' || !zones.loaded) return;
    const todo = list.slice(0, shown).filter((a) => !a.fromTick && !own(a) && !tried.has(a.id));
    if (!todo.length) return;
    for (const a of todo) tried.add(a.id);
    (async () => {
      for (const a of todo) {
        const ask = asked < ASK_MAX && (a.fromWatch || a.hrAvg == null);
        if (ask) asked++;
        const got = await watchPulse(db, a, zones.bounds, { call, ask }).catch(() => null);
        if (got) extra = { ...extra, [a.id]: got };
      }
    })();
  });
  const zline = (a) => compactLine(pulsZahlen(pulse(a)?.secs ?? null, pulse(a)?.max ?? a.hrMax ?? null), t);
  let kind = $state('all');
  let month = $state('');
  let shown = $state(PAGE);
  const chips = $derived(kindCounts(rows));
  const months = $derived(monthsOf(rows));
  let indoor = $state(false); // «Indoor / Zwift» (Noah 19.11.2026): only the rides on the trainer or in Zwift
  const indoorN = $derived(rows.filter(isIndoorBike).length);
  const list = $derived(rows.filter((a) => (kind === 'all' || a.kind === kind) && (!indoor || isIndoorBike(a)) && (!month || a.day.startsWith(month))));
  const gearName = (a) => strava.prefs.gear.find((g) => g.id === a.gearId)?.name ?? '';
  const second = (a) => (isTick(a) ? t('Ticked') : isWatch(a) ? [watchName(a).sub, t('From your Fitbit watch')].filter(Boolean).join(' · ') : isIndoorBike(a) ? [t('Indoor / Zwift'), gearName(a)].filter(Boolean).join(' · ') : a.kind === 'bike' && gearName(a) ? gearName(a) : t(typeKey(a.type)));
  const monthName = (m) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', month: 'long', year: 'numeric' });

  // the zones (3a): from Strava, changeable; «Wie Strava» goes back
  let editing = $state(false);
  let draft = $state([...zones.bounds]);
  let zErr = $state('');
  const startEdit = () => {
    draft = [...zones.bounds];
    zErr = '';
    editing = true;
  };
  // «Zonen ändern» on one activity opens #/flow/training?zones=1
  const wantZones = $derived(params.get('zones') === '1');
  // UI-Test Training 17.11.2026 (Fund 1): the zones form stands at the bottom of the page; the tap from an activity
  // brings you to it, so it does not look as if nothing happened. Once now, once after the charts above have drawn.
  async function toZones() {
    await tick();
    const go = () => {
      const sec = document.querySelector('[data-section="zones"]')?.closest('section');
      if (!sec) return;
      sec.style.scrollMarginTop = '88px';
      sec.scrollIntoView({ block: 'start' });
    };
    go();
    setTimeout(go, 600);
  }
  $effect(() => {
    if (wantZones && zones.loaded) untrack(() => (startEdit(), toZones()));
  });
  async function keep(e) {
    e.preventDefault();
    const b = draft.map((x) => Number(x));
    if (!validBounds(b)) {
      zErr = t('Four whole numbers between 60 and 230, each higher than the one before.');
      return;
    }
    await saveZones(b);
    editing = false;
  }
  async function asStrava() {
    await saveZones(null);
    editing = false;
  }
  const source = $derived(zones.source === 'own' ? t('your own zones') : zones.source === 'strava' ? t('your zones from Strava') : t('standard zones (maximum heart rate {n})', { n: 190 }));
  const rangeText = (i) => {
    const r = zoneRange(i, zones.bounds);
    return r.from == null ? t('under {n}', { n: r.to + 1 }) : r.to == null ? t('from {n}', { n: r.from }) : `${r.from}–${r.to}`;
  };
</script>

<div class="tr">
  <header class="ph">
    <Crumb path={[{ href: '#/flow', label: t('Active|place') }]} here={t('Training|tab')} />
    <PageHead title={t('Training|tab')} text={view === 'list' && acts.length ? t('Open any activity: heart rate over time, zones, route.') : t('Plan your week and see how long you spent in which heart rate zone.')} />
  </header>
  <AreaIntro place="training" quiet />

  <div class="vw"><TrainingTabs {view} /></div>

  {#if view === 'week'}
    <TrainingWeek {acts} />
  {:else if view === 'ana'}
    <WeekAnalyses {acts} {today} />
    <AnaSheet />
  {:else if !rows.length}
    <Empty icon={RefreshCw} title={t('No activities yet')} text={strava.key ? t('The next fetch from Strava brings them, with their heart rate.') : t('Connect Strava once: then every activity comes by itself.')} action={{ label: strava.key ? t('To Strava') : t('Connect Strava'), href: STRAVA_HASH }} />
  {:else}
    <div class="tools">
      <div class="chips" role="group" aria-label={t('Filter by kind')}>
        {#each chips as c (c.key)}<button type="button" class="chip" aria-pressed={kind === c.key} onclick={() => ((kind = c.key), (shown = PAGE))}>{c.key === 'all' ? t('All|activities') : t(KIND_NAMES[c.key])} <span class="num">{c.n}</span></button>{/each}
        {#if indoorN}<button type="button" class="chip" aria-pressed={indoor} onclick={() => ((indoor = !indoor), (shown = PAGE))} data-indoor-filter>{t('Indoor / Zwift')} <span class="num">{indoorN}</span></button>{/if}
      </div>
      <label class="mo"><span class="sr">{t('Month')}</span>
        <select class="sel" bind:value={month} onchange={() => (shown = PAGE)}>
          <option value="">{t('All months')}</option>
          {#each months as m (m)}<option value={m}>{monthName(m)}</option>{/each}
        </select>
      </label>
    </div>

    <section class="card tl" aria-labelledby="acts-h" data-section="activities">
      <h2 id="acts-h" class="sr">{t('Activities')}</h2>
      <div class="row head" aria-hidden="true">
        <span></span><span>{t('Date')}</span><span>{t('Activity|one')}</span><span class="r">{t('Time|duration')}</span><span class="r">km</span><span class="r">{t('Hm|short')}</span><span class="r">{t('Ø heart rate')}</span><span>{t('Time in heart rate zones')}</span><span></span>
      </div>
      <ul>
        {#each list.slice(0, shown) as a (a.id)}
          <li class="lr">
            <a class="row" href={rowHref(a)} data-activity={a.id} data-from-watch={isWatch(a) ? '' : undefined}>
              <span class="ki"><KindIcon kind={a.kind} /></span>
              <span class="dt num">{dayWhen(a.day)}<small>{a.time}</small></span>
              <span class="nm"><b>{titleOf(a)}</b><small>{second(a)}</small></span>
              <span class="r num" data-label={t('Time|duration')}>{rideTimeS(a.movingS)}</span>
              <span class="r num" data-label="km">{a.km ? num(a.km) : '–'}</span>
              <span class="r num" data-label={t('Hm|short')}>{a.hm != null ? num(a.hm) : '–'}</span>
              <span class="r num hr" data-label={t('Ø heart rate')}>{a.hrAvg ?? pulse(a)?.avg ?? '–'}</span>
              <span class="pv num">{[rideTimeS(a.movingS), a.km ? `${num(a.km)} km` : '', a.hm != null ? `${num(a.hm)} ${t('Hm|short')}` : '', (a.hrAvg ?? pulse(a)?.avg) != null ? `Ø ${a.hrAvg ?? pulse(a).avg}` : ''].filter(Boolean).join(' · ')}</span>
              <span class="zb">{#if !isTick(a)}<ZoneBar secs={pulse(a)?.secs ?? null} />{#if zline(a)}<small class="zc num" data-zone-line>{zline(a)}</small>{/if}{/if}</span>
              <span class="go" aria-hidden="true"><ChevronRight size={20} /></span>
            </a>
            <!-- «Nicht gemacht» (Noah 23.12.2026 «2a»): the ⋯ of a finished activity (a tick, a Strava activity or a workout of the watch) -->
            <span class="mn" data-activity-menu={a.id}><ItemMenu name={titleOf(a)} verbs={{ notdone: () => notDoneRow(a) }} /></span>
          </li>
        {/each}
      </ul>
      {#if list.length > shown}<button type="button" class="btn more" onclick={() => (shown += PAGE)}>{t('Show more')} <span class="num">({list.length - shown})</span></button>{/if}
      {#if !list.length}<Empty size="klein" text={t('No activity for this choice.')} action={{ label: t('Show all'), onclick: () => ((kind = 'all'), (indoor = false), (month = ''), (shown = PAGE)) }} />{/if}
      <div class="lg"><ZoneBar bar={false} legend /></div>
      <p class="hint">{t('The bar fills in once the heart rate of the activity is fetched (the newest by themselves, any other when you open it).')}</p>
      <PasstHier place="training" />
    </section>
  {/if}

  {#if view === 'ana'}
  <Sec id="zones-h" title={t('Heart rate zones')} sub={source} more={editing ? null : { label: t('change'), onclick: startEdit }}>
    <div class="card zs" data-section="zones">
      {#if editing}
        <form onsubmit={keep}>
          <p class="hint">{t('The upper end of zones 1 to 4, in beats per minute. Zone 5 starts at the last one.')}</p>
          <div class="bd">
            {#each draft as _, i (i)}
              <label><span>Z{i + 1} {t(ZONE_NAMES[i])} {t('up to')}</span><input class="inp num" type="number" inputmode="numeric" min="60" max="230" bind:value={draft[i]} data-bound={i} /></label>
            {/each}
          </div>
          {#if zErr}<p class="err" role="alert">{zErr}</p>{/if}
          <div class="acts">
            <button type="submit" class="btn hi">{t('Save')}</button>
            {#if zones.strava}<button type="button" class="btn" onclick={asStrava}>{t('As in Strava')}</button>{/if}
            <button type="button" class="btn btn-link" onclick={() => (editing = false)}>{t('Cancel')}</button>
          </div>
        </form>
      {:else}
        <ul class="zl">
          {#each ZONE_NAMES as n, i (n)}<li><i class="z{i + 1}"></i><b>Z{i + 1} {t(n)}</b><span class="num">{rangeText(i)}</span></li>{/each}
        </ul>
      {/if}
    </div>
  </Sec>
  <!-- Strava check 21.10.2026: the own FTP or Strava's instead of the estimate -->
  <FtpCard est={ftpGuess(acts, localDay())} />
  {/if}
</div>

<style>
  .tr {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 1240px;
    margin: 0 auto;
    min-width: 0;
  }
  .tr :global(.pagehead) {
    margin: 0;
  }
  .vw {
    align-self: flex-start;
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chip {
    min-height: var(--tap);
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: 99px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-body) / 1 var(--font-body);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--brand);
    background: var(--brand);
    color: var(--brand-ink);
  }
  .tl {
    padding: 8px 20px 16px;
  }
  .tl ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* the ⋯ stands next to the row (the row itself is one link) */
  .lr {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0 var(--sp-1);
  }
  .tl > .row.head {
    padding-inline-end: calc(var(--tap-sq, 36px) + var(--sp-1));
  }
  .row {
    display: grid;
    grid-template-columns: 40px 110px minmax(0, 1fr) 64px 64px 64px 64px minmax(120px, 190px) 24px;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid var(--line);
    color: var(--ink);
    text-decoration: none;
  }
  .row.head {
    padding: 8px 0;
    color: var(--ink-2);
    font: 600 var(--fs-tiny) / 1.2 var(--font-body);
  }
  a.row:hover {
    background: var(--paper-2);
  }
  .ki {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  .dt,
  .nm {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .nm b {
    overflow-wrap: break-word;
  }
  .dt small,
  .nm small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .r {
    text-align: right;
  }
  .hr {
    font-weight: 700;
  }
  .go {
    color: var(--ink-2);
  }
  .pv {
    display: none;
  }
  .more {
    margin-top: 12px;
  }
  .hint {
    margin: 10px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .lg {
    margin-top: 10px;
  }
  @media (max-width: 899px) {
    .row.head {
      display: none;
    }
    .row {
      grid-template-columns: 32px minmax(0, 1fr) auto;
      grid-template-areas: 'ki nm go' 'ki dt go' 'ki vals go' 'ki zb go';
      gap: 2px 12px;
    }
    .ki {
      grid-area: ki;
      align-self: start;
    }
    .nm {
      grid-area: nm;
    }
    .dt {
      grid-area: dt;
      flex-direction: row;
      gap: 6px;
      color: var(--ink-2);
      font-size: var(--fs-small);
    }
    .r {
      display: none;
    }
    .pv {
      display: block;
      grid-area: vals;
      font-size: var(--fs-small);
    }
    .zb {
      grid-area: zb;
      margin-top: 6px;
    }
    .go {
      grid-area: go;
    }
  }
  .zc {
    display: block;
    margin-top: 4px;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    white-space: nowrap;
  }
  .zs {
    padding: 14px 20px;
  }
  .zl {
    display: grid;
    /* 0.136.0: all five zones in one row on a computer (220 px left Z5 alone on a second row) */
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 8px 24px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .zl li {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .zl i {
    flex: none;
    width: 12px;
    height: 12px;
    border-radius: 3px;
  }
  .zl b {
    white-space: nowrap;
  }
  .zl span {
    margin-left: auto;
    color: var(--ink-2);
    white-space: nowrap;
  }
  .z1 {
    background: var(--z1);
  }
  .z2 {
    background: var(--z2);
  }
  .z3 {
    background: var(--z3);
  }
  .z4 {
    background: var(--z4);
  }
  .z5 {
    background: var(--z5);
  }
  .bd {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 12px;
    margin: 12px 0;
  }
  .bd label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: var(--fs-small);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .err {
    color: var(--bad);
  }
</style>
