<script>
  /**
   * «Fitbit-Einheiten mit Pulsverlauf» (Noah 01.12.2026 «ich war heute im gym. wo sehe ich detaillierte angaben zur einheit inkl. puls über die zeit
   * (verlauf)», «ist mit fitbit aufgezeichnet», answered «a»): one workout of the Fitbit watch, #/flow/training/w/<day|start|type>. Its numbers (what the
   * watch wrote: length, calories, mean pulse, steps, distance), the time in the five heart rate zones and the pulse over the time. The pulse curve
   * comes from Google Health when the page opens (api/google?step=hr-curve) and is kept on this device, so it shows offline and is fetched once.
   * The same session on Strava has its own page (a link says so). Observation only: no value is rated. Pure parts: flow/uhrkurve.js.
   */
  import { liveQuery } from 'dexie';
  import { RefreshCw } from '@lucide/svelte';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import Sec from '../../lib/flow/kit/Sec.svelte';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import Empty from '../../lib/ui/Empty.svelte';
  import HrCurve from '../../lib/training/act/HrCurve.svelte';
  import ZoneRows from '../../lib/training/act/ZoneRows.svelte';
  import { pulsZahlen } from '../../lib/flow/pulszahlen.js';
  import Fakten from '../../lib/training/act/Fakten.svelte';
  import { shiftDay } from '../../lib/training.js';
  import { vorherOf, kardioFitness } from '../../lib/flow/einheitfakten.js';
  import WatchParts from '../../lib/training/act/WatchParts.svelte';
  import { db } from '../../lib/db.js';
  import { call } from '../../lib/health.js';
  import { zones } from '../../lib/strava/zones.svelte.js';
  import { STRAVA_HASH } from '../../lib/strava/client.svelte.js';
  import { FITBIT_HASH } from '../../lib/health/client.svelte.js';
  import { HEALTH_FEEL_KEY, exKey, noteOfEx, withNoteEx, uncut, shownStart, noCutOf, withNoCut, noTempoOf, segsOf } from '../../lib/flow/healthfeel.js';
  import KuerzenSheet from '../../lib/flow/KuerzenSheet.svelte';
  import { setCut } from '../../lib/flow/kuerzen.js';
  import { queryOf } from '../../lib/frei.js';
  import TempoSheet from '../../lib/flow/TempoSheet.svelte';
  import { isTreadmill, tempoFromNote, paceOf, setTempo, declineTempo } from '../../lib/flow/tempo.js';
  import { MAX_NOTE } from '../../lib/flow/notiztext.js';
  import { offerDone } from '../../lib/ui/rename.svelte.js';
  import { typeOf } from '../../lib/flow/fitbittraining.js';
  import { keepRecovery } from '../../lib/flow/erholungspeicher.js';
  import { isWalk } from '../../lib/flow/dieselbe.js';
  import { parseId, workoutOf, loadCurve, curveZones, trimCurve, suggestEnd, sameOnStrava, stravaOfDay, watchTitle, similarBefore } from '../../lib/flow/uhrkurve.js';
  import { hoursMin } from '../../lib/charts/exact.js';
  import { actName } from '../../lib/flow/ui.svelte.js';
  import { actHref } from '../../lib/strava/acthref.js';
  import { rideTimeS } from '../../lib/review/fmt.js';
  import { t, num, locale } from '../../lib/i18n.svelte.js';

  // a spinning class has no road: the few metres the watch guesses say nothing (Noah 08.12.2026 «0.17 km beim Spinning ergibt keinen Sinn»)
  const INDOOR_TYPE = /^(SPINNING|INDOOR_CYCLING|STATIONARY)/i;
  let { id = '' } = $props();
  const p = $derived(parseId(id));

  // the day row and the corrections, live: the page also works for a workout the watch wrote a moment ago
  const rowQ = $derived(p ? liveQuery(async () => [(await db.healthDays.get(p.date)) ?? null, (await db.settings.get(HEALTH_FEEL_KEY))?.value ?? null]) : null);
  const row = $derived($rowQ?.[0] ?? null);
  const w = $derived(p && row ? workoutOf(id, row, $rowQ?.[1] ?? null) : null);
  const loaded = $derived($rowQ !== undefined);
  // the cardio fitness: the day's value and the one 3 to 5 weeks before (a few rows of the watch, nothing stored)
  const fitQ = $derived(p ? liveQuery(async () => (await db.healthDays.where('date').between(shiftDay(p.date, -36), p.date, true, true).toArray()) ?? []) : null);
  const fitness = $derived(p ? kardioFitness($fitQ ?? [], p.date) : null);

  // «Notiz zu jedem Haken» (Noah 23.12.2026 «3a»): a workout that only the watch knows has no tick; its note lives with its answers (healthfeel.js `n`)
  const savedNote = $derived(p && w ? noteOfEx($rowQ?.[1] ?? null, p.date, w) : '');
  let note = $state('');
  $effect(() => {
    note = savedNote;
  });
  async function saveNote() {
    if (!p || !w || note.trim() === savedNote.trim()) return;
    const was = savedNote;
    const key = exKey(p.date, w);
    const put = async (text) => db.settings.put({ key: HEALTH_FEEL_KEY, value: withNoteEx((await db.settings.get(HEALTH_FEEL_KEY))?.value ?? null, key, text) });
    await put(note);
    offerDone(note.trim() ? t('Note saved.') : t('Note removed.'), () => put(was));
  }

  // «Kürzen» (Noah 01.01.2027 «3c und d»): the part of the recording that really was the workout; the suggestion comes from the pulse (it fell and stayed low to the end)
  let cutOpen = $state(false);
  const suggested = $derived.by(() => {
    if (!p || !w || w.cut || isWalk(w) || rawCur.state !== 'ok' || noCutOf($rowQ?.[1] ?? null, p.date, w)) return null;
    const m = suggestEnd(rawCur);
    return m && m >= 10 ? m : null;
  });
  // «Kürzen …» from a link with ?kuerzen=1 (Noah 01.01.2027 «b», Rundgang): the window opens once
  let autoCut = false;
  $effect(() => {
    if (!autoCut && w && queryOf(location.hash, 'kuerzen') === '1') {
      autoCut = true;
      cutOpen = true;
      history.replaceState(history.state, '', location.href.replace(/[?&]kuerzen=1/, '')); // the address is the plain page again: a reload or «back» does not open the window a second time
    }
  });
  const watchLen = $derived(w?.cut ? w.cut.min0 : Math.round(w?.min ?? 0));
  async function cutTo(c) {
    const prevCut = w.cut ?? null;
    const undo = await setCut(db, p.date, w, c);
    if (!undo) return;
    const key = exKey(p.date, w);
    const whole = rawCur;
    if (whole.state === 'ok') {
      const part = c ? trimCurve(whole, c) : whole;
      if (part) await keepRecovery(db, key, part).catch(() => {}); // the drop after the end of the part, not after the forgotten stop
    }
    offerDone(c ? t('Shortened to {t}.', { t: hoursMin(c.b - c.a) }) : t('The whole recording counts again.'), async () => {
      await undo();
      if (whole.state === 'ok') await keepRecovery(db, key, prevCut ? trimCurve(whole, prevCut) : whole).catch(() => {});
    });
  }
  async function noThanks() {
    if (!p || !w) return;
    const key = exKey(p.date, w);
    const was = (await db.settings.get(HEALTH_FEEL_KEY))?.value ?? null;
    await db.settings.put({ key: HEALTH_FEEL_KEY, value: withNoCut(was, key, true) });
    offerDone(t('Understood, I will not suggest it again.'), () => db.settings.put({ key: HEALTH_FEEL_KEY, value: was }));
  }

  // «Tempo» (Noah 01.01.2027 «1c»): a treadmill workout has the speed of the display; distance = speed × time. The question «Mit welchem Tempo?» stands once under the numbers.
  let tempoOpen = $state(false);
  let askV = $state('');
  const treadmill = $derived(!!w && isTreadmill(w));
  const fromNote = $derived(tempoFromNote(note || savedNote));
  const storedSegs = $derived(w && p ? segsOf($rowQ?.[1] ?? null, p.date, w) : null);
  const askTempo = $derived(treadmill && !w.tempo && !noTempoOf($rowQ?.[1] ?? null, p?.date, w));
  async function tempoTo(segs) {
    const undo = await setTempo(db, p.date, w, segs);
    if (!undo) return;
    offerDone(segs ? t('Speed kept. The distance is now speed times time.') : t('The distance of the watch counts again.'), undo);
  }
  async function askSave() {
    const v = Number(String(askV || fromNote || '').replace(',', '.'));
    if (!(v >= 1 && v <= 40)) return;
    await tempoTo([{ v }]);
    askV = '';
  }
  async function askNo() {
    const undo = await declineTempo(db, p.date, w);
    offerDone(t('Understood, I will not ask again.'), undo);
  }

  // the same session on Strava (the Strava page is the better one, the watch's curve stays here to compare)
  let stravaActs = $state([]);
  let stravaKnown = $state(false);
  $effect(() => {
    if (!p) return;
    stravaKnown = false;
    stravaOfDay(db, p.date).then((l) => ((stravaActs = l), (stravaKnown = true)), () => ((stravaActs = []), (stravaKnown = true)));
  });
  const onStrava = $derived(p && w ? sameOnStrava(p.date, w, stravaActs) : null);

  // «Mit Brustgurt?» (Noah 08.12.2026, step E): a ride outdoors that only the watch knows (no Strava ride, so the bike computer was not started and no strap pulse exists);
  // one calm line, nothing else: the next ride can have the strap
  const edgeHint = $derived(!!w && stravaKnown && !onStrava && typeOf({ name: w.name, type: w.type, km: w.km })?.key === 'bike');

  let hl = $state(null); // the zone (1–5) whose stretches the chart colours (a tap on a zone row)

  // the pulse curve: kept on the device, else asked from the server once
  // the curve of the WHOLE recording is kept and asked for; a workout the person shortened («Kürzen») shows the part that counts (uhrkurve.js trimCurve)
  let rawCur = $state({ state: 'wait' });
  const cur = $derived.by(() => {
    if (rawCur.state !== 'ok' || !w?.cut) return rawCur;
    const part = trimCurve(rawCur, w.cut);
    return part ? { state: 'ok', ...part } : { state: 'none' };
  });
  let asked = '';
  const fetchCurve = (force = false) => {
    if (!p || !w) return;
    rawCur = { state: 'wait' };
    loadCurve(db, p.date, uncut(w), { call, force }).then((r) => (rawCur = r));
  };
  $effect(() => {
    if (!w || asked === id) return;
    asked = id;
    fetchCurve();
  });

  // «Letztes Mal» (Noah 08.12.2026 «4b», then «a»: the grey line distracts, so it is off until asked for): the last similar workout of the watch (same kind,
  // about the same length). Only the small button «Compare with last time» shows when there is one; its curve is fetched (and kept on the device) at the first tap.
  let prev = $state(null); // { date, e } of the last similar workout
  let compare = $state(null); // its curve when it came
  let cmpOn = $state(false);
  let comparedFor = '';
  $effect(() => {
    if (!w || !p || cur.state !== 'ok' || comparedFor === id) return;
    comparedFor = id;
    prev = null;
    compare = null;
    cmpOn = false;
    (async () => {
      const [rows, feel] = await Promise.all([db.healthDays.toArray(), db.settings.get(HEALTH_FEEL_KEY)]);
      prev = similarBefore(rows, p.date, w, feel?.value ?? null);
    })().catch(() => (prev = null));
  });
  const toggleCompare = async () => {
    if (cmpOn) {
      cmpOn = false;
      return;
    }
    if (!compare && prev) {
      const got = await loadCurve(db, prev.date, prev.e, { call }).catch(() => ({ state: 'error' }));
      if (got.state !== 'ok') return;
      compare = { curve: got.curve, endMin: got.endMin, label: t('Last time {day}', { day: new Date(`${prev.date}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', day: 'numeric', month: 'short' }) }) };
    }
    cmpOn = !!compare;
  };

  const secs = $derived(cur.state === 'ok' ? curveZones(cur, zones.bounds) : null);
  // without a real distance (a spinning class, the treadmill, the gym) the tile of the distance gives way to the minutes in zone 2 (Noah 08.12.2026 «3a»)
  const showKm = $derived(!!w && Math.round(w.km * 10) > 0 && !INDOOR_TYPE.test(String(w.type ?? '')));
  const zahl = $derived(pulsZahlen(secs, cur.state === 'ok' ? cur.max : null));
  const avg = $derived(cur.state === 'ok' ? cur.avg : (w?.hr ?? null));
  const longDay = $derived(p ? new Date(`${p.date}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }) : '');
  // called like the person's activity («Indoor-Velo», Noah 01.12.2026); the watch's word («Spinning») stands beside the day
  const myActsQ = liveQuery(() => db.flowActs.toArray());
  const named = $derived(w ? watchTitle(w, $myActsQ ?? [], actName, t('Workout')) : { title: '', sub: '' });
  const title = $derived(named.title);
  const errText = $derived(
    cur.state !== 'error'
      ? ''
      : cur.code === 'unauthorized'
        ? t('Connect Strava once on this device: its key shows the server that this is your device.')
        : cur.code === 'network' || cur.code === 'timeout'
          ? t('No connection just now. The heart rate over time comes when you are online.')
          : cur.code === 'not_connected' || cur.code === 'google_login_needed'
            ? t('Fitbit is not connected (any more). Connect it again under Ich › Fitbit.')
            : t('The heart rate over time could not be fetched just now.'),
  );
</script>

<div class="tw">
  <header class="ph">
    <Crumb path={[{ href: '#/flow', label: t('Active|place') }, { href: '#/flow/alle', label: t('Training|tab') }]} here={title} />
    {#if w}<PageHead {title} sub={[`${longDay}, ${shownStart(w)}`.replace(/, $/, ''), named.sub, t('From your Fitbit watch')].filter(Boolean).join(' · ')} />{/if}
  </header>

  {#if !loaded}
    <p class="hint" role="status">{t('Loading …')}</p>
  {:else if !w}
    <Empty text={t('This workout is not here (any more).')} action={{ label: t('All activities'), href: '#/flow/alle' }} />
  {:else}
    <div class="lay">
      <div class="col">
        <div class="card vals num" data-section="values">
          <span data-val="min"><b>{rideTimeS(Math.round(w.min * 60))}</b><small>{w.cut ? t('Shortened (the watch: {t})', { t: hoursMin(watchLen) }) : t('Time|duration')}</small></span>
          {#if showKm}<span data-val="km"><b>{w.approx && !w.tempo ? `${t('ca.')} ` : ''}{num(w.km)} km</b><small>{w.tempo ? t('Distance (speed × time)') : t('Distance')}</small></span>{#if w.tempo}<span data-val="tempo"><b>{num(w.kmh)} km/h</b><small>{w.seg?.length > 1 ? t('Ø speed') : t('Speed|treadmill')} · {paceOf(w.kmh)}</small></span>{/if}{:else if zahl}<span data-val="z2"><b>{t('{n} min', { n: zahl.z2.min })} · {zahl.z2.pct} %</b><small>{t('Zone 2 Endurance')}</small></span>{/if}
          {#if w.hm}<span data-val="hm"><b>{w.approx ? `${t('ca.')} ` : ''}{num(w.hm)} {t('Hm|short')}</b><small>{t('Metres climbed')}</small></span>{/if}
          {#if avg != null}<span data-val="hr"><b>{avg}{cur.state === 'ok' && cur.max ? ` / ${cur.max}` : ''}</b><small>{cur.state === 'ok' && cur.max ? t('Ø / max heart rate') : t('Ø heart rate')}</small></span>{/if}
          {#if w.kcal}<span data-val="kcal"><b>{w.approx ? `${t('ca.')} ` : ''}{num(w.kcal)}</b><small>kcal</small></span>{/if}
          {#if w.azm}<span data-val="azm"><b>{num(w.azm)}</b><small>{t('Active zone minutes')}</small></span>{/if}
          {#if w.steps}<span data-val="steps"><b>{w.approx ? `${t('ca.')} ` : ''}{num(w.steps)}</b><small>{t('Steps')}</small></span>{/if}
        </div>
        <p class="cutrow" data-kuerzen-row>
          <button type="button" class="btn sm" onclick={() => (cutOpen = true)} data-kuerzen-open>{w.cut ? t('Change the cut …') : t('Shorten …')}</button>
          {#if w.cut}<button type="button" class="btn sm" onclick={() => cutTo(null)} data-kuerzen-back>{t('Use the whole recording')}</button>{/if}
          {#if treadmill}<button type="button" class="btn sm" onclick={() => (tempoOpen = true)} data-tempo-open>{w.tempo ? t('Change the speed …') : t('Speed …')}</button>{/if}
          {#if w.tempo}<button type="button" class="btn sm" onclick={() => tempoTo(null)} data-tempo-back>{t('Use the distance of the watch')}</button>{/if}
        </p>
        {#if askTempo}
          <form class="sugg" data-tempo-ask onsubmit={(e) => (e.preventDefault(), askSave())}>
            <span>{t('At what speed did you run on the treadmill?')}</span>
            <input class="inp askv" type="text" inputmode="decimal" autocomplete="off" aria-label={t('Speed (km/h)')} placeholder={fromNote ? String(fromNote) : '10.9'} bind:value={askV} data-tempo-ask-v />
            <span class="unit">km/h</span>
            <button type="submit" class="btn sm hi" data-tempo-ask-yes>{t('Save')}</button>
            <button type="button" class="btn sm" onclick={askNo} data-tempo-ask-no>{t('No, thanks')}</button>
          </form>
        {/if}

        <Fakten vorher={vorherOf(row)} fitness={fitness} />
        {#if edgeHint}<p class="hint" data-edge-hint>{t('With a chest strap? Start the Edge next time.')}</p>{/if}

        {#if onStrava}
          <a class="card same" href={actHref(onStrava.id)} data-same-strava>
            <span>{t('The same session is on Strava.')}</span>
            <b>{t('Open the activity')}</b>
          </a>
        {/if}

        <Sec id="zones-h" title={t('Time in heart rate zones')} sub={t('Your zones')} more={{ label: t('change zones'), href: '#/flow/training?zones=1' }}>
          <div class="card zones" data-section="zone-time">
            {#if secs}
              <ZoneRows {secs} bounds={zones.bounds} active={hl} onpick={(z) => (hl = z)} />
            {:else if cur.state === 'wait'}
              <p class="hint" role="status">{t('Fetching the heart rate …')}</p>
            {:else}
              <p class="hint">{t('Your watch has no pulse values for this time yet. They come once the watch has synced.')}</p>
            {/if}
          </div>
        </Sec>

        <WatchParts {w} />

        {#if cur.state === 'ok'}
          <HrCurve curve={cur.curve} bounds={zones.bounds} avg={cur.avg} max={cur.max} endMin={cur.endMin} {hl} {compare} {cmpOn} canCompare={!!prev} ontoggle={toggleCompare} source={t('Pulse: Fitbit')} />
          {#if suggested}
            <p class="sugg" data-kuerzen-suggest role="status">
              <span>{t('The heart rate falls after minute {m} and stays low. Shorten to {t}?', { m: suggested, t: hoursMin(suggested) })}</span>
              <button type="button" class="btn sm hi" onclick={() => cutTo({ a: 0, b: suggested })} data-kuerzen-suggest-yes>{t('Shorten')}</button>
              <button type="button" class="btn sm" onclick={noThanks} data-kuerzen-suggest-no>{t('No, thanks')}</button>
            </p>
          {/if}
        {:else if cur.state !== 'wait'}
          <Sec id="curve-h" title={t('Heart rate over time')}>
            <div class="card nocurve" data-section="curve-missing">
              <p class="hint" role="status">{errText || t('Your watch has no pulse values for this time yet. They come once the watch has synced.')}</p>
              {#if cur.state === 'error' && cur.code === 'unauthorized'}
                <a class="btn" href={STRAVA_HASH} data-curve-connect>{t('To Strava')}</a>
              {:else if cur.state === 'error' && (cur.code === 'not_connected' || cur.code === 'google_login_needed')}
                <a class="btn" href={FITBIT_HASH} data-curve-connect>{t('To Fitbit')}</a>
              {:else}
                <button type="button" class="btn" onclick={() => fetchCurve(true)} data-curve-again><RefreshCw size={16} aria-hidden="true" />{t('Try again')}</button>
              {/if}
            </div>
          </Sec>
        {/if}

        <Sec id="note-h" title={t('Note')}>
          <div class="card nt">
            <label class="sr" for="watch-note">{t('Note on this workout')}</label>
            <textarea id="watch-note" class="inp" rows="3" maxlength={MAX_NOTE} bind:value={note} onblur={saveNote} placeholder={t('Who was there, what was it like?')} data-note></textarea>
          </div>
        </Sec>
      </div>
    </div>
  {/if}
  {#if tempoOpen && w}
    <TempoSheet name={title} min={w.min} segs={w.tempo ? storedSegs : null} first={fromNote} curve={cur.state === 'ok' ? cur.curve : []} onsave={tempoTo} onreset={() => tempoTo(null)} onclose={() => (tempoOpen = false)} />
  {/if}
  {#if cutOpen && w}
    <KuerzenSheet name={title} min0={watchLen} curve={rawCur.state === 'ok' ? rawCur.curve : []} cut={w.cut ? { a: w.cut.a, b: w.cut.b } : null} suggested={suggested} onsave={cutTo} onreset={() => cutTo(null)} onclose={() => (cutOpen = false)} />
  {/if}
</div>

<style>
  .tw {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 1240px;
    margin: 0 auto;
    min-width: 0;
  }
  .tw :global(.pagehead) {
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
      grid-template-columns: minmax(0, 1.4fr);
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
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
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
  .nocurve {
    padding: 14px 20px;
  }
  .same {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: var(--tap);
    padding: 12px 20px;
    color: var(--ink);
    text-decoration: none;
  }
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
  .sugg span.unit {
    flex: 0 0 auto;
    margin-left: -4px;
  }
  .askv {
    width: 6.5rem;
  }
  .nt {
    padding: 14px 20px;
  }
  .nt textarea {
    width: 100%;
    box-sizing: border-box;
  }
  .hint {
    margin: 0 0 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
