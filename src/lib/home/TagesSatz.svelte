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
  import { tageslage, phaseOf } from '../tag/tageslage.js';
  import { tourOfDay, alreadyShown } from '../tag/tour-morgen.js';
  import { readMut, writeMut, readPasst, addPasst, addOk, clearPasst, levelOfDay } from '../tag/lage-lokal.js';
  import { PLAN_KEY, planOf, planValue, prunePlan, shiftDay } from '../training.js';
  import { toast } from '../flow/ui.svelte.js';
  import ChallengeLine from './ChallengeLine.svelte';
  import { t, num } from '../i18n.svelte.js';

  // dry / dryNext: the forecast of today / tomorrow is dry (true), wet (false) or unknown (null); hour: the hour of the day
  // tourShown: the id of the tour the card «My tour» names on Today; «Tomorrow: <tour>» then does not say it a second time (Skitour-Klicktest B12, 18.12.2026)
  let { today, dry = null, dryNext = null, hour = 12, show = true, trips = [], tourShown = null } = $props();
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
  const lage = $derived(show && loaded ? tageslage({ day: today, hour, level: base, mut, passt, azm, hfv: !!$hfvq, dry, dryNext, ruf, plan: sessions, planNext: sessions, tourNext: tourTomorrow }) : null);
  const line = $derived(lage && !isAway(nj.rec, 'fuerHeute', today) && !(lage.card?.kind === 'next-tour' && alreadyShown(tourTomorrow, tourShown)) ? lage.card : null);
  const tomorrow = $derived(lage?.phase === 'tomorrow');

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

<section class="fh" class:solo={!line} class:empty={!line && !hasCl} aria-labelledby={line ? 'fh-h' : undefined} data-say-day={line ? '' : undefined} data-kind={line?.kind} data-fuer-heute data-phase={lage?.phase}>
  {#if line}
    <h2 id="fh-h" class="k"><Sparkles size={14} aria-hidden="true" />{tomorrow ? t('For tomorrow') : t('For today')}</h2>
    <p class="ti" data-fh-title>{line.raw && !line.title ? line.text : t(line.title ?? line.text, line.vars)}</p>
    {#if line.body}<p class="bd">{t(line.body, line.vars)}</p>{/if}
    {#if planText}
      <p class="plan" data-fh-plan>
        {planText}
        {#if lage.clash}<span class="soft">{t('That is harder than your values suggest.')}</span>{/if}
        <button type="button" class="btn btn-link mv" onclick={move} data-fh-move><MoveRight size={14} aria-hidden="true" />{t('Move to tomorrow')}</button>
      </p>
    {/if}
    <p class="acts">
      <a class="btn sm hi" href={line.mainHref ?? line.href} data-fh-go>{t(line.mainLabel ?? 'Open')}</a>
      <button type="button" class="btn btn-link" onclick={openWhy} data-fh-why>{t('Why?')}</button>
      {#if askFit && !fitToday}<button type="button" class="btn btn-link" onclick={onfit} data-fh-fit>{t('It fit')}</button>{/if}
      {#if fitToday}<span class="soft" data-fh-fit-done>{t('Noted, thanks.')}</span>{/if}
      <NichtJetzt id="fuerHeute" {today} />
    </p>
  {/if}
  {#if show}<ChallengeLine {today} level={base} onhas={(v) => (hasCl = v)} />{/if}
</section>

{#if why && Why && line}
  <Why parts={ready?.parts ?? []} {azm} title={line.title ?? line.text} {mut} shift={lage?.shift} {onmut} {onforget} onno={openNo} onclose={() => (why = false)} />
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
