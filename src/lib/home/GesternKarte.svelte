<script>
  /**
   * «Gestern» as a card on Heute (Noah 29.11.2026 «neu: tagesrückblick (gestern)»): above the weekly card, the same look, the most important things about
   * yesterday: three numbers (sleep, time in zone 2, active zone minutes; sleep and zone minutes with your usual range of 12 months, zone 2 with the middle of 4 weeks), one sentence of insight, what was ticked in three
   * groups (sport, rest), the Draussen challenge, plan against done, the high point of the day with a small route, and the bridge to today (HFV, resting pulse,
   * the night after, the feeling from «Wi gaht's», what stayed open with «Move to today», one tip that leads to «Für heute»).
   * «Not today» puts it away until tomorrow. Tempo: nothing is read at the start; the data comes a moment after the first paint, only the last 100 days.
   * The rules are in home/gestern.js, the texts in i18n/de/gestern.js.
   */
  import { liveQuery } from 'dexie';
  import { onMount } from 'svelte';
  import { ChevronRight, Lightbulb, MoveRight } from '@lucide/svelte';
  import { db } from '../db.js';
  import { readLite } from '../actlite.js';
  import { einheiten } from '../flow/einheiten.js';
  import { WORD } from '../auswerten/heute.js'; // «üblich lo–hi», the one word of the usual range
  import { USUAL_KEY, usualMap } from '../flow/usualmin.js';
  import { TICKS_KEY, prefsOf } from '../stravaticks.js';
  import { normAct } from '../flow.js';
  import { actName } from '../flow/ui.svelte.js';
  import { MOOD_Q, dayValues } from '../weekreview.js';
  import { OUTDOOR_KEY } from '../outdoor.js';
  import { PLAN_KEY, planOf, shiftDay, zonesOf, ownOf, ZONES_KEY, OWN_ZONES_KEY, LEGACY_ZONES_KEY } from '../training.js';
  import { dauer, dauerSek } from '../dauer.js';
  import { MERKEN_KEY, updateTodo } from '../merkendb.js';
  import { GB_KEY } from '../gipfelbuch.js';
    import { decodePolyline } from '../spur/polyline.js';
  import { dayOfStamp as dayOf } from './windows.js';
    import { gestern } from './gestern.js';
  import { rowsOfDay } from '../flow/medpuls.js';
  import { tiefOf } from '../flow/pulstief.js'; // «Puls an mehr Stellen» (Noah 21.12.2026 «2a»): the pulse of yesterday's meditation, one line
  import { shownLevel } from '../tag/lage-lokal.js';
  import NichtJetzt from '../nichtjetzt/NichtJetzt.svelte';
  import { nj } from '../nichtjetzt/nichtjetzt.svelte.js';
  import { isAway } from '../nichtjetzt/nichtjetzt.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';

  let { now } = $props();
  const today = $derived(dayOf(now));
  const KEY = 'homeYesterdayCard';

  let ready = $state(false);
  onMount(() => {
    const id = setTimeout(() => (ready = true), 900); // Tempo: after the first paint
    return () => clearTimeout(id);
  });

  const recQ = liveQuery(async () => (await db.settings.get(KEY))?.value ?? {});
  const rec = $derived($recQ);
  const away = $derived(!rec || isAway(nj.rec, 'gestern', today));

  const dataQ = $derived(
    ready && !away
      ? liveQuery(async () => {
          const from = shiftDay(today, -100);
          const keys = [USUAL_KEY, TICKS_KEY, OUTDOOR_KEY, PLAN_KEY, MERKEN_KEY, GB_KEY, ZONES_KEY, OWN_ZONES_KEY, LEGACY_ZONES_KEY];
          const [activities, flowActs, log, answers, checks, health, sets, medPulse] = await Promise.all([
            readLite(db, (T) => T.where('day').aboveOrEqual(from).toArray()),
            db.flowActs.toArray(),
            db.flowLog.where('day').aboveOrEqual(from).toArray(),
            db.abAnswers.where('qid').equals(MOOD_Q).toArray(),
            db.flowChecks.where('day').aboveOrEqual(from).toArray(),
            db.healthDays.where('date').aboveOrEqual(shiftDay(today, -365)).toArray(), // 12 months: the usual of the body values (Fund B3)
            db.settings.where('key').anyOf(keys).toArray(),
            rowsOfDay(db, shiftDay(today, -1)),
          ]);
          const set = Object.fromEntries(sets.map((s) => [s.key, s.value]));
          return { activities, flowActs: flowActs.map(normAct), log, answers, checks, health, set, medPulse };
        })
      : null,
  );
  const data = $derived(dataQ ? $dataQ : null);
  // the level of the day as «Für heute» shows it, so the tip never contradicts that card
  let level = $state(null);
  $effect(() => {
    if (!ready || away) return;
    let on = true;
    shownLevel(today).then((l) => on && (level = l));
    return () => (on = false);
  });

  const model = $derived.by(() => {
    if (!data) return null;
    const { activities, flowActs, log, answers, checks, health, set } = data;
    const units = einheiten({ log, activities, acts: flowActs, usual: usualMap(set[USUAL_KEY]), map: prefsOf(set[TICKS_KEY]).map });
    const names = new Map(flowActs.map((a) => [a.id, actName(a)]));
    const yday = shiftDay(today, -1);
    return gestern({
      today,
      units,
      activities,
      health,
      bounds: zonesOf(set[ZONES_KEY], ownOf(set[OWN_ZONES_KEY], set[LEGACY_ZONES_KEY])).bounds,
      mood: dayValues({ answers, checks }, MOOD_Q),
      todos: Array.isArray(set[MERKEN_KEY]) ? set[MERKEN_KEY] : [],
      outdoor: set[OUTDOOR_KEY],
      plan: planOf(set[PLAN_KEY]).filter((s) => s.day === yday),
      book: set[GB_KEY] ?? null,
      nameOf: (u) => names.get(u.actId) ?? u.name ?? t('Activity'),
      level,
    });
  });

  // «Meditation gestern: Puls 72 → 41» (the first session of the day with a pulse; a tap opens it)
  const medP = $derived(data?.medPulse?.[0] ?? null);
  const medPText = $derived(medP ? (medP.pre != null ? t('Meditation: pulse {a} → {b}', { a: medP.pre, b: tiefOf(medP) }) : t('Meditation: lowest pulse {n}', { n: tiefOf(medP) })) : '');
  const NAME = { sleep: 'Sleep last night|gk', zone2: 'Time in zone 2', azm: 'Active zone minutes|metric' };
  const min = (n) => t('{n} min|gk', { n: num(n) });
  const std = (n) => t('{h} h|gk', { h: dauerSek(n * 60) });
  const dur = (n) => (n >= 90 ? std(n) : min(n));
  const dayName = $derived(
    model ? new Date(`${model.day}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) : '',
  );
  // the sleep of last night (Noah 08.12.2026 «A», instead of the active minutes) is written like every duration: «4 h 59» (dauer.js)
  const numberText = (n) => (n.value == null ? '–' : n.key === 'sleep' ? dauer(n.value) : min(n.value));
  // «üblich lo–hi»: the usual range of the 12 months, as on Auswerten › Stand (Noah «4a» 16.12.2026); zone 2 names its 4 weeks instead
  const usualText = (n) => {
    const f = (x) => (n.key === 'sleep' ? dauer(x) : min(x));
    const keep = (x) => String(x).replace(/ /g, '\u00a0'); // «6 h 55» stays one piece
    // minutes once at the end («29–47 min»), a sleep range as two durations («6 h 55–7 h 24»)
    if (n.span) return t(WORD.short, { lo: keep(n.key === 'sleep' ? dauer(n.span.lo) : num(n.span.lo)), hi: keep(f(n.span.hi)) });
    return n.mid4 ? t('middle of 4 weeks: {v}', { v: f(n.mid4) }) : '';
  };
  // only the numbers that have a value (Noah 05.12.2026 «3a», impeccable-Test of Heute): a tile with a dash is left out; with no value at all one line says so
  const shown = $derived(model ? model.numbers.filter((n) => n.value != null) : []);
  const titleText = $derived(shown.length === 3 ? t('Your yesterday in three numbers') : shown.length === 2 ? t('Your yesterday in two numbers') : shown.length === 1 ? t('Your yesterday in one number') : t('Your yesterday'));

  const groupRows = $derived(
    model
      ? [
          { key: 'sport', label: t('Sport|gk'), g: model.groups.sport },
          { key: 'rest', label: t('Rest|gk'), g: model.groups.rest },
          { key: 'everyday', label: t('Everyday|gk'), g: model.groups.everyday },
        ].filter((r) => r.g.n > 0)
      : [],
  );
  const groupText = (g) => g.names.map((x) => (x.min > 0 ? `${x.name} ${x.ca ? t('ca.|gk') + ' ' : ''}${dur(x.min)}` : x.n > 1 ? `${x.name} ×${x.n}` : x.name)).join(' · ');

  const line = $derived.by(() => {
    const l = model?.peak?.line;
    if (!l) return null;
    const pts = decodePolyline(l);
    if (pts.length < 2) return null;
    const lats = pts.map((p) => p[0]);
    const lons = pts.map((p) => p[1]);
    const [la0, la1] = [Math.min(...lats), Math.max(...lats)];
    const [lo0, lo1] = [Math.min(...lons), Math.max(...lons)];
    const k = Math.cos(((la0 + la1) / 2) * (Math.PI / 180));
    const w = Math.max(1e-6, (lo1 - lo0) * k);
    const h = Math.max(1e-6, la1 - la0);
    const s = Math.min(112 / w, 52 / h);
    const ox = (120 - w * s) / 2;
    const oy = (60 - h * s) / 2;
    const step = Math.max(1, Math.floor(pts.length / 90));
    return pts
      .filter((_, i) => i % step === 0)
      .map((p) => `${(ox + (p[1] - lo0) * k * s).toFixed(1)},${(oy + (la1 - p[0]) * s).toFixed(1)}`)
      .join(' ');
  });

  const insightText = $derived.by(() => {
    const i = model?.insight;
    if (!i) return '';
    if (i.kind === 'sleep') {
      const d = Math.abs(i.diff);
      const more = i.high ? t('more movement than on other days') : t('less movement than on other days');
      return i.diff > 0
        ? t('After days with {what} you sleep {d} min longer on average.', { what: more, d: num(d) })
        : t('After days with {what} you sleep {d} min shorter on average.', { what: more, d: num(d) });
    }
    // against the middle of the 4 weeks before, and it says so (never «üblich», which is the 12-month range; Noah «4a» 16.12.2026)
    return i.level === 'strong'
      ? t('Yesterday was a stronger day than in the 4 weeks before: {a}, mostly {b} otherwise.', { a: dur(i.value), b: dur(i.usual) })
      : i.level === 'light'
        ? t('Yesterday was a lighter day than in the 4 weeks before: {a}, mostly {b} otherwise.', { a: dur(i.value), b: dur(i.usual) })
        : t('Yesterday was a day like in the 4 weeks before: {a}, mostly {b} otherwise.', { a: dur(i.value), b: dur(i.usual) });
  });

  const outdoorText = $derived.by(() => {
    const o = model?.outdoor;
    if (!o) return '';
    if (o.done) return t('Outdoors yesterday: {m} min, day {n} of {total}. {s}', { m: num(o.min), n: o.dayNo, total: o.total, s: o.streak > 1 ? tn(o.streak, 'The series holds: {n} day in a row.', 'The series holds: {n} days in a row.') : '' }).trim();
    return o.min > 0
      ? t('Outdoors yesterday: {m} of {goal} min, day {n} of {total}.', { m: num(o.min), goal: num(o.goal), n: o.dayNo, total: o.total })
      : t('Outdoors yesterday: 0 min, day {n} of {total}. Catch up today?', { n: o.dayNo, total: o.total });
  });

  const planText = $derived.by(() => {
    const p = model?.plan;
    if (!p) return '';
    const kind = p.kind === 'hard' ? t('hard|plan') : p.kind === 'medium' ? t('medium|plan') : t('easy|plan');
    const base = t('Planned {a} h {kind}, done {b} h.', { a: dauerSek(p.plannedMin * 60), kind, b: dauerSek(p.doneMin * 60) });
    return p.hardMin > 0 ? `${base} ${t('Of it {m} min hard.', { m: num(p.hardMin) })}` : base;
  });

  const tipText = $derived(
    model?.tip === 'easy'
      ? t('Your body asks for calm today: an easy day is a good idea.')
      : model?.tip === 'move'
        ? t('Yesterday was quiet. A walk outside today would feel good.')
        : model?.tip === 'outside'
          ? t('You moved yesterday, but not outdoors. Some time outside today would round it off.')
          : t('Nothing stands out. Go as planned.'),
  );

  /** «Tip for today» leads to the card «Für heute» on Heute (it sits right under the chips, so the top of the page). */
  function goToday(e) {
    e.preventDefault();
    document.querySelector('[data-fuer-heute]')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  let moved = $state(null); // { ids, undo } after «Move to today»
  async function shiftOpen() {
    const items = model?.open?.items ?? [];
    if (!items.length) return;
    const undos = [];
    for (const it of items) undos.push(await updateTodo(db, it.id, { due: today }));
    moved = { n: items.length, undo: async () => { for (const u of undos.reverse()) await u(); moved = null; } };
    setTimeout(() => (moved = null), 8000);
  }

  const show = $derived(!!model && model.any);
</script>

{#if show}
  <section class="gk" aria-labelledby="gk-h" data-section="yesterday-card">
    <p class="when" data-gk-when>{t('Yesterday|gk')} · {dayName}</p>
    <h2 id="gk-h">{titleText}</h2>
    {#if shown.length}
      <ul class="nums" data-gk-nums>
        {#each shown as n (n.key)}
          <li data-gk-num={n.key}><b>{numberText(n)}</b><small>{t(NAME[n.key])}</small>{#if usualText(n)}<i>{usualText(n)}</i>{/if}</li>
        {/each}
      </ul>
    {:else if !groupRows.length}
      <p class="ln" data-gk-nothing>{t('Yesterday: nothing measured')}</p>
    {/if}
    {#if insightText}<p class="ln hi" data-gk-insight>{insightText} <span class="soft">{t('An observation, not a cause.')}</span></p>{/if}

    {#if groupRows.length}
      <ul class="grp" data-gk-groups>
        {#each groupRows as r (r.key)}
          <li data-gk-group={r.key}><b>{r.label}</b><span>{groupText(r.g)}</span></li>
        {/each}
      </ul>
    {/if}
    {#if outdoorText}
      <p class="ln" data-gk-outdoor>{outdoorText}</p>
      {#if model.outdoor?.unmeasured?.length}<p class="ln soft" data-gk-outdoor-hint>{t('Ticked without a duration, so it does not count here: {names}.', { names: model.outdoor.unmeasured.join(', ') })} <a href="#/flow/sports">{t('Add the duration')}</a></p>{/if}
    {/if}
    {#if planText}<p class="ln" data-gk-plan>{planText}</p>{/if}
    {#if medP}<p class="ln" data-gk-puls>{medPText} <a href="#/flow/act/meditation/s/{encodeURIComponent(medP.id)}">{t('Open')}</a></p>{/if}
    {#if model.peak}
      <div class="peak" data-gk-peak>
        {#if line}<svg class="route" viewBox="0 0 120 60" role="img" aria-label={t('Route of yesterday')}><polyline points={line} fill="none" stroke="var(--ok)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>{/if}
        <p class="ln">
          <b>{t('High point:')}</b>
          {#if model.peak.kind === 'place'}{model.peak.ele ? t('New place «{name}» ({m} m)', { name: model.peak.name, m: num(model.peak.ele) }) : t('New place «{name}»', { name: model.peak.name })}{:else}{t('{km} km ride', { km: num(model.peak.km) })}{#if model.peak.hm}{' · '}{t('{m} m up|gk', { m: num(model.peak.hm) })}{/if}{#if model.peak.name}{' · '}{model.peak.name}{/if}{/if}
        </p>
      </div>
    {/if}

    {#if model.today || model.feel}
      <div class="bridge" data-gk-today>
        <p class="when2">{t('Yesterday → today')}</p>
        {#if model.today?.hrv}<p class="ln" data-gk-hrv>{t('HRV today {v} ms', { v: num(model.today.hrv.value) })}{#if model.today.hrv.span}{' · '}{t(WORD.short, { lo: num(model.today.hrv.span.lo), hi: num(model.today.hrv.span.hi) })}{/if}{#if model.today?.rhr}{' · '}{t('resting pulse {v}', { v: num(model.today.rhr.value) })}{/if}</p>{/if}
        <!-- «Jede Sache nur einmal» (Noah 08.12.2026): the length of the night stands in the tile above; here only what the tile does not say -->
        {#if model.today?.sleep && (model.today.sleep.deepMin || model.today.sleep.start)}
          <p class="ln" data-gk-sleep>{t('Night after:')} {#if model.today.sleep.deepMin}{t('deep sleep {m} min', { m: num(model.today.sleep.deepMin) })}{/if}{#if model.today.sleep.deepMin && model.today.sleep.start}{' · '}{/if}{#if model.today.sleep.start}{t('asleep at {t}', { t: model.today.sleep.start })}{/if}</p>
        {/if}
        {#if model.feel}
          <p class="ln" data-gk-feel>{t('Your feeling yesterday: {v} of 5.', { v: num(model.feel.value) })}{#if model.feel.fits === 'fits'}{' '}{t('It fits the body values.')}{:else if model.feel.fits === 'differs'}{' '}{t('It differs from the body values.')}{/if}</p>
        {/if}
        <p class="ln"><a href="#/auswerten/woche" data-gk-why>{t('How did yesterday work on today?')}</a></p>
      </div>
    {/if}

    {#if model.open}
      <p class="ln" data-gk-open><b>{t('Stayed open:')}</b> {model.open.n === 1 ? t('1 open task') : t('{n} open tasks', { n: model.open.n })}{' '}({model.open.items.map((x) => x.text).join(', ')}{model.open.n > model.open.items.length ? ` +${model.open.n - model.open.items.length}` : ''})
        {#if moved}<span class="soft" data-gk-moved>{t('Moved to today.')}</span> <button type="button" class="lnk" onclick={moved.undo} data-gk-undo>{t('Undo|gk')}</button>
        {:else}<button type="button" class="lnk" onclick={shiftOpen} data-gk-move><MoveRight size={14} aria-hidden="true" />{t('Move to today|gk')}</button>{/if}
      </p>
    {/if}
    <!-- «Jede Sache nur einmal» (Noah 07.12.2026): the tip «moved, but not outdoors» says what the line «Draussen gestern … Heute nachholen?» above it already says -->
    {#if !(model.tip === 'outside' && outdoorText)}<p class="ln tip" data-gk-tip><Lightbulb size={16} aria-hidden="true" /><span>{tipText} <a href="#for-today" onclick={goToday} data-gk-for-today>{t('Tip for today|gk')}</a></span></p>{/if}

    <div class="acts">
      <a class="btn hi" href="#/auswerten/woche" data-gk-go>{t('Open yesterday')}<ChevronRight size={16} aria-hidden="true" /></a>
      <NichtJetzt id="gestern" {today} />
    </div>
  </section>
{/if}

<style>
  .gk {
    display: grid;
    gap: 10px;
    margin: 0 0 14px;
    padding: 14px 16px;
    border: 1px solid var(--ok);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: 0 0 0 2px var(--ok-soft);
  }
  .when {
    margin: 0;
    font-size: var(--fs-label);
    font-weight: 700;
    color: var(--ok);
  }
  .when2 {
    margin: 0;
    font-size: var(--fs-label);
    font-weight: 700;
    color: var(--ink-2);
  }
  h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  /* as many columns as fit, at least 7.5 rem each: at 320 px two, never a word cut off at the edge (Noah 05.12.2026 «5a») */
  .nums {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.5rem), 1fr));
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .nums li {
    display: grid;
    gap: 2px;
    align-content: start;
    min-width: 0;
    padding: 8px 10px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
  }
  .nums b {
    white-space: nowrap;
    font-size: var(--fs-sub);
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
    overflow-wrap: break-word;
  }
  .nums small {
    font-size: var(--fs-small);
    color: var(--ink-3);
    overflow-wrap: break-word;
    hyphens: auto;
  }
  .nums i {
    font-size: var(--fs-small);
    font-style: normal;
    color: var(--ink-2);
    overflow-wrap: break-word;
    hyphens: auto;
  }
  .ln {
    margin: 0;
    font-size: var(--fs-body);
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .hi {
    color: var(--ink);
    font-weight: 600;
  }
  .soft {
    font-weight: 400;
    color: var(--ink-3);
  }
  .grp {
    display: grid;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .grp li {
    display: grid;
    grid-template-columns: 74px minmax(0, 1fr);
    gap: 8px;
    font-size: var(--fs-body);
    color: var(--ink-2);
  }
  .grp b {
    color: var(--ink);
  }
  .peak {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .route {
    flex: none;
    width: 120px;
    height: 60px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
  }
  .bridge {
    display: grid;
    gap: 6px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
  }
  .tip {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }
  .tip :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .lnk {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 0;
    min-height: 32px;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .btn.q {
    color: var(--ink-3);
    border-color: var(--line);
  }
</style>
