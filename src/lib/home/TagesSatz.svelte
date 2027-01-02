<script>
  // «Für heute» (Noah 24.11.2026 «1-5», card 29.11.2026): the ONE recommendation of the day, right under the chips. Rules in tag/tageslage.js
  // (the day's calculation, shared with «Gestern»), texts in tagessatz.js. From 18:00 the card looks to tomorrow, from 22:00 it is gone.
  // It names the plan of the week and offers «Move» (never moves it by itself), «Wrong for me» notes why (only on this device), the slider
  // «Careful / Normal / Bold» sits in «Why?». The line «Outdoors / Meditation» (variant C) lives in the card too.
  // The calculation of «Form und Erholung» loads only once the page is calm (it is big); until then nothing stands here.
  import { liveQuery } from 'dexie';
  import { Sparkles, MoveRight } from '@lucide/svelte';
  import { db } from '../db.js';
  import { addDays } from '../health.js';
  import { loadHint } from './bodyhints.js';
  import { loadHfvHint } from './hfv-data.js';
  import NichtJetzt from '../nichtjetzt/NichtJetzt.svelte';
  import { nj, putAway as njAway } from '../nichtjetzt/nichtjetzt.svelte.js';
  import { isAway } from '../nichtjetzt/nichtjetzt.js';
  import { tageslage, phaseOf, tipOfLevel } from '../tag/tageslage.js';
  import { tourOfDay, alreadyShown } from '../tag/tour-morgen.js';
  import { readMut, writeMut, readPasst, addPasst, addOk, clearPasst, levelOfDay } from '../tag/lage-lokal.js';
  import { PLAN_KEY, planOf, planValue, prunePlan, shiftDay } from '../training.js';
  import { toast } from '../flow/ui.svelte.js';
  import ChallengeLine from './ChallengeLine.svelte';
  import { lowToday } from '../wohl.js';
  import { medQuery } from '../flow/data.svelte.js';
  import { beginMed, tplStart, medTemplates, isMedAct } from '../flow/hobby/medstart.js';
  import { tplName } from '../flow/hobby/words.js';
  import { ensureMedSeed3, putSetting } from '../flowdb.js';
  import { clockState } from '../flow/ui.svelte.js';
  import { t, num } from '../i18n.svelte.js';

  // dry / dryNext: the forecast of today / tomorrow is dry (true), wet (false) or unknown (null); hour: the hour of the day
  // tourShown: the id of the tour the card «My tour» names on Today; «Tomorrow: <tour>» then does not say it a second time (Skitour-Klicktest B12, 18.12.2026)
  let { today, dry = null, dryNext = null, hour = 12, show = true, trips = [], tourShown = null, oncalm = null } = $props();
  const hfvq = $derived(liveQuery(() => loadHfvHint(db, today)));
  const hq = $derived(liveQuery(() => (db.healthDays ? db.healthDays.where('date').aboveOrEqual(addDays(today, -34)).toArray() : [])));
  let loaded = $state(false);
  let ready = $state(null);
  const base = $derived(ready?.level ?? null);
  $effect(() => {
    if (!show) {
      loaded = false;
      return void (ready = null);
    }
    const d = today;
    let live = true;
    const run = () =>
      import('../form-data.js')
        .then((m) => m.loadForm(d))
        .then((f) => live && ((ready = f?.ready ?? null), (loaded = true)))
        .catch(() => live && ((ready = null), (loaded = true)));
    const id = typeof requestIdleCallback === 'function' ? requestIdleCallback(run, { timeout: 4000 }) : setTimeout(run, 1500);
    return () => {
      live = false;
      if (typeof cancelIdleCallback === 'function' && typeof requestIdleCallback === 'function') cancelIdleCallback(id);
      else clearTimeout(id);
    };
  });
  // the shared read of the level for «Gestern» (same day, same value)
  $effect(() => {
    if (loaded) levelOfDay(today, () => Promise.resolve({ ready }));
  });

  // the plan of the week: only a look, after the page is calm
  const pq = $derived(loaded ? liveQuery(async () => (await db.settings.get(PLAN_KEY))?.value ?? null) : null);
  const sessions = $derived(pq ? planOf($pq) : []);

  let mut = $state(readMut());
  let passt = $state(readPasst());
  const phase0 = $derived(phaseOf(hour));

  // «Welcher Berg ruft?»: on a dry day with good form the real summit (the sums of the Gipfelbuch thread load only then, and only once the page is calm)
  let ruf = $state(null);
  $effect(() => {
    const d = today;
    if (!show || dry !== true || phase0 !== 'today' || (base !== 'hard' && base !== 'normal')) return void (ruf = null);
    let live = true;
    const lv = base;
    const run = async () => {
      try {
        const [{ bergRuft, ruftSatz }, { loadCatalog }, gb, { homeOf }] = await Promise.all([
          import('../gipfelbuch-ruft.js'),
          import('../gipfelkatalog.js'),
          import('../gipfelbuch.js'),
          import('../dayride.js'),
        ]);
        const [row, home, catalog] = await Promise.all([db.settings.get(gb.GB_KEY), db.settings.get('homePlace'), loadCatalog()]);
        const r = bergRuft({ level: lv, wx: { rainMm: 0 }, home: homeOf(home?.value), book: gb.bookOf(row?.value), catalog, today: d });
        if (live) ruf = r ? { kind: r.kind, href: r.href, text: ruftSatz(r), name: r.it.name, m: num(r.it.m ?? 0), km: Math.round(r.km) } : null;
      } catch {
        if (live) ruf = null;
      }
    };
    const id = typeof requestIdleCallback === 'function' ? requestIdleCallback(run, { timeout: 5000 }) : setTimeout(run, 2000);
    return () => {
      live = false;
      if (typeof cancelIdleCallback === 'function' && typeof requestIdleCallback === 'function') cancelIdleCallback(id);
      else clearTimeout(id);
    };
  });
  const azm = $derived(base ? loadHint({ health: $hq ?? [], today }) : null);
  const tourTomorrow = $derived(phase0 === 'tomorrow' ? tourOfDay(trips, addDays(today, 1)) : null);
  // «Ruhe» (Noah 19.12.2026 «1a 2a 3a 4b 5b», ruhe/): a clear reason for calm today (or the evening before a tour) names ONE exercise.
  // The meditation data loads only on such a day; the record `ruhe` notes the day, its reason and the exercise named (the app learns from it).
  // the rule and the choice load with import() (ruhe/heute.js), so the start does not grow; the key is RUHE_KEY of ruhe/anlass.js
  const RUHE_KEY = 'ruhe';
  let R = $state(null);
  let rFail = $state(false);
  const rq = $derived(
    show && loaded
      ? liveQuery(async () => {
          const [acts, rec, answers] = await Promise.all([db.flowActs.toArray(), db.settings.get(RUHE_KEY), db.abAnswers ? db.abAnswers.where('day').equals(today).toArray().catch(() => []) : []]);
          const act = acts.find((a) => isMedAct(a) && !a.paused) ?? null;
          return { actId: act?.id ?? null, rec: rec?.value ?? null, answers };
        })
      : null,
  );
  const r0 = $derived($rq ?? null);
  $effect(() => {
    if (r0?.actId && !R && !rFail) import('../ruhe/heute.js').then((m) => (R = m)).catch(() => (rFail = true));
  });
  // «Hat es geholfen?» (Noah «4b»): the morning after a calm day, once; the line loads with import() (ruhe/RuheFrage.svelte)
  const frage = $derived(R && r0?.actId && phase0 === 'today' ? R.helpAsk(r0.rec, today) : null);
  let RF = $state(null);
  let hasQ = $state(false);
  $effect(() => {
    if (frage && !RF) import('../ruhe/RuheFrage.svelte').then((m) => (RF = m.default)).catch(() => {});
  });
  const ruheArgs = $derived(r0?.actId ? { today, phase: phase0, parts: ready?.parts ?? [], low: lowToday(r0.answers, today), azm, tour: tourTomorrow, rec: r0.rec } : null);
  const maybe = $derived(R && ruheArgs ? R.ruheAnlass(ruheArgs) : null);
  const mq = $derived(maybe ? medQuery(r0.actId, today) : null);
  const md = $derived(mq ? $mq : null);
  const pq2 = $derived(maybe ? liveQuery(() => R.readRows(db)) : null);
  const medToday = $derived(!!md?.log?.some((e) => e.day === today));
  let seedFail = $state(false);
  // the exercise is chosen only once the three short ones are there, so the first choice is not an old template that then sticks
  const seeded = $derived(!!md?.medSeeded3 || seedFail);
  const anlass = $derived(R && md && ruheArgs ? R.ruheAnlass({ ...ruheArgs, medToday }) : null);
  $effect(() => {
    // the three short templates come on the first calm day (Noah «3a»), once
    if (anlass && md && !md.medSeeded3) ensureMedSeed3(db, r0.actId).catch(() => (seedFail = true));
  });
  // «Andere Übung» names the next one; the choice is saved for the day, so a reload keeps it (and never moves on by itself)
  let chosen = $state(null);
  const stats = $derived(anlass && md ? R.learned({ rec: r0.rec, sessions: md.sessions, pulse: pq2 ? ($pq2 ?? []) : [] }) : new Map());
  // the own templates, then the guided exercises of Hören (Schritt 3, ruhe/gefuehrt.js): «Jetzt starten» opens those on Hören
  const ruheTpls = $derived(R && md ? [...medTemplates(md), ...R.guidedTpls(t)] : []);
  const uebung = $derived(anlass && md && seeded ? R.pickUebung({ kind: anlass.kind, tpls: ruheTpls, stats, from: chosen ?? R.dayIn(r0.rec, today)?.ex ?? null }) : null);
  const ruhe = $derived(anlass && uebung ? { ...anlass, uebung, stats } : null);

  const lage = $derived(show && loaded ? tageslage({ day: today, hour, level: base, mut, passt, azm, hfv: !!$hfvq, dry, dryNext, ruf, plan: sessions, planNext: sessions, tourNext: tourTomorrow, ruhe }) : null);
  // a possible calm day waits for the meditation data, so the card does not first say «Heute erholen» and then change
  const ruhePending = $derived((!!ruheArgs && !R && !rFail) || (!!maybe && (!md || (!!anlass && !seeded))));
  const line = $derived(lage && !ruhePending && !isAway(nj.rec, 'fuerHeute', today) && !(lage.card?.kind === 'next-tour' && alreadyShown(tourTomorrow, tourShown)) ? lage.card : null);
  const tomorrow = $derived(lage?.phase === 'tomorrow');
  // «Ruhetag» (Noah «2a» 02.01.2027, Heute-Test): the same answer the card gives (the level of the day, as the tip of «Gestern» reads it) tells the lines that push to training to keep quiet
  const calm = $derived(tipOfLevel(lage?.level) === 'easy');
  $effect(() => {
    oncalm?.(calm);
    return () => oncalm?.(false);
  });
  const isRuhe = $derived(line?.kind === 'ruhe');
  // note the day once it is shown (it counts for «at most twice a week» and the app learns from it), and the exercise named last
  $effect(() => {
    if (!isRuhe || !ruhe || !r0 || !R) return;
    const d = R.dayIn(r0.rec, today);
    if (!d || d.ex !== ruhe.uebung.tpl.id || d.kind !== ruhe.kind) putSetting(db, RUHE_KEY, R.markDay(r0.rec, today, ruhe.kind, ruhe.uebung.tpl.id)).catch(() => {});
  });
  /** The sentences of the calm card: the reason (one or two), then the exercise. */
  const REASON = { night: 'A short night.', hrv: 'Your HRV is low today.', pulse: 'Your resting pulse is higher than usual.', akku: 'Your battery is low today.', week: 'A busy week is behind you.' };
  const ruheBody = $derived.by(() => {
    if (!isRuhe || !ruhe) return '';
    const name = tplName(ruhe.uebung.tpl);
    const why = ruhe.kind === 'tour' ? [t('Tomorrow: {name}. A calm evening before it.', { name: tourTomorrow?.title || t('Tour|ruhe') })] : (ruhe.reasons.length ? ruhe.reasons : [ruhe.kind]).map((k) => t(REASON[k]));
    const ex = ruhe.uebung.learned ? t('After such days «{name}» has done you the most good so far.', { name }) : t('Today «{name}» fits.', { name });
    return [...why, ex].join(' ');
  });
  function startRuhe() {
    if (!ruhe || !md) return;
    beginMed(r0.actId, md, tplStart(ruhe.uebung.tpl));
  }
  const running = $derived(!!clockState.tm);

  let hasCl = $state(false); // the line «Outdoors / Meditation» has something to show
  let why = $state(false);
  let Why = $state(null);
  async function openWhy() {
    Why ??= (await import('./FuerHeuteWarum.svelte')).default;
    why = true;
  }
  let no = $state(false);
  let No = $state(null);
  async function openNo() {
    No ??= (await import('./FuerHeutePasst.svelte')).default;
    no = true;
  }
  const putDown = () => njAway('fuerHeute', 'today', today);
  function onmut(m) {
    mut = m;
    writeMut(m);
  }
  function onpasst(reason) {
    passt = addPasst(today, reason);
    putDown();
  }
  // «Hat gepasst» (Lern-Paket Stufe 2): from noon one tap says the card was right; «Für heute» learns from yes as well as from «Wrong for me»
  const fitToday = $derived(passt.some((p) => p.day === today && p.reason === 'ok'));
  const askFit = $derived(!!line && lage?.phase === 'today' && hour >= 12 && !passt.some((p) => p.day === today && p.reason !== 'ok'));
  function onfit() {
    passt = addOk(today);
  }
  function onforget() {
    clearPasst();
    passt = [];
  }

  /** «Move»: only on a tap, to the next day, with Undo; the plan is never changed by the card itself. */
  async function move() {
    const s = lage?.plan;
    if (!s) return;
    const cur = (await db.settings.get(PLAN_KEY))?.value;
    const all = planOf(cur);
    const next = all.map((x) => (x.id === s.id ? { ...x, day: shiftDay(x.day, 1) } : x));
    const save = async (list) => db.settings.put({ key: PLAN_KEY, value: planValue((await db.settings.get(PLAN_KEY))?.value, prunePlan(list, today)) });
    await save(next);
    toast(t('Moved to tomorrow.'), () => save(all));
  }
  const planText = $derived(lage?.plan && !tomorrow ? t('In your week: {name}, {min} min.', { name: lage.plan.name || t('Training|fh'), min: num(lage.plan.mins) }) : '');
</script>

<section class="fh" class:solo={!line} class:empty={!line && !hasCl && !(frage && hasQ)} aria-labelledby={line ? 'fh-h' : undefined} data-say-day={line ? '' : undefined} data-kind={line?.kind} data-fuer-heute data-phase={lage?.phase}>
  {#if line}
    <h2 id="fh-h" class="k"><Sparkles size={14} aria-hidden="true" />{tomorrow ? t('For tomorrow') : t('For today')}</h2>
    {#if isRuhe}
      <p class="ti" data-fh-title>{t(line.title, { n: num(ruhe.uebung.tpl.minutes) })}</p>
      <p class="bd" data-ruhe-text>{ruheBody}</p>
    {:else}
      <p class="ti" data-fh-title>{line.raw && !line.title ? line.text : t(line.title ?? line.text, line.vars)}</p>
      {#if line.body}<p class="bd">{t(line.body, line.vars)}</p>{/if}
    {/if}
    {#if planText}
      <p class="plan" data-fh-plan>
        {planText}
        {#if lage.clash}<span class="soft">{t('That is harder than your values suggest.')}</span>{/if}
        <button type="button" class="btn btn-link mv" onclick={move} data-fh-move><MoveRight size={14} aria-hidden="true" />{t('Move to tomorrow')}</button>
      </p>
    {/if}
    <p class="acts">
      {#if isRuhe}
        {#if ruhe.uebung.tpl.href}
          <a class="btn sm hi" href={ruhe.uebung.tpl.href} data-fh-go data-ruhe-start={ruhe.uebung.tpl.id}>{t('Start now · {n} min', { n: num(ruhe.uebung.tpl.minutes) })}</a>
        {:else}
          <button type="button" class="btn sm hi" onclick={startRuhe} data-fh-go data-ruhe-start={ruhe.uebung.tpl.id}>{running ? t('Open the running session') : t('Start now · {n} min', { n: num(ruhe.uebung.tpl.minutes) })}</button>
        {/if}
        <button type="button" class="btn btn-link" onclick={() => (chosen = R.pickUebung({ kind: ruhe.kind, tpls: ruheTpls, stats, from: ruhe.uebung.tpl.id, skip: 1 })?.tpl.id ?? null)} data-ruhe-other>{t('Other exercise')}</button>
      {:else}
        <a class="btn sm hi" href={line.mainHref ?? line.href} data-fh-go>{t(line.mainLabel ?? 'Open')}</a>
      {/if}
      <button type="button" class="btn btn-link" onclick={openWhy} data-fh-why>{t('Why?')}</button>
      {#if askFit && !fitToday}<button type="button" class="btn btn-link" onclick={onfit} data-fh-fit>{t('It fit')}</button>{/if}
      {#if fitToday}<span class="soft" data-fh-fit-done>{t('Noted, thanks.')}</span>{/if}
      <NichtJetzt id="fuerHeute" {today} />
    </p>
  {/if}
  {#if show && frage && RF}<RF actId={r0.actId} row={frage} rec={r0.rec} onhas={(v) => (hasQ = v)} />{/if}
  {#if show}<ChallengeLine {today} level={base} hideMed={isRuhe} onhas={(v) => (hasCl = v)} />{/if}
</section>

{#if why && Why && line}
  <Why parts={ready?.parts ?? []} {azm} title={isRuhe ? t(line.title, { n: num(ruhe.uebung.tpl.minutes) }) : (line.title ?? line.text)} ruhe={isRuhe ? ruhe : null} {mut} shift={lage?.shift} {onmut} {onforget} onno={openNo} onclose={() => (why = false)} />
{/if}
{#if no && No}
  <No {onpasst} onclose={() => (no = false)} />
{/if}

<style>
  /* «For today» (Noah 29.11.2026): the one recommendation of the day, right under the chips */
  .fh {
    position: relative;
    margin: 12px 0 0;
    padding: 12px 16px;
    border: 1px solid var(--line);
    border-radius: 16px;
    background: var(--paper-2, var(--paper));
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .fh.empty {
    display: none;
  }
  /* without the recommendation (put away, or gone in the evening) only the line «Outdoors / Meditation» stays, without its rule */
  .fh.solo :global(.cl) {
    border-top: 0;
    padding-top: 0;
  }
  .fh p,
  .fh h2 {
    margin: 0;
    overflow-wrap: break-word;
  }
  .k {
    display: flex;
    align-items: center;
    gap: 6px;
    font: 700 var(--fs-small) / 1.3 var(--font-body);
    color: var(--hi);
  }
  .k,
  .ti {
    padding-right: 34px;
  }
  .ti {
    margin-top: 2px;
    font: 700 var(--fs-sub) / 1.25 var(--font-body);
    color: var(--ink);
  }
  .bd {
    color: var(--ink);
  }
  .plan {
    margin-top: 4px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .soft {
    display: block;
  }
  .mv {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
    margin-top: 6px;
    margin-bottom: 4px;
  }
</style>
