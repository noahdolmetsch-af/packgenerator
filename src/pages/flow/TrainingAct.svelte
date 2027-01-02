<script>
  /**
   * «Training» TR3 (Noah 13.10.2026 «1-5a», «tr1-4 ok»): one activity, #/flow/training/a/<id>. Its
   * numbers, the time in each heart rate zone (Strava's zones or own ones, 3a), the heart rate over
   * the time with the zone bounds, «Gleiche Strecke» (same name and kind, distance within 10 %),
   * a note and «In Strava öffnen». Power (Noah 13.10.2026 «a», «überall»): Ø, max and the best 20 minutes;
   * without a power meter Strava's estimate of Ø only. The heart rate of an older activity is fetched when it opens.
   * 19.10.2026 «Strava-Fahrt vollständig»: every list in the app that shows a Strava activity opens this page; it
   * also shows the kind, commute/indoor, device, bests, «How hard?», Strava's comment, laps, splits and segment times.
   * Observation only: no value is rated.
   */
  import { liveQuery } from 'dexie';
  import FeelPick from '../../lib/training/plans/FeelPick.svelte';
  import GefuehlMass from '../../lib/antworten/GefuehlMass.svelte'; // «Gefühl gegen Messwert»: your word next to the pulse or power (Noah «2a» 23.12.2026)
  import { ExternalLink, Shirt, ChevronRight } from '@lucide/svelte';
  import { tourHref } from '../../lib/touren/tour.js';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import Sec from '../../lib/flow/kit/Sec.svelte';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import Empty from '../../lib/ui/Empty.svelte';
  import KindIcon from '../../lib/strava/KindIcon.svelte';
  import { db } from '../../lib/db.js';
  import { strava, loadDetail } from '../../lib/strava/client.svelte.js';
  import { zones } from '../../lib/strava/zones.svelte.js';
  import { dayWhen } from '../../lib/strava/when.js';
  import { rideTimeS } from '../../lib/review/fmt.js';
  import { zoneSecs, speed, pauseSecs, sameRoute, typeKey, hasDetail, shiftDay } from '../../lib/training.js';
  import { t, num, locale } from '../../lib/i18n.svelte.js';
  import { stravaName } from '../../lib/stravanames.js';
  import { localDay } from '../../lib/localday.js';
  import { hasMeter } from '../../lib/training/act/power.js';
  import HrCurve from '../../lib/training/act/HrCurve.svelte';
  import ZoneRows from '../../lib/training/act/ZoneRows.svelte';
  import PowerBlock from '../../lib/training/act/PowerBlock.svelte';
  import LoadCurve from '../../lib/training/act/LoadCurve.svelte';
  import ActAnalyses from '../../lib/training/act/ActAnalyses.svelte';
  import Fakten from '../../lib/training/act/Fakten.svelte';
  import { pulsAnstieg, vorherOf, kardioFitness } from '../../lib/flow/einheitfakten.js';
  import { recoveryOf } from '../../lib/flow/pulsdiagramm.js';
  import GhostStrip from '../../lib/training/act/GhostStrip.svelte';
  import AnaSheet from '../../lib/training/AnaSheet.svelte';
  import { hmsOrDays } from '../../lib/touren/strava/fmt.js';
  import { call } from '../../lib/health.js';
  import { loadCurve, curveZones, suggestEnd, trimCurve } from '../../lib/flow/uhrkurve.js';
  import KuerzenSheet from '../../lib/flow/KuerzenSheet.svelte'; // «Kürzen» (Noah 01.01.2027 «2a»): also for an activity of Strava
  import { isCut, cutOfRow, wholeMin } from '../../lib/strava/kuerzen.js';
  import { cutTo as cutAct, noThanks as noCut } from '../../lib/strava/kuerzen-ui.js';
  import { queryOf } from '../../lib/frei.js';
  import { hoursMin } from '../../lib/charts/exact.js';
  import { checkCurve, checkHist, ceilingOf, chooseSource, pairedWatch, pauseMinOf, endsWithRide } from '../../lib/flow/pulsquelle.js';
  import { pulsZahlen } from '../../lib/flow/pulszahlen.js';
  import { sourceText, fellText } from '../../lib/flow/pulsquelletext.js';

  let { id = '' } = $props();
  const today = localDay();
  let hl = $state(null); // the zone (1–5) whose stretches the chart colours (a tap on a zone row)

  const actQ = $derived(liveQuery(async () => (await db.activities.get(id)) ?? null));
  const allQ = liveQuery(() => db.activities.toArray());
  const act = $derived($actQ);
  const secs = $derived(act ? zoneSecs(act.hist, zones.bounds) : null);

  // «Eine Pulsquelle pro Training» (Noah 08.12.2026): the pulse of this activity comes from ONE source, never mixed. Strava's own pulse when it makes sense;
  // without one, or with an unusable one (holes, a flat line, values far above the zones), the watch of the same session, when its pulse makes sense.
  const ceiling = $derived(ceilingOf(zones.bounds));
  const waiting = $derived(!!act && act.hrAvg != null && !hasDetail(act)); // the pulse of an older activity is still on its way
  const own = $derived.by(() => {
    if (!act) return null;
    if (act.curve?.length > 1) return checkCurve(act.curve, { ceiling, pauseMin: pauseMinOf(act) }); // a stop of the timer is no hole of the sensor
    if (act.hist && Object.keys(act.hist).length) return checkHist(act.hist, { ceiling });
    return null;
  });
  let alt = $state(null); // { cur, chk } of the watch workout of the same session
  let altFor = '';
  // «Puls der Uhr: noch nicht geladen» (Noah «4b» 02.01.2027): the watch recorded this session, its pulse is not on this device yet: say so and offer to fetch it
  let watchW = $state(null);
  let watchState = $state(''); // '' | 'wait' | 'none' | 'error'
  async function fetchWatch(force = false) {
    if (!act || !watchW) return;
    watchState = 'wait';
    const cur = await loadCurve(db, act.day, watchW, { call, force }).catch(() => ({ state: 'error' }));
    if (cur.state === 'ok') {
      alt = { cur, w: watchW, chk: checkCurve(cur.curve, { ceiling, endMin: cur.endMin }) };
      watchState = '';
    } else watchState = cur.state === 'none' ? 'none' : 'error';
  }
  $effect(() => {
    if (!act || waiting || altFor === act.id) return;
    altFor = act.id;
    (async () => {
      const w = pairedWatch(act, await db.healthDays.get(act.day));
      if (!w) return;
      watchW = w;
      await fetchWatch(false);
    })().catch(() => {});
  });
  // «Fakten der Einheit» (Noah 08.12.2026 «Daten 1a 2a 3a 4a»): the rise of the pulse (own pulse of the ride makes sense), the recovery after the end (only the watch of
  // the same session kept measuring after the ride), the night before and the cardio fitness
  const anstieg = $derived(act && !waiting ? pulsAnstieg(act, own?.ok ?? false) : null);
  const erholung = $derived(alt && endsWithRide(act, alt.w) ? recoveryOf(alt.cur.curve, alt.cur.endMin) : null);
  const dayQ = $derived(act ? liveQuery(async () => (await db.healthDays.get(act.day)) ?? null) : null);
  const fitQ = $derived(act ? liveQuery(async () => (await db.healthDays.where('date').between(shiftDay(act.day, -36), act.day, true, true).toArray()) ?? []) : null);
  const choice = $derived(chooseSource(waiting ? { ok: true } : own, alt?.chk ?? null));
  const useWatch = $derived(choice.source === 'watch' && !!alt);
  const shownSecs = $derived(useWatch ? curveZones(alt.cur, zones.bounds) : secs);
  const zahl = $derived(pulsZahlen(shownSecs, shownMax));
  const shownCurve = $derived(useWatch ? alt.cur.curve : (cutCurve?.curve ?? act?.curve ?? []));
  const shownAvg = $derived(useWatch ? alt.cur.avg : (act?.hrAvg ?? null));
  const shownMax = $derived(useWatch ? alt.cur.max : (act?.hrMax ?? null));
  const srcLine = $derived(useWatch ? sourceText('watch', act, choice.fell) : own && !waiting ? sourceText('strava', act) : '');
  const same = $derived(act ? sameRoute($allQ ?? [], act) : { list: [], fastest: null });
  // the values card: speed from Strava or from distance and time; the power values go to «Leistung» with a power meter
  const spdAvg = $derived(act ? (act.spdAvg ?? speed(act)) : null);
  const meter = $derived(hasMeter(act));
  const gearName = $derived(act ? (strava.prefs.gear.find((g) => g.id === act.gearId)?.name ?? '') : '');
  const longDay = $derived(act ? new Date(`${act.day}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }) : '');

  // an older activity: its heart rate comes when it is opened (once per visit)
  let asked = $state('');
  let fetchErr = $state('');
  $effect(() => {
    if (!act || hasDetail(act) || (act.hrAvg == null && !act.wDevice && !(act.km > 0)) || !strava.key || asked === act.id) return;
    asked = act.id;
    loadDetail(db, act.id).catch((e) => (fetchErr = e?.code === 'strava_busy' ? t('Strava is busy right now; the heart rate comes with the next fetch.') : t('The heart rate could not be fetched just now.')));
  });

  // «Kürzen» (Noah 01.01.2027 «2a», «3c und d», «4a»): the part of the activity that really was the activity; the numbers change in the row itself (strava/kuerzen.js)
  const SUGGEST_TYPES = ['Run', 'TrailRun', 'VirtualRun', 'Workout', 'Elliptical', 'Rowing', 'Swim', 'WeightTraining', 'Yoga', 'Tennis'];
  let cutOpen = $state(false);
  // «Kürzen …» from the page of a tour or of a tick (Noah 01.01.2027 «b», Rundgang): the address ends in ?kuerzen=1 and the window opens once
  let autoCut = false;
  $effect(() => {
    if (!autoCut && act && queryOf(location.hash, 'kuerzen') === '1') {
      autoCut = true;
      cutOpen = true;
      history.replaceState(history.state, '', location.href.replace(/[?&]kuerzen=1/, '')); // the address is the plain page again: a reload or «back» does not open the window a second time
    }
  });
  const cutLen = $derived(act ? wholeMin(act) : 0);
  const wholeCurve = $derived(act?.curve ?? []); // the curve is never cut: the chart below is a trimmed copy
  const suggested = $derived.by(() => {
    if (!act || isCut(act) || act.noCut || wholeCurve.length < 20 || !SUGGEST_TYPES.includes(act.type)) return null; // only where a low end is a forgotten stop: a ride or a ski tour coasts downhill at a low pulse on purpose
    const m = suggestEnd({ curve: wholeCurve, endMin: null });
    return m && m >= 10 ? m : null;
  });
  const cutCurve = $derived(act && isCut(act) ? trimCurve({ curve: wholeCurve, endMin: null }, cutOfRow(act)) : null);
  const cutTo = (c) => cutAct(db, act.id, c);
  const noThanks = () => noCut(db, act.id);

  let note = $state('');
  $effect(() => {
    note = act?.note ?? '';
  });
  const saveNote = () => act && note !== (act.note ?? '') && db.activities.update(act.id, { note: note.trim() });
</script>

<div class="ta">
  <header class="ph">
    <Crumb path={[{ href: '#/flow', label: t('Active|place') }, { href: '#/flow/alle', label: t('Training|tab') }]} here={stravaName(act?.name ?? '')} />
    {#if act}<PageHead title={stravaName(act.name) || t(typeKey(act.type))} sub={[`${longDay}, ${act.time}`, act.kind === 'bike' && gearName ? gearName : t(typeKey(act.type))].join(' · ')} />{/if}
  </header>

  {#if act === undefined}
    <p class="hint" role="status">{t('Loading …')}</p>
  {:else if !act}
    <Empty text={t('This activity is not here (any more).')} action={{ label: t('All activities'), href: '#/flow/alle' }} />
  {:else}
    <div class="lay">
      <div class="col">
        <div class="card vals num" data-section="values">
          {#if act.movingS}<span data-val="moving"><b>{rideTimeS(act.movingS)}</b><small>{act.cut ? t('Shortened (Strava: {t})', { t: hoursMin(cutLen) }) : t('Moving time|act')}</small></span>{/if}
          {#if act.elapsedS}<span data-val="elapsed"><b>{hmsOrDays(act.elapsedS)}</b><small>{t('Elapsed time|act')}</small></span>{/if}
          {#if act.km}<span data-val="km"><b>{act.cut ? `${t('ca.')} ` : ''}{num(act.km)} km</b><small>{t('Distance')}</small></span>{:else if zahl}<span data-val="z2"><b>{t('{n} min', { n: zahl.z2.min })} · {zahl.z2.pct} %</b><small>{t('Zone 2 Endurance')}</small></span>{/if}
          {#if act.hm != null}<span data-val="hm"><b>{act.cut ? `${t('ca.')} ` : ''}{num(act.hm)} {t('Hm|short')}</b><small>{t('Metres climbed')}</small></span>{/if}
          {#if spdAvg != null}<span data-val="speed"><b>{num(spdAvg)}{act.spdMax ? ` / ${num(act.spdMax)}` : ''}</b><small>{act.spdMax ? t('Ø / max km/h') : t('Ø km/h')}</small></span>{/if}
          {#if shownAvg != null}<span data-val="hr"><b>{shownAvg}{shownMax != null ? ` / ${shownMax}` : ''}</b><small>{shownMax != null ? t('Ø / max heart rate') : t('Ø heart rate')}</small></span>{/if}
          {#if act.cad}<span data-val="cad"><b>{act.cad}</b><small>{t('Ø cadence')}</small></span>{/if}
          {#if act.kcal}<span data-val="kcal"><b>{act.cut ? `${t('ca.')} ` : ''}{num(act.kcal)}</b><small>kcal</small></span>{/if}
          {#if act.tempAvg != null}<span data-val="temp"><b>{num(act.tempAvg)} °C</b><small>{t('Temperature (bike computer)')}</small></span>{/if}
          {#if act.pauses?.n > 0}<span data-val="pauses"><b>{act.pauses.n} · {hmsOrDays(pauseSecs(act) ?? 0)}</b><small>{t('Breaks|act')}</small></span>{/if}
          {#if !meter && act.wAvg != null}<span data-power="avg"><b>{act.wAvg} W</b><small>{t('Ø power (Strava estimate)')}</small></span>{/if}
        </div>

        {#if act.movingS || act.elapsedS}
          <p class="cutrow" data-kuerzen-row>
            <button type="button" class="btn sm" onclick={() => (cutOpen = true)} data-kuerzen-open>{act.cut ? t('Change the cut …') : t('Shorten …')}</button>
            {#if act.cut}<button type="button" class="btn sm" onclick={() => cutTo(null)} data-kuerzen-back>{t('Use the whole recording')}</button>{/if}
          </p>
        {/if}

        <Fakten {anstieg} {erholung} vorher={vorherOf($dayQ ?? null)} fitness={kardioFitness($fitQ ?? [], act.day)} />

        <!-- «Beat your Ghost» (Noah 04.11.2026 «2a»): the result in one line, a tap goes to the card -->
        <GhostStrip {act} all={$allQ ?? []} />

        <!-- «Strava-Fahrt vollständig» (Noah 19.10.2026 «2a»): kind, commute, device, bests, «How hard?», comment; loaded only here -->
        {#await import('../../lib/training/act/RideFacts.svelte') then m}<m.default {act} />{/await}

        <!-- «Garmin gegen Fitbit» (Noah 27.11.2026): when the watch recorded the same ride too, one quiet card compares the two (only for a ride of a Garmin) -->
        {#await import('../../lib/training/act/WatchCompare.svelte') then m}<m.default {act} />{/await}

        <PowerBlock {act} all={$allQ ?? []} {today} />

        <Sec id="zones-h" title={t('Time in heart rate zones')} sub={t('Your zones')} more={{ label: t('change zones'), href: '#/flow/training?zones=1' }}>
          <div class="card zones" data-section="zone-time">
            {#if shownSecs}
              <ZoneRows secs={shownSecs} bounds={zones.bounds} active={hl} onpick={(z) => (hl = z)} />
            {:else if act.hrAvg == null && watchW}
              <p class="hint" role="status" data-uhr-puls-fehlt>{watchState === 'wait' ? t('Fetching the pulse of the watch …') : watchState === 'none' ? t('The watch has not handed over the pulse of this time yet. It comes after the next sync with the phone.') : t('Pulse of the watch: not loaded yet.')}</p>
              {#if watchState !== 'wait'}<button type="button" class="btn sm" onclick={() => fetchWatch(true)} data-uhr-holen>{t('Fetch now')}</button>{/if}
            {:else if act.hrAvg == null}
              <p class="hint">{t('This activity has no heart rate.')}</p>
            {:else if fetchErr}
              <p class="hint" role="status">{fetchErr}</p>
            {:else if strava.key && !act.detail}
              <p class="hint" role="status">{t('Fetching the heart rate …')}</p>
            {:else if !strava.key}
              <p class="hint">{t('Connect Strava on this device to fetch the heart rate.')}</p>
            {:else}
              <p class="hint">{t('Strava has no heart rate per second for this activity.')}</p>
            {/if}
          </div>
        </Sec>

        <HrCurve curve={shownCurve} bounds={zones.bounds} avg={shownAvg} max={shownMax} endMin={useWatch ? alt.cur.endMin : null} {hl} source={srcLine} />
        {#if suggested && !useWatch}
          <p class="sugg" data-kuerzen-suggest role="status">
            <span>{t('The heart rate falls after minute {m} and stays low. Shorten this activity to {t}?', { m: suggested, t: hoursMin(suggested) })}</span>
            <button type="button" class="btn sm hi" onclick={() => cutTo({ a: 0, b: suggested })} data-kuerzen-suggest-yes>{t('Shorten')}</button>
            <button type="button" class="btn sm" onclick={noThanks} data-kuerzen-suggest-no>{t('No, thanks')}</button>
          </p>
        {/if}
      </div>

      <div class="col">
        <LoadCurve {act} all={$allQ ?? []} {today} />

        {#if same.list.length > 1}
          <Sec id="same-h" title={t('Same route')} sub={t('{n}× done', { n: same.list.length })}>
            <ul class="card same" data-section="same-route">
              {#each same.list.slice(0, 5) as s (s.id)}
                <li>
                  <a href="#/flow/training/a/{encodeURIComponent(s.id)}" aria-current={s.id === act.id ? 'page' : undefined}>
                    <span><b>{dayWhen(s.day)}</b><small class="num">{rideTimeS(s.movingS)}{s.hrAvg != null ? ` · Ø ${s.hrAvg}` : ''}</small></span>
                    {#if same.fastest === s.id}<span class="pill ok">{t('fastest')}</span>{/if}
                  </a>
                </li>
              {/each}
            </ul>
          </Sec>
        {/if}

        <!-- «Trainingspläne»: the felt effort, changeable here; «Von selbst» (T3): for every sport, in three words or 1–10 -->
        <Sec id="feel-h" title={t('How hard was it?')} sub={t('Your own answer, in three words or 1 to 10. It travels with the sync and the backup.')}>
          <div class="card nt" data-section="feel"><FeelPick {act} /><GefuehlMass {act} /></div>
        </Sec>

        <Sec id="note-h" title={t('Note')}>
          <div class="card nt">
            <label class="sr" for="act-note">{t('Note on this activity')}</label>
            <textarea id="act-note" class="inp" rows="3" bind:value={note} onblur={saveNote} placeholder={t('How did it feel? (only here, not in Strava)')} data-note></textarea>
          </div>
        </Sec>

        <!-- «Was hattest du an?» (Noah «1-5a» 01.01.2027): one quiet line at the end, it leads to the card on the page of this ride -->
        {#if act.kind === 'bike'}<a class="btn ext" href="{tourHref(`a:${act.id}`)}?kleider=1" data-kleider-link><Shirt size={16} aria-hidden="true" />{t('What did you wear?')}<ChevronRight size={16} aria-hidden="true" /></a>{/if}
        <a class="btn ext" href="https://www.strava.com/activities/{encodeURIComponent(act.id)}" target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" />{t('Open in Strava')}</a>
        <p class="kd"><KindIcon kind={act.kind} size={14} /> {t(typeKey(act.type))}</p>
      </div>
    </div>

    <ActAnalyses {act} all={$allQ ?? []} {today} />
  {/if}
  {#if cutOpen && act}
    <KuerzenSheet source="strava" name={stravaName(act.name) || t(typeKey(act.type))} min0={cutLen} curve={wholeCurve} cut={cutOfRow(act)} {suggested} onsave={cutTo} onreset={() => cutTo(null)} onclose={() => (cutOpen = false)} />
  {/if}
</div>
<AnaSheet />

<style>
  .cutrow {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: calc(-1 * var(--sp-2)) 0 0;
  }
  .sugg {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sugg span {
    flex: 1 1 100%;
    min-width: 0;
  }
  .ta {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 1240px;
    margin: 0 auto;
    min-width: 0;
  }
  .ta :global(.pagehead) {
    margin: 0;
  }
  .lay {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-5);
    align-items: start;
  }
  @media (min-width: 1000px) {
    .lay {
      grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    }
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: var(--sp-5);
    min-width: 0;
  }
  .vals {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 8px;
    padding: 16px;
  }
  .vals span {
    display: flex;
    flex-direction: column;
    padding: 10px 12px;
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  .vals b {
    font: 700 var(--fs-sub) / 1.25 var(--font-body);
  }
  .vals small {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .zones,
  .nt {
    padding: 14px 20px;
  }
  .same {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .hint,
  .kd {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .hint {
    margin: 10px 0 0;
  }
  .same {
    padding: 6px 20px;
  }
  .same li + li {
    border-top: 1px solid var(--line);
  }
  .same a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: var(--tap);
    padding: 8px 0;
    color: var(--ink);
    text-decoration: none;
  }
  .same a span {
    display: flex;
    flex-direction: column;
  }
  .same a[aria-current='page'] b {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .same small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .nt textarea {
    width: 100%;
    box-sizing: border-box;
  }
  .ext {
    align-self: stretch;
    justify-content: center;
  }
  .kd {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
  }
</style>
