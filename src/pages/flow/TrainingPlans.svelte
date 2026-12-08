<script>
  import { readLite } from '../../lib/actlite.js';
  /**
   * «Trainingspläne» (Noah 19.10.2026 «1a 2 kann eingestellt werden 3 a und b und gefühlte Anstrengung 4 1-4»):
   * Aktiv › Training › Trainingspläne, loaded only when opened.
   *   #/flow/plans           the four sample plans for ultracycling and the own ones, the plan in use
   *                          (with suggestions for missed sessions this week) and how hard each zone is
   *   #/flow/plans/<id>      one plan: start (backwards from the race day or from a day), hours per week,
   *                          the weeks, a typical week, «Try it»; own plans: rename, weeks, hours, delete
   *   ?race=YYYY-MM-DD       a race day to start from (e.g. from Rennen › Vorbereiten)
   * «Try it» writes the sessions into the week plan (training.plan); Strava ticks them as before.
   * Everything is a suggestion: sessions can be changed in the week plan, the plan can be taken out.
   */
  import { liveQuery } from 'dexie';
  import { CalendarRange, ChevronRight, Copy, Pencil, Trash2, Play, X, Heart, Zap, Gauge, MoveRight } from '@lucide/svelte';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import Sec from '../../lib/flow/kit/Sec.svelte';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import TrainingTabs from '../../lib/training/TrainingTabs.svelte'; // Planen und Rückschau, Schritt 2: the tabs of Training › Woche
  import Seg from '../../lib/ui/Seg.svelte';
  import { db } from '../../lib/db.js';
  import { zones } from '../../lib/strava/zones.svelte.js';
  import { PLAN_KEY, GOAL_KEY, planValue, planOf, goalOf, prunePlan, cleanSession, ftpEstimate, mondayOf, shiftDay, ZONE_NAMES } from '../../lib/training.js';
  import { dauerSek } from '../../lib/dauer.js';
  import { sessionStates } from '../../lib/training/inhalt/inhalt-woche.js';
  import { TPL_KEY, MORE_KEY, cleanMore, OWN_KEY, HIDE_KEY, allPlans, planById, ownOf, cleanOwn, midHours, firstMonday, buildPlan, longestOf, applyPlan, removePlan, weeksGone, zoneWays, moveSuggestions, raceChoices, raceMoved, RACES_KEY, WEEKS_MIN, WEEKS_MAX } from '../../lib/training/plans.js';
  import { PRIO_KEY, cleanPrio, sideCandidates, sideOf } from '../../lib/training/nebenrennen.js'; // «Mehrere Rennen»: B and C races inside the plan
  import { currentLevel } from '../../lib/training/aufbau.js'; // «Deine Form»: the plan starts where you are and squeezes in when time is short
  import { planShape } from '../../lib/training/aufbauplan.js';
  import { loadWeekData, formHours } from '../../lib/training/wochenzahlen.js';
  import { askDelete, deleteWithUndo, once } from '../../lib/ui/ask.js';
  import { offerDone } from '../../lib/ui/rename.svelte.js';
  import { t, tn, num, locale } from '../../lib/i18n.svelte.js';
  import { localDay } from '../../lib/localday.js';
  import { watchQ } from '../../lib/flow/uhrquelle.js';
  import { withWatch } from '../../lib/flow/uhreinheiten.js';

  let { id = '', params = new URLSearchParams() } = $props();

  const today = localDay();
  const setting = (key) => liveQuery(async () => (await db.settings.get(key))?.value ?? null);
  const tplQ = setting(TPL_KEY);
  const moreQ = setting(MORE_KEY);
  const ownQ = setting(OWN_KEY);
  const hideQ = setting(HIDE_KEY);
  const planQ = setting(PLAN_KEY);
  const goalQ = setting(GOAL_KEY);
  const racesQ = setting(RACES_KEY); // Paket U «Rennen», read only
  const prioQ = setting(PRIO_KEY); // which of the other races is a B or a C race (Noah 07.12.2026)
  const tripsQ = liveQuery(() => db.trips.toArray());
  const weekQ = liveQuery(() => loadWeekData(db, today)); // the shared week calculation: what you really did in the last weeks
  const actsQ = liveQuery(() => readLite(db, (T) => T.toArray()));

  const own = $derived(ownOf($ownQ));
  const hidden = $derived(Array.isArray($hideQ) ? $hideQ : []);
  const plans = $derived(allPlans(own, hidden));
  const sessions = $derived(planOf($planQ));
  const acts = $derived($actsQ ?? []);
  // the workouts of the watch count like activities in the missed-sessions check (uhreinheiten.js, Noah «aaa» 29.11.2026)
  const watchStore = watchQ(shiftDay(mondayOf(localDay()), -14));
  const planActs = $derived(withWatch(acts, $watchStore?.rows, $watchStore?.value, $watchStore?.declined));
  const ftp = $derived(ftpEstimate(acts, today));
  const active = $derived($tplQ && typeof $tplQ === 'object' ? $tplQ : null);
  const activePlan = $derived(active ? planById(active.id, own) : null);
  // other plans in use next to the main one (Noah «1-3 a» 07.11.2026: plans can run together)
  const more = $derived(cleanMore($moreQ, active?.id));
  const morePlans = $derived(more.map((m) => ({ m, p: planById(m.id, own) })).filter((x) => x.p));
  const plan = $derived(id ? planById(id, own) : null);
  const goal = $derived(goalOf($goalQ));
  // coupled to a race (Noah «1a»): the trips ahead that are races
  const trips = $derived($tripsQ ?? []);
  const races = $derived(raceChoices(trips, $racesQ, today));
  const raceTitle = (r) => r?.title || t('Race without a name');
  const activeRace = $derived(active?.tripId ? (trips.find((x) => x.id === active.tripId) ?? null) : null);
  const movedTo = $derived(raceMoved(active, trips));

  const nameOf = (p) => (p.own ? p.name : t(p.name)); // own names are the user's text, never through t()
  const fmt = (d, o = { day: 'numeric', month: 'short' }) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', ...o });
  const hours = (mins) => dauerSek(mins * 60);
  const nextMonday = shiftDay(mondayOf(today), 7);
  const KIND_WORD = { build: 'Build|week', easy: 'Easier week', taper: 'Easier before the race', race: 'Race week' };

  const savePlan = async (next) => db.settings.put({ key: PLAN_KEY, value: planValue((await db.settings.get(PLAN_KEY))?.value, prunePlan(next, today)) }); // the free days of TrainingPeaks stay

  /* ---------- the plan in use: missed sessions of this week (default a: suggest a free day) ---------- */
  const weekStates = $derived(active ? sessionStates(sessions.filter((s) => s.day >= mondayOf(today) && s.day < today && String(s.src ?? '').startsWith('tpl:')), planActs, today, zones.bounds) : []);
  const moves = $derived(moveSuggestions(weekStates, sessions.filter((s) => s.day >= mondayOf(today) && s.day < shiftDay(mondayOf(today), 7)), today));
  const moveTo = (s, day) => savePlan(sessions.map((x) => (x.id === s.id ? cleanSession({ ...x, day }) : x)));
  const leaveOut = (s) => savePlan(sessions.filter((x) => x.id !== s.id));

  // takes one plan out of the week plan (from today on); another plan in use becomes the main one when the main one goes
  async function takeOutPlan(pid) {
    const p = planById(pid, own);
    const name = p ? nameOf(p) : '';
    const before = { sessions, tpl: active, more };
    await deleteWithUndo({
      run: async () => {
        await savePlan(removePlan(sessions, today, pid));
        if (pid === active?.id) {
          const [next, ...rest] = more;
          if (next) await db.settings.put({ key: TPL_KEY, value: next });
          else await db.settings.delete(TPL_KEY);
          if (rest.length) await db.settings.put({ key: MORE_KEY, value: rest });
          else await db.settings.delete(MORE_KEY);
        } else if (more.length > 1) await db.settings.put({ key: MORE_KEY, value: more.filter((m) => m.id !== pid) });
        else await db.settings.delete(MORE_KEY);
        return before;
      },
      undo: async (b) => {
        await savePlan(b.sessions);
        await db.settings.put({ key: TPL_KEY, value: b.tpl });
        if (b.more.length) await db.settings.put({ key: MORE_KEY, value: b.more });
        else await db.settings.delete(MORE_KEY);
      },
      text: t('Plan «{name}» taken out of your week plan.', { name }),
      name,
    });
  }
  const takeOut = () => takeOutPlan(active.id);

  /* ---------- one plan: the start and the hours ---------- */
  const raceParam = $derived(params.get('race') ?? '');
  const tripParam = $derived(params.get('trip') ?? '');
  let mode = $state('race');
  let date = $state('');
  let tripId = $state('');
  let hrs = $state(0);
  let together = $state(true); // next to a plan in use: add it (both run) or replace it
  const ev = $derived(!!plan?.event); // a plan for a date (a tour, a hike, a run): «Date» instead of «Race day»
  let shownFor = '';
  $effect(() => {
    if (!plan || shownFor === plan.id) return;
    if ($tripsQ === undefined || $racesQ === undefined || $tplQ === undefined || $goalQ === undefined) return; // wait for the data
    shownFor = plan.id;
    const mine = active?.id === plan.id ? active : (more.find((m) => m.id === plan.id) ?? null);
    // the race day: from the address, a race of «Rennen» (asked for, or the soonest), or the training goal's day
    const pick = races.find((r) => r.id === tripParam) ?? (/^\d{4}-\d{2}-\d{2}$/.test(raceParam) ? null : races[0]) ?? null;
    const raceDay = /^\d{4}-\d{2}-\d{2}$/.test(raceParam) ? raceParam : pick ? pick.day : goal?.until && goal.until > today ? goal.until : '';
    mode = mine?.mode ?? (raceDay ? 'race' : 'start');
    date = mine?.date ?? (mode === 'race' ? raceDay : nextMonday);
    tripId = mine ? (mine.tripId ?? '') : mode === 'race' && pick && raceDay === pick.day ? pick.id : '';
    hrs = mine?.hours ?? midHours(plan);
    formOn = mine ? mine.form !== false : true;
  });
  const first = $derived(plan ? firstMonday(plan, mode, date) : null);
  // «Der Plan kennt deine Form» (Noah 07.12.2026): from what you train now and the weeks that are left, not a fixed rise (aufbau.js)
  const current = $derived($weekQ ? currentLevel(formHours($weekQ, today)) : 0);
  let formOn = $state(true);
  const shaped = $derived(plan && mode === 'race' && !ev && first && date > today ? planShape({ plan, hrs, today, first, race: date, current }) : { fit: null, on: false });
  const shape = $derived(shaped.on && formOn ? shaped.fit.weeks : null);
  // the other races inside the weeks of this plan: marked B or C they ease the weeks around them (nebenrennen.js)
  const marks = $derived(cleanPrio($prioQ));
  const sideFor = (f, raceDay, trip) => (f ? sideCandidates({ first: f, raceDay, tripId: trip, races, prio: marks }) : []);
  const cands = $derived(mode === 'race' && !ev ? sideFor(first, date, tripId) : []);
  const weeks = $derived(plan && first ? buildPlan(plan, { first, hours: hrs, race: mode === 'race' ? date : null, side: sideOf(cands), shape }) : []);
  const setPrio = once(async (rid, k) => {
    const cur = cleanPrio((await db.settings.get(PRIO_KEY))?.value); // read the stored row, so two quick taps cannot overwrite each other
    if (k) cur[rid] = k;
    else delete cur[rid];
    if (Object.keys(cur).length) await db.settings.put({ key: PRIO_KEY, value: cur });
    else await db.settings.delete(PRIO_KEY);
  });
  const verdictText = (f) =>
    f.verdict === 'ready' ? t('You already train as much as the plan needs at the start.')
      : f.verdict === 'steady' ? t('It works out if you add a little every week, at most 8 %.')
        : f.verdict === 'short' ? t('The weeks until the race are too few for {wish} in the strongest week: the plan reaches {peak}.', { wish: dauerSek(f.peakWish * 3600), peak: dauerSek(f.peakHours * 3600) })
          : t('Too late for a build-up: only the calmer week before and the race week are left.');
  const sideText = (n) => (n.role === 'before' ? t('Calmer before «{name}» ({p})', { name: n.title || t('Race without a name'), p: n.prio }) : n.role === 'after' ? t('Calmer after «{name}» ({p})', { name: n.title || t('Race without a name'), p: n.prio }) : t('Race «{name}» ({p})', { name: n.title || t('Race without a name'), p: n.prio }));
  const pastN = $derived(weeks.filter((w) => w.monday < mondayOf(today)).length);
  const gone = $derived(first ? Math.min(plan?.weeks ?? 0, weeksGone(first, today)) : 0);
  const sample = $derived(weeks.find((w) => w.kind === 'build' && w.sessions.some((s) => s.long && s.name === 'Second long day')) ?? weeks.find((w) => w.kind === 'build') ?? weeks[0] ?? null);
  const dateErr = $derived(!date ? '' : mode === 'race' && date <= today ? (ev ? t('The date lies in the past.') : t('The race day lies in the past.')) : '');
  const ready = $derived(!!first && !dateErr && (shape ? shape.length > 0 : gone < (plan?.weeks ?? 0)));

  const tryIt = once(async () => {
    if (!ready) return;
    // Klick-Rundgang A02: «Ausprobieren» can be taken back (the week plan, the plan in use and the others as they were)
    const [oldPlan, oldTpl, oldMore] = await Promise.all([db.settings.get(PLAN_KEY), db.settings.get(TPL_KEY), db.settings.get(MORE_KEY)]);
    const entry = { id: plan.id, mode, date, hours: hrs, first, ...(shaped.on ? { form: formOn } : {}), ...(mode === 'race' && tripId && !ev ? { tripId } : {}) };
    // read from the stored rows, not from the shown ones, so a tap right after opening cannot overwrite the other plan
    const main = oldTpl?.value && typeof oldTpl.value === 'object' ? oldTpl.value : null;
    const others = cleanMore(oldMore?.value, main?.id);
    const stored = planOf(oldPlan?.value);
    const sameMain = main?.id === plan.id;
    const inMore = others.some((m) => m.id === plan.id);
    if (sameMain || inMore || (main && together)) {
      // runs next to the others: only this plan's own sessions are written again
      await savePlan(applyPlan(stored, weeks, plan.id, today, t, true));
      if (sameMain) await db.settings.put({ key: TPL_KEY, value: entry });
      else await db.settings.put({ key: MORE_KEY, value: [...others.filter((m) => m.id !== plan.id), entry] });
    } else {
      await savePlan(applyPlan(stored, weeks, plan.id, today, t));
      await db.settings.put({ key: TPL_KEY, value: entry });
      await db.settings.delete(MORE_KEY);
    }
    const back = (key, row) => (row ? db.settings.put(row) : db.settings.delete(key));
    offerDone(t('Plan «{name}» is in your week plan. Strava ticks the sessions.', { name: nameOf(plan) }), () => Promise.all([back(PLAN_KEY, oldPlan), back(TPL_KEY, oldTpl), back(MORE_KEY, oldMore)]));
    location.hash = '#/flow/training';
  });

  // the race moved: the plan follows it (same plan and hours, new race day)
  const follow = once(async () => {
    if (!activePlan || !movedTo) return;
    const f = firstMonday(activePlan, 'race', movedTo);
    const sh = active.form === false ? { on: false } : planShape({ plan: activePlan, hrs: active.hours, today, first: f, race: movedTo, current });
    await savePlan(applyPlan(sessions, buildPlan(activePlan, { first: f, hours: active.hours, race: movedTo, side: sideOf(sideFor(f, movedTo, active.tripId ?? '')), shape: sh.on ? sh.fit.weeks : null }), activePlan.id, today, t, true));
    await db.settings.put({ key: TPL_KEY, value: { ...active, date: movedTo, first: f } });
    offerDone(t('Plan moved to the new race day.'));
  });

  /* ---------- own plans and hidden samples ---------- */
  const saveOwn = (list) => db.settings.put({ key: OWN_KEY, value: list });
  const copyIt = once(async () => {
    const base = plan.own ? plan.base : plan.id;
    const c = cleanOwn({ name: t('{name} (mine)', { name: nameOf(plan) }).slice(0, 60), base, weeks: plan.weeks, lo: plan.lo, hi: plan.hi, order: (own.at(-1)?.order ?? 0) + 1 });
    await saveOwn([...own, c]);
    location.hash = `#/flow/plans/${encodeURIComponent(c.id)}?edit=1`;
  });
  let form = $state(null); // { name, weeks, lo, hi }
  $effect(() => {
    if (plan?.own && params.get('edit') === '1' && !form) form = { name: plan.name, weeks: plan.weeks, lo: plan.lo, hi: plan.hi };
  });
  const keepOwn = once(async () => {
    const c = cleanOwn({ ...plan, ...form, id: plan.id });
    if (!c) return;
    await saveOwn(own.map((o) => (o.id === c.id ? c : o)));
    form = null;
    shownFor = '';
  });
  async function dropPlan(p) {
    const name = nameOf(p);
    const text = active?.id === p.id ? t('The sessions already in your week plan stay.') : '';
    if ((await askDelete({ title: t('Delete plan «{name}»?', { name }), text })) !== 'delete') return;
    if (p.own) {
      const old = own;
      await deleteWithUndo({ run: async () => (await saveOwn(old.filter((o) => o.id !== p.id)), old), undo: (o) => saveOwn(o), text: t('"{name}" deleted.', { name }), name });
    } else {
      const old = hidden;
      await deleteWithUndo({ run: async () => (await db.settings.put({ key: HIDE_KEY, value: [...old, p.id] }), old), undo: (o) => db.settings.put({ key: HIDE_KEY, value: o }), text: t('"{name}" deleted.', { name }), name });
    }
    if (id === p.id) location.hash = '#/flow/plans';
  }
  const showHidden = () => db.settings.delete(HIDE_KEY);
  // reorder the own plans with arrows (rule 12; few entries, so arrows do it)
  async function moveOwn(p, dir) {
    const list = [...own].sort((a, b) => a.order - b.order);
    const i = list.findIndex((o) => o.id === p.id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    await saveOwn(list.map((o, k) => ({ ...o, order: k + 1 })));
  }

  const hrText = (w) => (!w?.hr ? '' : w.hr.from == null ? t('under {n} bpm', { n: w.hr.to + 1 }) : w.hr.to == null ? t('from {n} bpm', { n: w.hr.from }) : t('{a}–{b} bpm', { a: w.hr.from, b: w.hr.to }));
  const wText = (w) => (!w?.w ? '' : w.w.from == null ? t('under {n} W', { n: w.w.to + 1 }) : t('{a}–{b} W', { a: w.w.from, b: w.w.to }));
  const feelText = (w) => (w?.feel ? t('feels {a}–{b} of 10', { a: w.feel[0], b: w.feel[1] }) : '');
</script>

<div class="tp">
  <header class="ph">
    <Crumb path={[{ href: '#/flow', label: t('Active|place') }, { href: '#/flow/training', label: t('Training|tab') }, ...(plan ? [{ href: '#/flow/plans', label: t('Training plans') }] : [])]} here={plan ? nameOf(plan) : t('Training plans')} />
    {#if plan}
      <PageHead title={nameOf(plan)} text={t(plan.who)} />
    {:else}
      <PageHead title={t('Training plans')} text={t('Sample plans for ultracycling, ski tours, hiking, running, strength and mobility to try. «Try it» puts the sessions into your week plan under Training; Strava ticks them by itself. You can change or take out everything.')} />
    {/if}
  </header>
  {#if !id}<TrainingTabs view="plans" />{/if}

  {#if id && !plan}
    <p class="hint" role="status">{t('This plan is no longer there.')} <a href="#/flow/plans">{t('All training plans')}</a></p>
  {:else if plan}
    <!-- one plan -->
    {#if form}
      <form class="card own" onsubmit={keepOwn} data-section="own-edit">
        <label>{t('Name')}<input class="inp" bind:value={form.name} maxlength="60" required data-own-name /></label>
        <label>{t('Weeks')}<input class="inp num" type="number" min={WEEKS_MIN} max={WEEKS_MAX} bind:value={form.weeks} data-own-weeks /></label>
        <label>{t('Hours per week from')}<input class="inp num" type="number" min="1" max="30" step="0.5" bind:value={form.lo} /></label>
        <label>{t('to|hours')}<input class="inp num" type="number" min="1" max="30" step="0.5" bind:value={form.hi} /></label>
        <div class="row">
          <button type="submit" class="btn hi">{t('Save')}</button>
          <button type="button" class="btn btn-link" onclick={() => (form = null)}>{t('Cancel')}</button>
        </div>
      </form>
    {/if}

    <Sec id="start-h" title={t('When and how much')} sub={ev ? t('The plan ends in the week of your date, or starts in the week you choose.') : t('The plan ends in the race week, or starts in the week you choose.')}>
      <div class="card st" data-section="plan-start">
        <Seg label={t('Start')} value={mode} onchange={(k) => ((mode = k), (tripId = k === 'race' && races[0] ? races[0].id : ''), (date = k === 'race' ? (races[0]?.day ?? (goal?.until && goal.until > today ? goal.until : '')) : nextMonday))} options={[{ key: 'race', name: ev ? t('Back from the date') : t('Back from the race day') }, { key: 'start', name: t('From a day') }]} />
        {#if mode === 'race' && races.length && !ev}
          <label class="lab">{t('Race')}
            <select class="sel" value={tripId} onchange={(e) => ((tripId = e.currentTarget.value), tripId && (date = races.find((r) => r.id === tripId)?.day ?? date))} data-plan-race>
              {#each races as r (r.id)}<option value={r.id}>{raceTitle(r)} · {fmt(r.day, { day: 'numeric', month: 'short', year: 'numeric' })}</option>{/each}
              <option value="">{t('Another day')}</option>
            </select>
          </label>
        {:else if mode === 'race' && !ev}
          <p class="hint">{t('Tip: mark a trip as race (or open it under «Rennen»), then you can pick it here and the plan follows its day.')}</p>
        {/if}
        {#if cands.length}
          <div class="side" data-section="plan-side" data-plan-side>
            <h3 class="sh">{t('Other races before your race day')}</h3>
            {#each cands as c (c.id)}
              {#if c.state === 'ok'}
                <b class="rn" aria-hidden="true">{`${c.title || t('Race without a name')} · ${fmt(c.day, { day: 'numeric', month: 'short' })}`}</b>
                <Seg label={`${c.title || t('Race without a name')} · ${fmt(c.day, { day: 'numeric', month: 'short' })}`} value={c.prio || 'none'} onchange={(k) => setPrio(c.id, k === 'none' ? '' : k)} options={[{ key: 'none', name: t('Not counted') }, { key: 'C', name: t('C race') }, { key: 'B', name: t('B race') }]} />
              {:else}
                <p class="hint" data-plan-side-close>{`${c.title || t('Race without a name')} · ${fmt(c.day, { day: 'numeric', month: 'short' })}`}: {t('In the last two weeks before your race day the plan stays as it is: the taper of your race comes first.')}</p>
              {/if}
            {/each}
            <p class="hint">{t('B race: a calmer week before and after. C race: only the race week a little lighter. The session on the race day is left out.')}</p>
          </div>
        {/if}
        <label class="lab">{mode === 'race' ? (ev ? t('Date (for example the start of the tour)') : t('Race day')) : t('Start in the week of')}<input class="inp" type="date" bind:value={date} oninput={() => tripId && races.find((r) => r.id === tripId)?.day !== date && (tripId = '')} data-plan-date /></label>
        {#if dateErr}<p class="warn" role="alert">{dateErr}</p>{/if}
        <label class="lab">{t('Hours per week: {h}', { h: num(hrs) })}<input type="range" min={Math.max(1, plan.lo - 2)} max={plan.hi + 2} step="0.5" bind:value={hrs} data-plan-hours /></label>
        <p class="hint">{t('Suggested: {a} to {b} hours. The weeks rise from 80 % to 110 % of it, every fourth week is easier.', { a: num(plan.lo), b: num(plan.hi) })}</p>
        {#if shaped.on}
          <div class="form" data-section="plan-form" data-plan-form>
            <b class="rn" aria-hidden="true">{t('The weeks follow')}</b>
            <Seg label={t('The weeks follow')} value={formOn ? 'form' : 'template'} onchange={(k) => (formOn = k === 'form')} options={[{ key: 'form', name: t('Your form') }, { key: 'template', name: t('The template') }]} />
            {#if formOn}
              {#if current > 0}<p class="hint" data-plan-current>{t('You train {h} a week at the moment (mean of the last 4 weeks: ticked and recorded).', { h: dauerSek(current * 3600) })}</p>{/if}
              {#if gone > 0}<p class="hint">{t('The race is close: the plan starts this week and squeezes into the weeks that are left.')}</p>{/if}
              <p class={shaped.fit.verdict === 'short' || shaped.fit.verdict === 'late' ? 'warn' : 'hint'} data-plan-verdict={shaped.fit.verdict}>{verdictText(shaped.fit)}</p>
            {/if}
          </div>
        {/if}
        {#if gone > 0 && ready && !shape}<p class="warn" data-plan-gone>{ev ? tn(gone, 'The date is close: the first week falls away, the plan starts with this week.', 'The date is close: the first {n} weeks fall away, the plan starts with this week.') : t('The race is close: the first {n} weeks fall away, the plan starts with this week.', { n: gone })}</p>{/if}
        {#if !date}<p class="hint">{mode === 'race' ? (ev ? t('Choose the date. Tip: a goal with a day under Training fills it in.') : t('Choose the race day. Tip: a goal with a day under Training fills it in.')) : t('Choose a day.')}</p>{/if}
        <div class="row">
          <button type="button" class="btn hi" disabled={!ready} onclick={tryIt} data-plan-try><Play size={16} aria-hidden="true" />{active?.id === plan.id || more.some((m) => m.id === plan.id) ? t('Write in again') : t('Try it')}</button>
          <button type="button" class="btn" onclick={copyIt} data-plan-copy><Copy size={16} aria-hidden="true" />{t('Copy as my own plan')}</button>
          {#if plan.own}<button type="button" class="btn" onclick={() => (form = { name: plan.name, weeks: plan.weeks, lo: plan.lo, hi: plan.hi })} data-own-change><Pencil size={16} aria-hidden="true" />{t('Change|plan')}</button>{/if}
        </div>
        {#if active && active.id !== plan.id && !more.some((m) => m.id === plan.id)}
          <Seg label={t('Next to the plan in use')} value={together ? 'add' : 'replace'} onchange={(k) => (together = k === 'add')} options={[{ key: 'add', name: t('Add it (both run)') }, { key: 'replace', name: t('Replace the other') }]} />
          <p class="hint">{together ? t('Both plans stay in your week plan. Take either one out any time. Sessions you planned yourself stay.') : t('«Try it» replaces the plans in use from today on. Sessions you planned yourself stay.')}</p>
        {/if}
      </div>
    </Sec>

    {#if weeks.length}
      <Sec id="weeks-h" title={t('The weeks')} sub={t('Hours per week and the longest ride.')}>
        <!-- Klick-Rundgang A03: the list starts with this week; weeks already past are only counted -->
        {#if pastN}<p class="hint" data-weeks-past>{tn(pastN, '{n} week lies in the past and is left out.', '{n} weeks lie in the past and are left out.')}</p>{/if}
        <ol class="card wl" data-section="plan-weeks">
          {#each weeks.filter((w) => w.monday >= mondayOf(today)) as w (w.i)}
            <li class:gone={w.monday < mondayOf(today)} class:easy={w.kind !== 'build'} data-week={w.i + 1}>
              <span class="wn num">{t('Wk {n}', { n: w.i + 1 })}</span>
              <span class="wd">{fmt(w.monday)}<small>{t(KIND_WORD[w.kind])}</small>{#each w.side ?? [] as n (n.id + n.role)}<small class="sd" data-week-side>{sideText(n)}</small>{/each}</span>
              <span class="wh num">{hours(w.mins)} h</span>
              <span class="wlg num">{t('longest {t}', { t: hours(longestOf(w)) })}</span>
            </li>
          {/each}
        </ol>
      </Sec>
    {/if}

    {#if sample}
      <Sec id="typ-h" title={t('A typical week')} sub={t('Week {n}. How hard: heart rate, watts and how it feels.', { n: sample.i + 1 })}>
        <ul class="card tw" data-section="plan-typical">
          {#each sample.sessions as s (s.day)}
            {@const w = zoneWays(s.zone, zones.bounds, ftp)}
            <li>
              <span class="td">{fmt(s.day, { weekday: 'short' })}</span>
              <span class="tn"><b>{t(s.name)}</b><small>{[`${hours(s.mins)} h`, `Z${s.zone} ${t(ZONE_NAMES[s.zone - 1])}`].join(' · ')}</small><small class="ways">{[hrText(w), wText(w), feelText(w)].filter(Boolean).join(' · ')}</small></span>
            </li>
          {/each}
        </ul>
      </Sec>
      {#if !ftp}<p class="hint">{t('Watts show once a ride with a power meter is in from Strava (the app estimates your FTP from it).')}</p>{/if}
    {/if}

    <div class="row end">
      <button type="button" class="btn btn-link" onclick={() => dropPlan(plan)} data-plan-delete><Trash2 size={16} aria-hidden="true" />{t('Delete plan')}</button>
    </div>
  {:else}
    <!-- the list -->
    {#if active && activePlan}
      <section class="card on" aria-labelledby="on-h" data-section="plan-active">
        <span class="oi" aria-hidden="true"><CalendarRange size={24} /></span>
        <div class="oc">
          <h2 id="on-h" class="oh">{t('In use: {name}', { name: nameOf(activePlan) })}</h2>
          {#if activeRace}<p data-plan-for>{t('For: {race}', { race: activeRace.title || t('Race without a name') })}</p>{/if}
          {#if movedTo}
            <p class="warn" data-plan-moved>{t('The race now starts on {date}.', { date: fmt(movedTo, { day: 'numeric', month: 'long', year: 'numeric' }) })} <button type="button" class="btn sm" onclick={follow} data-plan-follow>{t('Move the plan along')}</button></p>
          {/if}
          <p class="num">{active.mode === 'race' ? t('Race day {date} · {h} h per week', { date: fmt(active.date, { day: 'numeric', month: 'long', year: 'numeric' }), h: num(active.hours) }) : t('From {date} · {h} h per week', { date: fmt(active.first), h: num(active.hours) })}</p>
          {#if moves.length}
            <ul class="mv" data-section="plan-missed">
              {#each moves as m (m.s.id)}
                <li>
                  <span>{t('{name} on {day} not ridden.', { name: m.s.name, day: fmt(m.s.day, { weekday: 'long' }) })}</span>
                  {#if m.to}<button type="button" class="btn sm" onclick={() => moveTo(m.s, m.to)} data-move={m.s.id}><MoveRight size={14} aria-hidden="true" />{t('Move to {day}', { day: fmt(m.to, { weekday: 'long' }) })}</button>{/if}
                  <button type="button" class="btn btn-link sm" onclick={() => leaveOut(m.s)} data-leave={m.s.id}>{t('Leave it out')}</button>
                </li>
              {/each}
            </ul>
            <p class="hint">{t('A missed session is no problem: move it to a free day or leave it out. Do not ride two hard days in a row to catch up.')}</p>
          {/if}
          {#if morePlans.length}
            <ul class="mv" data-section="plan-more">
              {#each morePlans as x (x.m.id)}
                <li>
                  <span><b>{t('Also in use: {name}', { name: nameOf(x.p) })}</b> · <span class="num">{t('{h} h per week', { h: num(x.m.hours) })}</span></span>
                  <a class="btn btn-link sm" href="#/flow/plans/{encodeURIComponent(x.p.id)}">{t('Open|plan')}</a>
                  <button type="button" class="btn btn-link sm" onclick={() => takeOutPlan(x.m.id)} data-plan-out-more={x.m.id}><X size={14} aria-hidden="true" />{t('Take out')}</button>
                </li>
              {/each}
            </ul>
          {/if}
          <div class="row">
            <a class="btn sm" href="#/flow/plans/{encodeURIComponent(activePlan.id)}">{t('Open|plan')}</a>
            <a class="btn sm" href="#/flow/training">{t('To the week plan')}</a>
            <button type="button" class="btn btn-link sm" onclick={takeOut} data-plan-out><X size={14} aria-hidden="true" />{t('Take out')}</button>
          </div>
        </div>
      </section>
    {/if}

    <Sec id="all-h" title={t('Plans to try')} sub={t('Written for this app, free. Pick one, set the race day and the hours.')}>
      <ul class="pl" data-section="plan-list">
        {#each plans as p, i (p.id)}
          <li class="card pc" data-plan={p.id}>
            <a class="pa" href="#/flow/plans/{encodeURIComponent(p.id)}">
              <span class="pn"><b>{nameOf(p)}</b>{#if p.own}<small class="tag">{t('My plan')}</small>{/if}</span>
              <span class="pw">{t(p.who)}</span>
              <span class="pf num">{t('{w} weeks · {a}–{b} h per week', { w: p.weeks, a: num(p.lo), b: num(p.hi) })}</span>
              <ChevronRight size={20} aria-hidden="true" />
            </a>
            <div class="pt">
              {#if p.own}
                <button type="button" class="ib" aria-label={t('Up')} disabled={i === 0 || !plans[i - 1].own} onclick={() => moveOwn(p, -1)}>↑</button>
                <button type="button" class="ib" aria-label={t('Down')} disabled={i === plans.length - 1} onclick={() => moveOwn(p, 1)}>↓</button>
                <a class="ib" aria-label={t('Rename')} href="#/flow/plans/{encodeURIComponent(p.id)}?edit=1"><Pencil size={16} aria-hidden="true" /></a>
              {/if}
              <button type="button" class="ib" aria-label={t('Delete plan «{name}»?', { name: nameOf(p) })} onclick={() => dropPlan(p)} data-plan-drop={p.id}><Trash2 size={16} aria-hidden="true" /></button>
            </div>
          </li>
        {/each}
      </ul>
      {#if hidden.length}<button type="button" class="btn btn-link" onclick={showHidden} data-plan-unhide>{t('Show deleted sample plans again ({n})', { n: hidden.length })}</button>{/if}
    </Sec>

    <Sec id="how-h" title={t('How hard is each zone?')} sub={t('Three ways to the same zone: heart rate, watts with a power meter, or how it feels.')}>
      <ul class="card zl" data-section="plan-zones">
        {#each [1, 2, 3, 4, 5] as z (z)}
          {@const w = zoneWays(z, zones.bounds, ftp)}
          <li>
            <b>Z{z} {t(ZONE_NAMES[z - 1])}</b>
            <span class="zw"><Heart size={14} aria-hidden="true" />{hrText(w)}</span>
            <span class="zw"><Zap size={14} aria-hidden="true" />{wText(w) || t('no FTP yet')}</span>
            <span class="zw"><Gauge size={14} aria-hidden="true" />{feelText(w)}</span>
          </li>
        {/each}
      </ul>
      <p class="hint">{t('After a new Strava activity the app asks how it was (light, good, hard). Without heart rate that answer counts for «Plan kept?»; without an answer nothing counts.')}</p>
    </Sec>
  {/if}
</div>

<style>
  .tp { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-4); }
  .row { display: flex; flex-wrap: wrap; gap: var(--sp-2); align-items: center; margin-top: var(--sp-3); }
  .row.end { justify-content: flex-end; }
  .hint { margin: var(--sp-2) 0 0; color: var(--ink-2); font-size: var(--fs-small); }
  .warn { margin: var(--sp-2) 0 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--radius); background: var(--warn-soft); color: var(--ink); font-size: var(--fs-small); }
  .lab { display: grid; grid-template-columns: minmax(0, 1fr); gap: 4px; margin-top: var(--sp-3); font-size: var(--fs-label); }
  .lab .sel { max-width: 100%; min-width: 0; } /* a long race name no longer pushes the page wider than a 320 px screen (Gesamttest 08.12.2026) */
  .lab input[type='range'] { width: 100%; }
  .own { display: grid; gap: var(--sp-2); grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); }
  .own label { display: grid; gap: 4px; font-size: var(--fs-label); }
  .own .row { grid-column: 1 / -1; }
  .on { display: flex; gap: var(--sp-3); }
  .oi { color: var(--accent); }
  .oc { flex: 1; min-width: 0; }
  .oh { margin: 0; font-size: var(--fs-sub); }
  .oc p { margin: 2px 0 0; color: var(--ink-2); }
  .mv { list-style: none; margin: var(--sp-3) 0 0; padding: 0; display: grid; gap: var(--sp-2); }
  .mv li { display: flex; flex-wrap: wrap; gap: var(--sp-2); align-items: center; }
  .pl { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--sp-2); grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
  .pc { display: flex; flex-direction: column; gap: var(--sp-2); }
  .pa { display: grid; grid-template-columns: 1fr auto; gap: 2px var(--sp-2); color: inherit; text-decoration: none; }
  .pa :global(svg) { grid-column: 2; grid-row: 1 / span 3; align-self: center; color: var(--ink-3); }
  .pn, .pw, .pf { grid-column: 1; }
  .pn { display: flex; gap: var(--sp-2); align-items: baseline; }
  .pw { color: var(--ink-2); font-size: var(--fs-small); }
  .pf { color: var(--ink-2); font-size: var(--fs-small); }
  .tag { padding: 0 6px; border-radius: 999px; background: var(--accent-soft); font-size: var(--fs-tiny); }
  .pt { display: flex; gap: 4px; justify-content: flex-end; }
  .ib { display: inline-grid; place-items: center; min-width: 40px; min-height: 40px; border: 1px solid var(--line); border-radius: var(--r-ctl); background: var(--paper); color: var(--ink); cursor: pointer; }
  .ib:disabled { opacity: 0.4; cursor: default; }
  .wl, .tw, .zl { list-style: none; margin: 0; display: grid; gap: 0; }
  .wl li { display: grid; grid-template-columns: 56px 1fr auto auto; gap: var(--sp-2); align-items: baseline; padding: 6px 0; border-bottom: 1px solid var(--line); }
  .wl li:last-child, .tw li:last-child, .zl li:last-child { border-bottom: 0; }
  .wl li.easy .wh { color: var(--ink-2); }
  .wl li.gone { opacity: 0.5; }
  .wd small { display: block; color: var(--ink-2); font-size: var(--fs-tiny); }
  .wd small.sd { color: var(--ink); }
  .side { display: grid; gap: var(--sp-2); margin-top: var(--sp-3); padding-top: var(--sp-3); border-top: 1px solid var(--line); }
  .sh { margin: 0; font-size: var(--fs-label); }
  .form { display: grid; gap: var(--sp-2); margin-top: var(--sp-3); }
  .form .hint, .form .warn { margin: 0; }
  .rn { margin-top: var(--sp-2); font-size: var(--fs-label); font-weight: 600; overflow-wrap: break-word; }
  .wlg { color: var(--ink-2); font-size: var(--fs-small); }
  .tw li { display: grid; grid-template-columns: 48px 1fr; gap: var(--sp-2); padding: 8px 0; border-bottom: 1px solid var(--line); }
  .td { color: var(--ink-2); }
  .tn small { display: block; color: var(--ink-2); font-size: var(--fs-small); }
  .zl li { display: flex; flex-wrap: wrap; gap: 4px var(--sp-3); padding: 8px 0; border-bottom: 1px solid var(--line); }
  .zl b { flex-basis: 100%; }
  .zw { display: inline-flex; gap: 4px; align-items: center; color: var(--ink-2); font-size: var(--fs-small); }
  @media (max-width: 480px) {
    .wl li { grid-template-columns: 48px 1fr auto; }
    .wlg { grid-column: 2 / -1; }
  }
</style>
