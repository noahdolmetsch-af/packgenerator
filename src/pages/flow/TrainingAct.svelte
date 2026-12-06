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
   * 07.12.2026 «Puls von der Fitbit» (Noah «ja»): a ride without its own pulse (Zwift without a chest strap) shows the pulse of the Fitbit when the
   * watch recorded the same session (flow/fahrtpuls.js watchStandIn): its Ø and max, the time in the zones and the curve, said to come from the Fitbit.
   */
  import { liveQuery } from 'dexie';
  import FeelPick from '../../lib/training/plans/FeelPick.svelte';
  import { ExternalLink } from '@lucide/svelte';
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
  import { zoneSecs, speed, pauseSecs, sameRoute, typeKey, hasDetail } from '../../lib/training.js';
  import { t, num, locale } from '../../lib/i18n.svelte.js';
  import { stravaName } from '../../lib/stravanames.js';
  import { localDay } from '../../lib/localday.js';
  import { hasMeter } from '../../lib/training/act/power.js';
  import HrCurve from '../../lib/training/act/HrCurve.svelte';
  import ZoneRows from '../../lib/training/act/ZoneRows.svelte';
  import PowerBlock from '../../lib/training/act/PowerBlock.svelte';
  import LoadCurve from '../../lib/training/act/LoadCurve.svelte';
  import ActAnalyses from '../../lib/training/act/ActAnalyses.svelte';
  import GhostStrip from '../../lib/training/act/GhostStrip.svelte';
  import AnaSheet from '../../lib/training/AnaSheet.svelte';
  import { hmsOrDays } from '../../lib/touren/strava/fmt.js';
  import { watchStandIn } from '../../lib/flow/fahrtpuls.js';
  import { loadCurve, curveZones, watchHref } from '../../lib/flow/uhrkurve.js';
  import { HEALTH_FEEL_KEY } from '../../lib/flow/healthfeel.js';
  import { call } from '../../lib/health.js';

  let { id = '' } = $props();
  const today = localDay();

  const actQ = $derived(liveQuery(async () => (await db.activities.get(id)) ?? null));
  const allQ = liveQuery(() => db.activities.toArray());
  const act = $derived($actQ);
  // «Puls von der Fitbit» (Noah 07.12.2026): without its own pulse the ride borrows the pulse of the watch's recording of the same session
  const watchQ = $derived(act && act.hrAvg == null ? liveQuery(async () => [(await db.healthDays.get(act.day)) ?? null, (await db.settings.get(HEALTH_FEEL_KEY))?.value ?? null]) : null);
  const watch = $derived(act && $watchQ ? watchStandIn(act, $watchQ[0], ($allQ ?? []).filter((a) => a.day === act.day), $watchQ[1]) : null);
  let wcur = $state({ state: 'wait' });
  let wAsked = '';
  $effect(() => {
    if (!act || !watch) return;
    const key = `${act.id}|${watch.start ?? ''}|${watch.type ?? ''}`;
    if (wAsked === key) return;
    wAsked = key;
    wcur = { state: 'wait' };
    loadCurve(db, act.day, watch, { call }).then((r) => {
      if (wAsked === key) wcur = r; // a late answer for the ride opened before stays out
    });
  });
  const wOk = $derived(watch && wcur.state === 'ok' ? wcur : null);
  const watchAvg = $derived(watch ? (wOk?.avg ?? (Number(watch.hr) > 0 ? Math.round(Number(watch.hr)) : null)) : null);
  const watchMax = $derived(wOk?.max ?? null);
  const ownSecs = $derived(act ? zoneSecs(act.hist, zones.bounds) : null);
  const secs = $derived(ownSecs ?? (wOk ? curveZones(wOk, zones.bounds) : null));
  const fromWatch = $derived(!ownSecs && !!secs);
  const same = $derived(act ? sameRoute($allQ ?? [], act) : { list: [], fastest: null });
  // the values card: speed from Strava or from distance and time; the power values go to «Leistung» with a power meter
  const spdAvg = $derived(act ? (act.spdAvg ?? speed(act)) : null);
  const meter = $derived(hasMeter(act));
  const gearName = $derived(act ? (strava.prefs.gear.find((g) => g.id === act.gearId)?.name ?? '') : '');
  const longDay = $derived(act ? new Date(`${act.day}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }) : '');
  const source = $derived(zones.source === 'own' ? t('your own zones') : zones.source === 'strava' ? t('your zones from Strava') : t('standard zones (maximum heart rate {n})', { n: 190 }));

  // an older activity: its heart rate comes when it is opened (once per visit)
  let asked = $state('');
  let fetchErr = $state('');
  $effect(() => {
    if (!act || hasDetail(act) || (act.hrAvg == null && !act.wDevice && !(act.km > 0)) || !strava.key || asked === act.id) return;
    asked = act.id;
    loadDetail(db, act.id).catch((e) => (fetchErr = e?.code === 'strava_busy' ? t('Strava is busy right now; the heart rate comes with the next fetch.') : t('The heart rate could not be fetched just now.')));
  });

  let note = $state('');
  $effect(() => {
    note = act?.note ?? '';
  });
  const saveNote = () => act && note !== (act.note ?? '') && db.activities.update(act.id, { note: note.trim() });
</script>

<div class="ta">
  <header class="ph">
    <Crumb path={[{ href: '#/flow', label: t('Active|place') }, { href: '#/flow/training?view=list', label: t('Training|tab') }]} here={stravaName(act?.name ?? '')} />
    {#if act}<PageHead title={stravaName(act.name) || t(typeKey(act.type))} sub={[`${longDay}, ${act.time}`, act.kind === 'bike' && gearName ? gearName : t(typeKey(act.type))].join(' · ')} />{/if}
  </header>

  {#if act === undefined}
    <p class="hint" role="status">{t('Loading …')}</p>
  {:else if !act}
    <Empty text={t('This activity is not here (any more).')} action={{ label: t('All activities'), href: '#/flow/training?view=list' }} />
  {:else}
    <div class="lay">
      <div class="col">
        <div class="card vals num" data-section="values">
          {#if act.movingS}<span data-val="moving"><b>{rideTimeS(act.movingS)}</b><small>{t('Moving time|act')}</small></span>{/if}
          {#if act.elapsedS}<span data-val="elapsed"><b>{hmsOrDays(act.elapsedS)}</b><small>{t('Elapsed time|act')}</small></span>{/if}
          {#if act.km}<span data-val="km"><b>{num(act.km)} km</b><small>{t('Distance')}</small></span>{/if}
          {#if act.hm != null}<span data-val="hm"><b>{num(act.hm)} {t('Hm|short')}</b><small>{t('Metres climbed')}</small></span>{/if}
          {#if spdAvg != null}<span data-val="speed"><b>{num(spdAvg)}{act.spdMax ? ` / ${num(act.spdMax)}` : ''}</b><small>{act.spdMax ? t('Ø / max km/h') : t('Ø km/h')}</small></span>{/if}
          {#if act.hrAvg != null}<span data-val="hr"><b>{act.hrAvg}{act.hrMax != null ? ` / ${act.hrMax}` : ''}</b><small>{act.hrMax != null ? t('Ø / max heart rate') : t('Ø heart rate')}</small></span>{/if}
          {#if act.hrAvg == null && watchAvg != null}<span data-val="hr-watch"><b>{watchAvg}{watchMax != null ? ` / ${watchMax}` : ''}</b><small>{watchMax != null ? t('Ø / max heart rate (Fitbit)') : t('Ø heart rate (Fitbit)')}</small></span>{/if}
          {#if act.cad}<span data-val="cad"><b>{act.cad}</b><small>{t('Ø cadence')}</small></span>{/if}
          {#if act.kcal}<span data-val="kcal"><b>{num(act.kcal)}</b><small>kcal</small></span>{/if}
          {#if act.tempAvg != null}<span data-val="temp"><b>{num(act.tempAvg)} °C</b><small>{t('Temperature (bike computer)')}</small></span>{/if}
          {#if act.pauses?.n > 0}<span data-val="pauses"><b>{act.pauses.n} · {hmsOrDays(pauseSecs(act) ?? 0)}</b><small>{t('Breaks|act')}</small></span>{/if}
          {#if !meter && act.wAvg != null}<span data-power="avg"><b>{act.wAvg} W</b><small>{t('Ø power (Strava estimate)')}</small></span>{/if}
        </div>

        <!-- «Beat your Ghost» (Noah 04.11.2026 «2a»): the result in one line, a tap goes to the card -->
        <GhostStrip {act} all={$allQ ?? []} />

        <!-- «Strava-Fahrt vollständig» (Noah 19.10.2026 «2a»): kind, commute, device, bests, «How hard?», comment; loaded only here -->
        {#await import('../../lib/training/act/RideFacts.svelte') then m}<m.default {act} />{/await}

        <!-- «Garmin gegen Fitbit» (Noah 27.11.2026): when the watch recorded the same ride too, one quiet card compares the two (only for a ride of a Garmin) -->
        {#await import('../../lib/training/act/WatchCompare.svelte') then m}<m.default {act} />{/await}

        <PowerBlock {act} all={$allQ ?? []} {today} />

        <Sec id="zones-h" title={t('Time in heart rate zones')} sub={source} more={{ label: t('change zones'), href: '#/flow/training?zones=1' }}>
          <div class="card zones" data-section="zone-time">
            {#if secs}
              <ZoneRows {secs} bounds={zones.bounds} />
              {#if fromWatch}
                <p class="hint" data-hr-from="watch">{t('Heart rate from your Fitbit: it recorded this session too.')}</p>
                <a class="wlink" href={watchHref(act.day, watch)} data-watch-open>{t('Open the workout of the watch')} ›</a>
              {/if}
            {:else if act.hrAvg == null && watch && wcur.state === 'wait'}
              <p class="hint" role="status">{t('Fetching the heart rate of your Fitbit …')}</p>
            {:else if act.hrAvg == null && watchAvg != null}
              <p class="hint" data-hr-from="watch">{t('Your Fitbit recorded this session (Ø {n}), but its heart rate over time is not here just now.', { n: watchAvg })}</p>
              <a class="wlink" href={watchHref(act.day, watch)} data-watch-open>{t('Open the workout of the watch')} ›</a>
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

        <HrCurve curve={act.curve?.length ? act.curve : (wOk?.curve ?? [])} bounds={zones.bounds} avg={act.hrAvg ?? watchAvg} max={act.hrMax ?? watchMax} />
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
        <Sec id="feel-h" title={t('How hard was it?')} sub={t('Your own answer, in three words or 1 to 10. Only on this device.')}>
          <div class="card nt" data-section="feel"><FeelPick {act} /></div>
        </Sec>

        <Sec id="note-h" title={t('Note')}>
          <div class="card nt">
            <label class="sr" for="act-note">{t('Note on this activity')}</label>
            <textarea id="act-note" class="inp" rows="3" bind:value={note} onblur={saveNote} placeholder={t('How did it feel? (only here, not in Strava)')} data-note></textarea>
          </div>
        </Sec>

        <a class="btn ext" href="https://www.strava.com/activities/{encodeURIComponent(act.id)}" target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" />{t('Open in Strava')}</a>
        <p class="kd"><KindIcon kind={act.kind} size={14} /> {t(typeKey(act.type))}</p>
      </div>
    </div>

    <ActAnalyses {act} all={$allQ ?? []} {today} />
  {/if}
</div>
<AnaSheet />

<style>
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
  .wlink {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--ink);
    font-weight: 600;
    font-size: var(--fs-small);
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
