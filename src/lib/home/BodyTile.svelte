<script>
  /**
   * «Heute neu» N2 (Noah 20.10.2026 15:49 «5a»): «Dein Körper heute», the first tile of Heute. Four Fitbit
   * values of today next to yesterday (body.js). The check of the moment is not here any more (Noah 01.12.2026 «1-9», Punkt 7:
   * the round has ONE door on Heute, «More questions» in the question strip under the greeting).
   * Observation only: the arrow says up or down, no colour for good or bad.
   * Banner (Noah 23.11.2026 «1-4a»): resting pulse (when Fitbit delivered it), active zone minutes today and yesterday,
   * sleep and HRV next to your usual, one quiet arrow when a value is far from it, «Fetch now» under the values.
   */
  import { sleepPending } from '../schlaf-vorlaeufig.js';
  import { liveQuery } from 'dexie';
  import { Activity, ArrowUp, ArrowDown, ArrowRight, ChevronRight, Info } from '@lucide/svelte';
  import { db } from '../db.js';
  import { addDays } from '../health.js';
  import { bodyToday, bodyWeek, BANNER_KEYS } from './body.js';
  import { WORD } from '../auswerten/heute.js'; // «üblich lo–hi»: the one word of the usual range (Noah «4a» 16.12.2026)
  import { bodyHints, NO_KEY, noOf } from './bodyhints.js';
  import { HFV_KEY, hfvWording, hfvSpark, cleanHfv } from './hfv.js';
  import { loadHfvHint, loadHfvLimit, loadRecoveryHint } from './hfv-data.js';
  import { loadBestHint } from '../auswerten/bestwert-data.js';
  import { bestSentence } from '../auswerten/bestwert-text.js';
  import { cleanSettings, SETTINGS_KEY } from '../flow/form/auffaellt.js';
  import { MARKER_KEY, markedDays } from '../flow/marker.js';
  import { putSetting } from '../flowdb.js';
  import { HOME_PLACE } from '../know.js';
  import FitbitStand from '../health/FitbitStand.svelte';
  import TileHead from './TileHead.svelte';
  import { health, fetchNow } from '../health/client.svelte.js';
  import { fitbitEmpty, fitbitStand } from '../health/emptyline.js';
  import { OUTDOOR_KEY, outdoorOf, dayOf, goalFor } from '../outdoor.js';
  import { levelWord } from '../flow/form/words.js';
  import BodySheet from './BodySheet.svelte';
  import { t, tn, locale } from '../i18n.svelte.js';
  import { outdoorActs } from '../outdoorquelle.js';
  import { heute } from './heute/kontext.js';
  import { abgeschlossenQ } from '../flow/abgeschlossen-lesen.js';
  import { hardHint } from '../antworten/wiewars.js';
  import { mondayOf } from '../training.js';

  let { today } = $props();

  const hq = $derived(liveQuery(() => (db.healthDays ? db.healthDays.where('date').aboveOrEqual(addDays(today, -34)).toArray() : [])));
  // «üblich» is the middle of the 12 months, the one calculation of auswerten/normal.js (Fund B3: this tile only held 34 days and said 85 where Auswerten and Gestern said 76);
  // only the three numbers it needs are kept of the older days, and no «üblich» stands before the year is read (no wrong number that changes)
  const uq = $derived(
    liveQuery(async () => (db.healthDays ? (await db.healthDays.where('date').aboveOrEqual(addDays(today, -365)).toArray()).map((r) => ({ date: r.date, hrvMs: r.hrvMs, sleep: r.sleep ? { asleepMin: r.sleep.asleepMin } : undefined })) : [])),
  );
  const body = $derived(bodyToday($hq ?? [], today, new Date().getHours(), $uq ?? []));
  // outdoors (Noah 23.11.2026 «1-4a»): today's minutes of the challenge «outdoors», only while one runs
  const odq = $derived(
    liveQuery(async () => {
      const rec = outdoorOf((await db.settings.get(OUTDOOR_KEY))?.value);
      if (!rec?.from || rec.stopped || today < rec.from || today > rec.until) return null;
      const acts = await outdoorActs(db, today, today);
      return { goal: goalFor(rec, today), total: dayOf(rec, acts, today).total, rec, acts };
    }),
  );
  const od = $derived($odq ?? null);
  // «Jede Sache nur einmal» (Noah 07.12.2026): the minutes of today stand in the line of the card «Für heute»; the field comes back when that line is not on Heute (the hint about the daylight still reads `od`)
  const hh = heute();
  const odField = $derived(!!od && !hh?.draussenInZeile);
  // the one quiet hint line (Noah 23.11.2026 «1-4a», point 3): pulse, then week load, then daylight; «Not today» hides one for the day
  const setq = liveQuery(() => db.settings.bulkGet([MARKER_KEY, SETTINGS_KEY, HOME_PLACE, NO_KEY, HFV_KEY]));
  let minute = $state(Date.now());
  $effect(() => {
    const id = setInterval(() => (minute = Date.now()), 60000);
    return () => clearInterval(id);
  });
  const nq = $derived(noOf($setq?.[3]?.value));
  // «HFV in den Vordergrund» (Noah 29.11.2026 «1a 3a»): a high HFV is the first hint. It needs the last 12 months for the usual range,
  // so the year is read only when today has an HFV value and the hint is on (hfv.js)
  const hfvq = $derived(liveQuery(() => loadHfvHint(db, today)));
  // «Hinweiszeile» (Noah 29.11.2026 «1b»): sleep or HFV far under your usual, the other side of the hints (recovery.js)
  const recq = $derived(liveQuery(() => loadRecoveryHint(db, today)));
  // «Neue Bestwerte» (Noah 13.12.2026): today's resting pulse or HFV is the best for a long time (auswerten/bestwert.js)
  const bestq = $derived(liveQuery(() => loadBestHint(db, today)));
  // «Wie war's?» (Noah «3b» 23.12.2026): the sessions of this week with their word, from the one list of all activities; three hard ones make the line (wiewars.js)
  const weekq = $derived(abgeschlossenQ(mondayOf(today)));
  const hardH = $derived(hardHint($weekq ?? [], today));
  // the limit line is the limit of the hint (your own, or the highest 10 % of your 12 months, Noah «1a» 02.01.2027)
  const limq = $derived(liveQuery(() => loadHfvLimit(db, today)));
  const spark = $derived(hfvSpark($hq ?? [], today, { min: $limq ?? cleanHfv($setq?.[4]?.value).min }));
  // all hints of today in their fixed order (Noah «4a»); the first is the line, the others wait behind «+ n more» (Noah «3b»)
  const hints = $derived(
    $setq
      ? bodyHints({ hfv: $hfvq ?? null, recovery: $recq ?? null, best: $bestq ?? null, hard: hardH, health: $hq ?? [], today, marked: markedDays($setq[0]?.value), settings: cleanSettings($setq[1]?.value), rec: od?.rec, activities: od?.acts ?? [], place: $setq[2]?.value ?? null, now: new Date(minute), no: nq })
      : [],
  );
  const hint = $derived(hints[0] ?? null);
  let moreOpen = $state(false);
  const hmText = (min) => `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;
  const hintTextOf = (h) => {
    if (!h) return '';
    if (h.kind === 'recovery') {
      // «üblich» is the usual range of the 12 months (Noah «4a» 16.12.2026): the sentence names it, as on Auswerten › Stand
      if (h.sleep && h.hrv) return t('Your sleep was {h} and your HRV is {v} ms: both are under your usual range. A calmer day fits.', { h: hmText(h.sleep.min), v: h.hrv.v });
      if (h.sleep) return t('Your sleep was {h}, under your usual range ({lo}–{hi}). A calmer day fits.', { h: hmText(h.sleep.min), lo: hmText(h.sleep.lo), hi: hmText(h.sleep.hi) });
      return t('Your HRV is {v} ms today, under your usual range ({lo}–{hi}). A calmer day fits.', { v: h.hrv.v, lo: h.hrv.lo, hi: h.hrv.hi });
    }
    if (h.kind === 'hfv') {
      const w = hfvWording(h);
      if (w === 'share') return t('Your HRV is {v} ms today, higher than on {share} of 100 days of yours. A good day for something demanding.', { v: h.v, share: h.share });
      if (w === 'usual') return t('Your HRV is {v} ms today, above your usual range ({lo}–{hi}). A good day for something demanding.', { v: h.v, lo: h.lo, hi: h.hi });
      return t('Your HRV is {v} ms today, above your limit of {min}. A good day for something demanding.', { v: h.v, min: h.min });
    }
    if (h.kind === 'best') return bestSentence(h, today, { long: false });
    if (h.kind === 'pulse') return tn(h.n, 'Your resting pulse has been {above} beats above your usual for {n} day.', 'Your resting pulse has been {above} beats above your usual for {n} days.', { above: h.above });
    if (h.kind === 'load') return t(h.dir > 0 ? 'Active zone minutes of the last 7 days: {a}, {pct} % more than a week on average in the 4 weeks before ({b}).' : 'Active zone minutes of the last 7 days: {a}, {pct} % fewer than a week on average in the 4 weeks before ({b}).', { a: h.recent, pct: h.pct, b: h.base });
    if (h.kind === 'hard') return t('This week (Monday to today) you called {n} sessions «hard».', { n: h.n });
    return h.latest ? t('Daylight until {set}. To get the {n} outdoor minutes still missing, start by {latest}.', { set: h.set, n: h.missing, latest: h.latest }) : t('Daylight until {set}. It gets short for the {n} outdoor minutes still missing.', { set: h.set, n: h.missing });
  };
  const HINT_GO = { recovery: '#/flow/form', hfv: '#/flow/form', best: '#/flow/form', pulse: '#/flow/form', load: '#/flow/stats/azm', light: '#/flow', hard: '#/auswerten/woche' };
  const hintNo = (h) => putSetting(db, NO_KEY, { ...nq, [h.kind]: today });
  // today's level from Form und Erholung (the same answer as on Aktiv); the big calculation loads only now, not at the start
  let formLevel = $state(null);
  $effect(() => {
    const rows = $hq;
    const d = today;
    if (!rows?.length) return void (formLevel = null);
    let live = true;
    import('../form-data.js').then((m) => m.loadForm(d)).then((f) => live && (formLevel = f?.ready?.level ?? null)).catch(() => live && (formLevel = null));
    return () => (live = false);
  });
  // Noah 2.11.2026 «1a»: nothing new from Fitbit yet → the last values of the last 7 days, each marked with its day
  const lastVals = $derived(body.rows.some((r) => r.now != null) ? null : bodyWeek($hq ?? [], today));
  // Noah 7.11.2026 «1a 2a»: some values are of today, others not yet (Fitbit delivers the night late): each one that is
  // missing shows the last value with its day, and one line says why, with «Fetch now»
  const partial = $derived(body.rows.some((r) => r.now != null) && body.rows.some((r) => r.now == null && r.last));
  const sleepPartial = $derived(sleepPending(($hq ?? []).find((r) => r.date === today)?.sleep?.asleepMin, today, minute));
  const showHint = $derived(health.prefs?.connected && (partial || (lastVals?.any && lastVals.rows.some((r) => r.now != null && r.day !== today))));
  const stand = $derived(fitbitStand(health));
  const dayTag = (day) => (day === addDays(today, -1) ? t('from yesterday') : shortDay(day));
  const n1 = (x) => Number(x).toLocaleString(locale(), { maximumFractionDigits: 1 });
  const LABEL = { pulse: 'Resting pulse|body', sleep: 'Sleep|body', score: 'Sleep score|body', azm: 'Active zone minutes|body', hrv: 'HRV', steps: 'Steps' };
  const TAB = { pulse: 'hr', azm: 'azm', sleep: 'sleep', hrv: 'hrv', steps: 'steps' }; // the tab of Körperwerte a field opens on a computer
  const UNIT = { azm: 'min', hrv: 'ms' };
  const num0 = (x) => Number(x).toLocaleString(locale(), { maximumFractionDigits: 0 });
  // sleep as «4 h 10» (hours and minutes), the other values as whole numbers
  const hm = (h) => `${Math.floor(Math.round(h * 60) / 60)} h ${String(Math.round(h * 60) % 60).padStart(2, '0')}`;
  const fmt = (r, x) => (x == null ? '–' : r.key === 'sleep' ? hm(x) : r.key === 'score' && r.kind === 'efficiency' ? `${x} %` : r.key === 'steps' ? num0(x) : String(Math.round(x)));
  // a duration never breaks inside («6 h 55» stays one piece; the range may break after its dash)
  const keep = (x) => String(x).replace(/ /g, '\u00a0');
  const label = (r) => (r.key === 'score' && r.kind === 'efficiency' ? t('Sleep efficiency|body') : t(LABEL[r.key]));
  const banner = (rows) => BANNER_KEYS.map((k) => rows.find((r) => r.key === k)).filter(Boolean);
  // «geholt 07:12» / «geholt gestern 22:40»: when Fitbit delivered the day
  const fetched = (f) => (f ? t('fetched {when}', { when: f.day === 'today' ? f.hm : `${f.day === 'yesterday' ? t('yesterday') : shortDay(f.day)} ${f.hm}`.trim() }) : '');
  const offWord = (o, key) => (key === 'steps' ? (o < 0 ? t('fewer than yesterday by now') : t('more than yesterday by now')) : o < 0 ? t('lower than usual') : t('higher than usual'));
  // the line under a value of today: pulse = when fetched; steps = yesterday by now (else yesterday whole); sleep, HRV = your usual range (12 months, as on Stand); else yesterday
  const subOf = (r) => (r.key === 'pulse' ? fetched(r.fetched) : r.key === 'steps' ? (r.byNow != null ? t('yesterday by now {v}', { v: fmt(r, r.byNow) }) : r.before != null ? t('yesterday, whole day {v}', { v: fmt(r, r.before) }) : '') : r.span ? t(WORD.short, { lo: keep(fmt(r, r.span.lo)), hi: keep(fmt(r, r.span.hi)) }) : r.before != null ? t('yesterday {v}', { v: fmt(r, r.before) }) : partial ? t('today|body') : '');
  // «Neuer Schwung» Blatt von unten (Noah 27.10.2026 «a»), on every screen since Noah «2 a» 29.11.2026: «Details» opens the sheet, a tap on a value opens its curve
  let sheet = $state(false);
  const shortDay = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' });
</script>

<section class="bd surf" aria-labelledby="bd-h" data-section="body">
  <div class="hd">
    <TileHead icon={Activity} id="bd-h" title={t('Your body today')} />
    <button type="button" class="go" aria-haspopup="dialog" onclick={() => (sheet = true)} data-body-open>{t('Details|body')}<ChevronRight size={16} aria-hidden="true" /></button>
  </div>
  {#snippet field(r, v, sub, fetch, stale)}
    <div data-body={r.key} class="fld" class:off={r.off} class:big={r.key === 'hrv'}>
      <dt>{label(r)}</dt>
      <dd class="v">
        <a class="va" href="#/flow/stats/{TAB[r.key]}" data-body-go={r.key}><b class="num" data-body-stale={stale ? '' : undefined}>{fmt(r, v)}</b></a>
        {#if UNIT[r.key]}<small>{UNIT[r.key]}</small>{/if}
        {#if r.off}<span class="mk" role="img" aria-label={offWord(r.off, r.key)} title={offWord(r.off, r.key)}>{#if r.off < 0}<ArrowDown size={14} aria-hidden="true" />{:else}<ArrowUp size={14} aria-hidden="true" />{/if}</span>{/if}
      </dd>
      {#if sub}<dd class="yd" title={r.key === 'azm' && r.before != null ? t('yesterday {v}', { v: fmt(r, r.before) }) : undefined}><span class="num">{sub}</span></dd>{/if}
      {#if fetch}<dd class="yd" data-body-fetched><span class="num">{fetch}</span></dd>{/if}
      {#if r.key === 'hrv' && spark}
        <dd class="sp" data-body-spark>
          <svg viewBox="0 0 100 34" role="img" aria-label={t('HRV of the last {n} days', { n: spark.n })}>
            {#if spark.limitY != null}<line class="lm" x1="0" x2="100" y1={spark.limitY} y2={spark.limitY} />{/if}
            <polyline class="ln" points={spark.points.map((p) => p.join(',')).join(' ')} />
            <circle class="dt" cx={spark.last[0]} cy={spark.last[1]} r="2.6" />
          </svg>
        </dd>
      {/if}
    </div>
  {/snippet}
  {#snippet extras()}
    {#if odField}
      <div data-body="outdoor" class="fld">
        <dt>{t('Outdoors')}</dt>
        <dd class="v"><a class="va" href="#/flow" data-body-go="outdoor"><b class="num">{od.total}</b></a><small>min</small></dd>
        <dd class="yd"><span class="num">{t('of {n}', { n: od.goal })}</span></dd>
        <dd class="bar" role="img" aria-label={t('{a} of {b} min outdoors', { a: od.total, b: od.goal })}><i style:width="{Math.min(100, Math.round((od.total / Math.max(1, od.goal)) * 100))}%"></i></dd>
      </div>
    {/if}
    {#if formLevel}
      <div data-body="level" class="fld">
        <dt>{t('Today|level')}</dt>
        <dd class="v"><a class="va" href="#/flow/form" data-body-go="level"><b class="num">{levelWord(formLevel)}</b></a></dd>
        <dd class="yd"><span class="num">{t('Form and recovery')}</span></dd>
      </div>
    {/if}
  {/snippet}
  {#if body.rows.some((r) => r.now != null)}
    <dl class="vals">
      {#each banner(body.rows).filter((r) => r.now != null || r.last) as r (r.key)}
        {#if r.now == null}
          <!-- no reading of today yet: the last value, with its day (never an empty dash) -->
          {@render field(r, r.last.value, dayTag(r.last.day), r.key === 'pulse' ? fetched(r.fetched) : '', true)}
        {:else}
          {@render field(r, r.now, subOf(r), '', false)}
        {/if}
      {/each}
      {@render extras()}
    </dl>
  {:else if lastVals?.any}
    <dl class="vals" data-body-last>
      {#each banner(lastVals.rows).filter((r) => r.now != null) as r (r.key)}
        {@render field(r, r.now, r.day === addDays(today, -1) ? t('from yesterday') : shortDay(r.day), '', true)}
      {/each}
      {@render extras()}
    </dl>
  {:else}
    {@const e = fitbitEmpty(health)}
    <p class="empty" data-fitbit-empty={e.why}>{e.text ? t(e.text, { date: e.date ? shortDay(e.date) : '' }) : t('Connect Fitbit and your resting pulse, sleep and active zone minutes show here.')} <a href={e.href}>{t(e.link)}</a></p>
  {/if}
  {#if hint}
    <p class="qh" data-body-note={hint.kind}>
      <Info size={16} aria-hidden="true" />
      <span>{hintTextOf(hint)} <a href={HINT_GO[hint.kind]}>{t('See|note')}</a></span>
      <button type="button" class="again" onclick={() => hintNo(hint)} data-body-note-no>{t('Not today')}</button>
    </p>
    {#if hints.length > 1}
      <button type="button" class="more" aria-expanded={moreOpen} onclick={() => (moreOpen = !moreOpen)} data-body-note-more>{moreOpen ? t('Fewer hints ‹') : t('+ {n} more ›', { n: hints.length - 1 })}</button>
      {#if moreOpen}
        {#each hints.slice(1) as h (h.kind)}
          <p class="qh" data-body-note={h.kind}>
            <Info size={16} aria-hidden="true" />
            <span>{hintTextOf(h)} <a href={HINT_GO[h.kind]}>{t('See|note')}</a></span>
            <button type="button" class="again" onclick={() => hintNo(h)} data-body-note-no>{t('Not today')}</button>
          </p>
        {/each}
      {/if}
    {/if}
  {/if}
  {#if showHint}
    <!-- Noah 7.11.2026 «2a»: why a value is not of today, and the way to fetch it -->
    <p class="hint" data-body-hint>
      <span>{t('Fitbit has not delivered all of today\'s values yet. The last ones are shown with their day.')}</span>
      {#if !stand?.failed}<button type="button" class="again" disabled={health.busy} onclick={() => fetchNow()} data-body-fetch>{health.busy ? t('Fetching …') : t('Fetch now|fitbit')}</button>{/if}
    </p>
  {/if}
  {#if sleepPartial}
    <!-- Noah 17.12.2026: a short night in the morning may be only half delivered; it does not count for the form until 11:00 (schlaf-vorlaeufig.js) -->
    <p class="hint" data-body-sleep-pending>
      <span>{t('The night may not be all here yet: Fitbit often delivers it later. Until then it does not count for your form.')}</span>
      {#if !showHint && !stand?.failed}<button type="button" class="again" disabled={health.busy} onclick={() => fetchNow()} data-body-fetch>{health.busy ? t('Fetching …') : t('Fetch now|fitbit')}</button>{/if}
    </p>
  {/if}
  <FitbitStand again={!showHint} />
</section>
<BodySheet bind:open={sheet} {today} />

<style>
  .bd {
    display: flex;
    flex-direction: column;
    gap: 12px;
    height: 100%;
    padding: 14px 18px;
    box-sizing: border-box;
  }
  .hd {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .hd :global(.th) {
    flex: 1;
  }
  .go {
    border: 0;
    background: transparent;
    padding: 0;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--hi);
    font-weight: 600;
    font-size: var(--fs-small);
    text-decoration: none;
  }
  .vals {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(66px, 1fr));
    gap: 6px 8px;
    margin: 0;
  }
  /* HFV (Noah 29.11.2026 «3a»): the first field, the whole row, the number big, the line of the last 14 days at its side */
  .fld.big {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 150px);
    grid-template-areas: 'dt sp' 'v sp' 'yd sp';
    column-gap: 14px;
    align-items: end;
  }
  /* wide screens (Heute-Test 02.01.2027: the numbers sat in the left third, the line alone at the far right): HFV with its line first, the other values next to it in the same row */
  @media (min-width: 1200px) {
    .vals {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 10px 20px;
    }
    .vals .fld {
      flex: 1 1 100px;
      min-width: 0;
    }
    .vals .fld.big {
      flex: 2.2 1 340px;
    }
  }
  .fld.big dt {
    grid-area: dt;
  }
  .fld.big dd.v {
    grid-area: v;
  }
  .fld.big .yd {
    grid-area: yd;
  }
  .vals .fld.big dd.v b {
    font-size: var(--fs-num);
    line-height: 1.1;
  }
  .vals dd.sp {
    grid-area: sp;
    align-self: stretch;
    min-height: var(--tap);
  }
  .sp svg {
    display: block;
    width: 100%;
    height: auto;
    max-height: 56px;
    overflow: visible;
  }
  .sp .ln {
    fill: none;
    stroke: var(--ink-2);
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  }
  .sp .lm {
    stroke: var(--ink-3);
    stroke-width: 1;
    stroke-dasharray: 3 3;
    vector-effect: non-scaling-stroke;
  }
  .sp .dt {
    fill: var(--hi);
  }
  .fld {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }
  .vals dt,
  .yd,
  .empty {
    color: var(--ink-3);
    font-size: var(--fs-small);
    margin: 0;
  }
  .vals dt {
    font-size: var(--fs-tiny);
  }
  .fld .yd {
    font-size: var(--fs-tiny);
    line-height: 1.25;
  }
  .vals dd {
    margin: 0;
  }
  .vals dd.v {
    display: flex;
    flex-wrap: nowrap;
    align-items: baseline;
    gap: 0 3px;
  }
  .vals b {
    font-size: var(--fs-sub);
    white-space: nowrap;
  }
  .vals dd.v small {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    font-weight: 600;
  }
  .va {
    color: inherit;
    text-decoration: none;
  }
  .va::after {
    content: '';
    position: absolute;
    inset: -4px -6px;
    border-radius: 10px;
  }
  .va:hover::after {
    background: color-mix(in srgb, var(--hi) 6%, transparent);
  }
  .va:focus-visible::after {
    outline: var(--focus-ring);
  }
  .vals dd.bar {
    height: 4px;
    margin-top: 3px;
    border-radius: 2px;
    background: color-mix(in srgb, var(--ink-3) 22%, transparent);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--hi);
  }
  .mk {
    display: inline-flex;
    align-self: center;
    color: var(--ink-3);
  }
  .yd {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
  .empty a {
    color: var(--hi);
    font-weight: 600;
  }
  .hint {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 12px;
    margin: 0;
    padding: 8px 12px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--hi) 8%, var(--paper));
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .hint span {
    flex: 1 1 180px;
  }
  .qh {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .qh > :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .qh span {
    flex: 1;
    min-width: 0;
  }
  .more {
    justify-self: start;
    align-self: flex-start;
    min-height: var(--tap);
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    text-decoration: underline;
    cursor: pointer;
  }
  .qh a {
    color: var(--hi);
    font-weight: 600;
    white-space: nowrap;
  }
  .qh .again {
    flex: none;
  }
  .again {
    border: 0;
    background: transparent;
    padding: 0;
    min-height: var(--tap);
    color: var(--hi);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
</style>
