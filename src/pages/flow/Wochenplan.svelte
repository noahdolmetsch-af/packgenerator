<script>
  import KlappZeile from '../../lib/ui/KlappZeile.svelte';
  import { readLite } from '../../lib/actlite.js';
  /**
   * «Wochenplan» (Noah 09.11.2026, Thread «Prüfen: Trainingsplan Woche packbar», Auftrag «bau los»), part 2: the page.
   *   #/flow/wochenplan   the hours per week, the units with plus and minus, the week with times, what does not fit.
   * The planner is pure (lib/training/wochenplan.js, part 1); the goals live in the setting training.weekplan (backup
   * included, no api/). Rules, not AI: the same goals always give the same week. The «Meine Wochenziele» on Aktiv stay
   * separate: this plan neither fills nor replaces them. Part 3 (Noah 09.11.2026): ticking off by hand, progress, the
   * line «Up today» on Heute, past weeks frozen after Sunday, and a Strava suggestion that only suggests
   * (lib/training/wochenlog.js, setting training.weeklog). Part 4 (Noah 09.11.2026): fixed days and their wish time per
   * goal, moving a unit to another day or time (kept in training.weeklog for that week only), «Why here?» from the
   * planner's reason codes, and a conflict that offers two ways: the fix, or leave it. Part 5 (Noah 09.11.2026): the
   * week star when every unit is ticked (it counts in Meilensteine), «Let go» for a unit left out on purpose, and three
   * switches for one week: a lighter week (60 % of the hours), a ski tour week, a rainy week.
   * Everything is a suggestion: each unit count can be changed, the whole plan can go back to the basic plan, and the last
   * change can be taken back.
   * «Eine Wochenansicht» (Noah 29.11.2026 «1-5a», 5a): this page is now «Adjust the plan» (the settings of the plan): two views, «Goal and units»
   * and «Standard week», winter and summer. The week itself (the days, ticking, moving, letting go, the kind of week, the Strava
   * question, the past weeks) lives in Training › Woche, one view of the week for everyday use.
   */
  import { liveQuery } from 'dexie';
  import { CalendarRange, Minus, Plus, Undo2, ChevronRight } from '@lucide/svelte';
  import { untrack } from 'svelte';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import Seg from '../../lib/ui/Seg.svelte';
  import Empty from '../../lib/ui/Empty.svelte';
  import StandardWeek from '../../lib/training/StandardWeek.svelte';
  import { db } from '../../lib/db.js';
  import { mondayOf, shiftDay, PLAN_KEY, planValue, plannerSessions as sessionsOf, planOf as planSessionsOf } from '../../lib/training.js';
  import { planWeekNumbers } from '../../lib/training/wochenzahlen.js'; // «Eine Wochenrechnung»: «Plan: a of b h» is counted at ONE place, like on Training
  import { oldSuggestions, withoutOldSuggestions } from '../../lib/training/suggest.js';
  import { SP_KEY, prefsOf as spPrefsOf, teamSessions } from '../../lib/spielerplus.js';
  import { WEEKPLAN_KEY, GOAL_TYPES, FIXABLE, MAX_COUNT, MIN_HOURS, MAX_HOURS, TYPES, planOf, isSummer, defaultsFor, setHours, stepCount, slotsOf, modeCfg, focusOf, followsHours, planWeek, plannedMins } from '../../lib/training/wochenplan.js';
  import { WEEKLOG_KEY, logOf, weekLog, setPins, clearPin, weekPins, backToStandard, setMode } from '../../lib/training/wochenlog.js';
  import { dauer } from '../../lib/dauer.js';
  import { UNIT_NAME, UNIT_HINT, NOTE_TEXT, WARN_TEXT, lengthOf, hmOf, reachedPct, overMins, EXAMPLE_MONDAY } from '../../lib/training/wochenplan-text.js';
  import { t, tn, num, locale } from '../../lib/i18n.svelte.js';
  import { localDay } from '../../lib/localday.js';

  const today = localDay();
  const realMonday = mondayOf(today);
  const setQ = liveQuery(async () => (await db.settings.get(WEEKPLAN_KEY))?.value ?? null);
  // undefined while the setting is read, null when nothing was saved yet
  const stored = $derived($setQ);
  const loaded = $derived(stored !== undefined);
  const plan = $derived(planOf(stored));
  // the sessions of the week suggestion: the ones from TrainingPeaks take their share of the hours (only real weeks, not the example)
  const sessQ = liveQuery(async () => (await db.settings.get(PLAN_KEY))?.value ?? null);
  const spQ = liveQuery(async () => (await db.settings.get(SP_KEY))?.value ?? null); // the team dates replace the plan's own ice hockey (Noah 23.11.2026 «1a»)
  const sessions = $derived(sessionsOf($sessQ, teamSessions(spPrefsOf($spQ))));
  const sessLoaded = $derived($sessQ !== undefined);
  // part 3: the ticks and the frozen weeks (undefined while read), and this week's Strava activities
  const logQ = liveQuery(async () => (await db.settings.get(WEEKLOG_KEY))?.value ?? null);
  const log = $derived($logQ === undefined ? null : logOf($logQ));
  const actsQ = liveQuery(() => readLite(db, (T) => T.where('day').between(realMonday, shiftDay(realMonday, 6), true, true).toArray()).catch(() => []));

  let seasonPick = $state(isSummer(today) ? 'summer' : 'winter');
  let msg = $state('');
  let history = $state.raw([]); // what Undo takes back, newest last: { plan: earlier stored value (null = nothing was saved) } or { pins, monday }; raw: IndexedDB cannot store a proxy
  let kept = $state.raw([]); // conflicts the person chose to leave as they are (this visit only)

  // Noah 26.11.2026: two views of one plan, «Week» (the suggestion of this and next week) and «Standard week» (your normal week with fixed places and wishes)
  let view = $state(typeof location !== 'undefined' && /[?&]view=std(\b|$)/.test(location.hash) ? 'std' : 'week');
  // Impeccable Training 29.12.2026: a link to this page from this page («?view=std» while «Goal and units» stands) changes the view, not only a fresh load
  $effect(() => {
    const follow = () => (/[?&]view=std(\b|$)/.test(location.hash) ? (view = 'std') : /^#\/flow\/wochenplan\/?$/.test(location.hash) ? (view = 'week') : null);
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  });
  const viewOptions = $derived([
    { key: 'week', name: t('Goal and units') },
    { key: 'std', name: t('Standard week') },
  ]);
  const summer = $derived(seasonPick === 'summer');
  const cfg = $derived(summer ? plan.summer : plan.winter);
  const isNow = $derived(isSummer(realMonday) === summer);
  const monday = $derived(isNow ? realMonday : EXAMPLE_MONDAY[seasonPick]);
  // the units moved by hand in the week shown (this week; the example week has none)
  const shownLog = $derived(isNow ? weekLog(log ?? logOf(null), monday) : null);
  const pinsOfWeek = $derived(isNow ? weekPins(log ?? logOf(null), monday) : { pins: {}, carried: [] }); // moves of this week and the ones taken over from the weeks before (Noah 26.11.2026 «3a»)
  const pinsShown = $derived(pinsOfWeek.pins);
  const modeShown = $derived(shownLog?.mode ?? {});
  // a lighter week shows 60 % of the hours for this one week; the goals themselves stay as they are
  const cfgW = $derived(modeCfg(cfg, summer, modeShown));
  const week = $derived(planWeek(cfgW, { monday, pins: pinsShown, carried: pinsOfWeek.carried, ski: !!modeShown.ski, rain: !!modeShown.rain, focus: focusOf(modeShown), sessions: isNow ? sessions : [] }));
  // TrainingPeaks counts on the hours (Noah «1a»): the plan plus what TrainingPeaks brings this week
  // the standard week: what the goals make of a week with no TrainingPeaks, no tour and no moves
  const stdWeek = $derived(planWeek(cfg, { monday: EXAMPLE_MONDAY[seasonPick], pins: {}, sessions: [] }));
  const mins = $derived(plannedMins(week.units) + week.tp.reduce((a, x) => a + x.mins, 0));
  // the goal of this week: its own goal when TrainingPeaks or team dates are in it and one is set (Noah «2b»)
  const goalNow = $derived(week.tp.length || week.team.length ? cfgW.tpHours || cfgW.hours : cfgW.hours);
  const teamMins = $derived(week.team.reduce((a, x) => a + x.mins, 0));
  // what the week holds (Noah 06.12.2026 «ja»): the same count as «Planned» on Training: units not let go, sessions (TrainingPeaks, training plan, by hand), team dates
  const allMins = $derived(planWeekNumbers({ units: week.units, released: shownLog?.released ?? [], sessions: isNow ? planSessionsOf($sessQ) : [], team: week.team, monday }).mins);
  const pct = $derived(reachedPct(allMins, goalNow));
  const byHand = $derived(!followsHours(cfg, summer));
  const nothing = $derived(GOAL_TYPES.every((k) => !cfg.counts[k]));
  const seasonOptions = $derived([
    { key: 'winter', name: t('Winter') },
    { key: 'summer', name: t('Summer') },
  ]);


  const dayName = (d, style = 'long') => new Date(`${shiftDay(monday, d)}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: style });
  const nameOf = (type) => t(UNIT_NAME[type]);
  const lengthText = (m) => {
    const l = lengthOf(m);
    return t(l.text, l.vars);
  };
  const hoursText = (m) => hmOf(m);
  const unitById = (id) => week.units.find((u) => u.id === id);

  async function writeLog(change) {
    const cur = logOf((await db.settings.get(WEEKLOG_KEY))?.value);
    const next = change(cur);
    if (next !== cur) await db.settings.put({ key: WEEKLOG_KEY, value: next });
  }
  async function write(value, text) {
    history = [...history.slice(-19), { plan: stored ?? null }];
    if (value === null) await db.settings.delete(WEEKPLAN_KEY);
    else await db.settings.put({ key: WEEKPLAN_KEY, value });
    msg = text;
  }
  const commit = (nextCfg, text) => write({ ...planOf(stored), [seasonPick]: nextCfg }, text);

  const start = () => commit(cfg, t('Your weekly plan is saved. Change the hours or a unit any time.'));
  const hoursStep = (delta) => {
    const next = setHours(cfg, cfg.hours + delta, summer);
    return commit(next, t('Units suggested for {n} hours.', { n: next.hours }));
  };
  // «2b» (Noah 23.11.2026): its own goal for weeks with TrainingPeaks or team dates; without it the goal above counts for every week
  const outsideWeeks = $derived(sessions.some((s) => s.src === 'tp' || s.team === 'on'));
  const tpGoal = $derived(cfg.tpHours ?? cfg.hours);
  const tpStep = (delta) => {
    const h = Math.min(MAX_HOURS, Math.max(MIN_HOURS, tpGoal + delta));
    return commit({ ...cfg, tpHours: h }, t('Goal for weeks with TrainingPeaks: {n} h.', { n: dauer(h * 60) }));
  };
  // Noah 24.11.2026 «2b»: the own goal starts with a suggestion of five hours more than the goal above (15 → 20); one tap sets it, the stepper changes it
  const tpSuggest = $derived(Math.min(MAX_HOURS, cfg.hours + 5));
  const tpSet = () => commit({ ...cfg, tpHours: tpSuggest }, t('Goal for weeks with TrainingPeaks: {n} h.', { n: dauer(tpSuggest * 60) }));
  const tpSame = () => {
    const { tpHours: _gone, ...rest } = cfg;
    return commit(rest, t('Weeks with TrainingPeaks use the same goal again.'));
  };
  const suggestAgain = () => commit(setHours(cfg, cfg.hours, summer), t('Units suggested again from {n} hours.', { n: dauer(cfg.hours * 60) }));
  const step = (type, delta) => {
    const next = stepCount(cfg, type, delta, summer);
    return commit(next, t('{what}: {n} per week.', { what: nameOf(type), n: next.counts[type] }));
  };
  const reset = () => commit(defaultsFor(summer), t('Back to the basic plan.'));
  // Noah 24.11.2026 «5a»: the sessions an older «Suggest the week» wrote are still in the week and count beside the plan's own units; one tap takes them out (Undo)
  const oldSug = $derived(oldSuggestions($sessQ?.sessions ?? [], today));
  async function dropOldSuggestions() {
    const cur = (await db.settings.get(PLAN_KEY))?.value ?? null;
    const gone = oldSuggestions(cur?.sessions ?? [], today).length;
    if (!gone) return;
    history = [...history.slice(-19), { sessions: cur }];
    await db.settings.put({ key: PLAN_KEY, value: planValue(cur, withoutOldSuggestions(cur?.sessions ?? [], today)) });
    msg = tn(gone, '1 old suggestion taken out. Your own units and TrainingPeaks stay.', '{n} old suggestions taken out. Your own units and TrainingPeaks stay.');
  }
  async function undo() {
    if (!history.length) return;
    const last = history[history.length - 1];
    history = history.slice(0, -1);
    if ('sessions' in last) {
      if (last.sessions === null) await db.settings.delete(PLAN_KEY);
      else await db.settings.put({ key: PLAN_KEY, value: last.sessions });
    } else if ('pins' in last) await writeLog((cur) => ('mode' in last ? setMode(setPins(cur, last.monday, last.pins, today), last.monday, last.mode, today) : setPins(cur, last.monday, last.pins, today)));
    else if ('mode' in last) await writeLog((cur) => setMode(cur, last.monday, last.mode, today));
    else if (last.plan === null) await db.settings.delete(WEEKPLAN_KEY);
    else await db.settings.put({ key: WEEKPLAN_KEY, value: last.plan });
    msg = t('Taken back.');
  }

  // ---- part 4: fixed days, wish time, moving, why, conflicts ----
  async function changePins(change, text) {
    const cur = logOf((await db.settings.get(WEEKLOG_KEY))?.value);
    const before = weekLog(cur, monday).pins;
    const beforeMode = weekLog(cur, monday).mode;
    const next = change(cur);
    if (next === cur) return;
    history = [...history.slice(-19), { pins: before, mode: beforeMode, monday }]; // a move and «back to the standard week» are both taken back by one Undo
    await db.settings.put({ key: WEEKLOG_KEY, value: next });
    msg = text;
  }
  // «Back to the suggestion»: the own move goes; when an earlier week's move would then come back, the week starts from the standard week (Noah 26.11.2026 «3a»)
  const unmoveUnit = (u) =>
    changePins(
      (cur) => {
        const next = clearPin(cur, monday, u.id, today);
        return weekPins(next, monday).pins[u.id] ? backToStandard(next, monday, today) : next;
      },
      u.carried ? t('{what} is back on the standard week.', { what: nameOf(u.type) }) : t('{what} is back on the suggestion.', { what: nameOf(u.type) }),
    );
  const warnKey = (w) => `${monday}|${w.key}|${w.d ?? ''}|${w.a ?? ''}|${w.b ?? ''}|${w.type ?? ''}`;
  // the way out a conflict offers: one less of a goal, or a moved unit back on the suggestion
  function wayOut(w) {
    if (w.fix?.unpin && unitById(w.fix.unpin)) return { label: t('Back to the suggestion: «{what}»', { what: nameOf(unitById(w.fix.unpin).type) }), run: () => unmoveUnit(unitById(w.fix.unpin)) };
    if (w.fix?.type && (cfg.counts[w.fix.type] || 0) > 0) return { label: t('One less: {what}', { what: nameOf(w.fix.type) }), run: () => step(w.fix.type, -1) };
    return null;
  }
  const leave = (w) => {
    kept = [...kept, warnKey(w)];
    msg = t('All right, it stays as it is.');
  };

  function goalMeta(type) {
    const bits = [];
    if (UNIT_HINT[type]) bits.push(t(UNIT_HINT[type]));
    else bits.push(t('{len} each', { len: lengthText(TYPES[type].mins) }));
    if (type === 'bikeOut' && summer && cfg.bikeHours) bits.push(t('{h} h together', { h: dauer(cfg.bikeHours * 60) }));
    // Noah 23.11.2026 «4a»: how many of the goal this week really holds (TrainingPeaks, team dates and the hours goal can take some away)
    const standing = cfg.counts[type] || 0;
    const fromTeam = type === 'hockey' && isNow && sessions.some((s) => s.team === 'on');
    if (fromTeam) bits.push(tn(week.team.length, 'This week 1 from the team dates', 'This week {n} from the team dates'));
    else if (standing > 0 && isNow) bits.push(t('This week {a} of {b}', { a: week.units.filter((u) => u.type === type).length, b: standing }));
    const fixed = Math.min((cfg.fixes[type] || []).length, cfg.counts[type] || 0);
    if (fixed && !fromTeam) bits.push(t('{fixed} fixed, {free} free', { fixed, free: Math.max(0, (cfg.counts[type] || 0) - fixed) }));
    if ((cfg.wishes?.[type] || []).length && !fromTeam) bits.push(tn((cfg.wishes[type] || []).length, '1 wish', '{n} wishes', {}));
    return bits.join(' · ');
  }
  // a session from TrainingPeaks has no unit of the plan: its own title (or the word TrainingPeaks)
  const tpNameOf = (id) => (week.tp ?? []).find((x) => x.id === id)?.name || (week.team ?? []).find((x) => x.id === id)?.name || (String(id).startsWith('team:') ? nameOf('hockey') : t('TrainingPeaks'));
  const noteText = (n) => {
    const key = n.own ? `${n.key}-own` : n.key;
    return NOTE_TEXT[key] ? t(NOTE_TEXT[key], { day: n.d == null ? '' : dayName(n.d), h: num(n.hours ?? 0), m: dauer(overMins(n, allMins, goalNow * 60)), n: n.n ?? 0, type: n.type ? nameOf(n.type) : '' }) : '';
  };
  const warnText = (w) =>
    t(WARN_TEXT[w.key] ?? WARN_TEXT['no-room'], {
      day: w.d == null ? '' : dayName(w.d),
      n: w.n ?? 0,
      type: w.type ? nameOf(w.type) : '',
      a: unitById(w.a) ? nameOf(unitById(w.a).type) : tpNameOf(w.a),
      b: unitById(w.b) ? nameOf(unitById(w.b).type) : tpNameOf(w.b),
    });
  const said = (n) => n.key.startsWith('tp-') || n.key.startsWith('tpl-') || n.key.startsWith('soll-'); // what TrainingPeaks and the hours goal do to the week is said where the hours are
  const notes = $derived(week.notes.filter((n) => !said(n)).map(noteText).filter(Boolean));
  // what TrainingPeaks does to the week is said where the hours are (never silent): how much it brings, what it replaced
  const tpOver = $derived(week.tp.length > 0 && allMins > goalNow * 60 + 5 && !week.notes.some((n) => n.key === 'tp-over' || n.key === 'tpl-over' || n.key === 'soll-over' || n.key === 'soll-cut')); // Noah «a»: stays as it is, with a hint
  // impeccable (Noah 24.11.2026 «b»): the numbers first, what dropped out as chips, the long sentences behind «More about this»
  const LEAD = { 'soll-cut': 'To stay near your {h} h this week, this is left out:', 'tp-replaces': 'Replaced by TrainingPeaks:', 'tpl-replaces': 'Replaced by your training plan:' };
  const noteOf = (key) => week.notes.find((n) => n.key === key);
  const parts = $derived(
    week.tp.length || week.team.length
      ? [
          { k: 'tp', label: t('TrainingPeaks'), m: noteOf('tp-in')?.mins ?? 0 },
          { k: 'tpl', label: t('Your training plan'), m: noteOf('tpl-in')?.mins ?? 0 },
          { k: 'team', label: t('Team dates'), m: teamMins },
          { k: 'own', label: t('Your plan adds'), m: Math.max(0, allMins - (noteOf('tp-in')?.mins ?? 0) - (noteOf('tpl-in')?.mins ?? 0) - teamMins) },
        ].filter((x) => x.m > 0)
      : [],
  );
  const gone = $derived(
    ['tp-replaces', 'tpl-replaces', 'soll-cut']
      .map((key) => {
        const list = week.notes.filter((n) => n.key === key && !n.own);
        return list.length ? { key, lead: t(LEAD[key], { h: num(list[0].hours ?? 0) }), items: list.map((x) => `${x.n} × ${nameOf(x.type)}`) } : null;
      })
      .filter(Boolean),
  );
  const overKeys = ['soll-over', 'tp-over', 'tpl-over'];
  const deepKeys = ['tp-in', 'tpl-in', 'tp-rest'];
  const overLines = $derived([...week.notes.filter((n) => overKeys.includes(n.key)).map(noteText).filter(Boolean), ...(tpOver ? [t('With TrainingPeaks the week is above your {h} h. Nothing is taken away; take a unit out if it is too much.', { h: cfgW.hours })] : [])]);
  const deepLines = $derived(week.notes.filter((n) => deepKeys.includes(n.key)).map(noteText).filter(Boolean));
  const hoursLine = $derived(
    modeShown.hours
      ? t('Only this week: {n} h instead of {m} h. Plus and minus change your normal plan.', { n: dauer(cfgW.hours * 60), m: dauer(cfg.hours * 60) })
      : modeShown.hard
      ? t('A harder week: {n} h instead of {m} h. Plus and minus change your normal plan.', { n: dauer(cfgW.hours * 60), m: dauer(cfg.hours * 60) })
      : modeShown.light
      ? t('A lighter week: {n} h instead of {m} h. Plus and minus change your normal plan.', { n: dauer(cfgW.hours * 60), m: dauer(cfg.hours * 60) })
      : cfg.hours >= 21
      ? t('Above about 20 hours it only fits with overload, so only what still fits is suggested.')
      : week.tp.length && !byHand
        ? t('Without TrainingPeaks these units fit {n} hours. Change a unit with plus or minus if you want it more exact.', { n: dauer(cfg.hours * 60) })
        : byHand
        ? t('You changed units by hand. The plan now has {h} hours.', { h: hoursText(mins) })
        : t('These units fit {n} hours. Change a unit with plus or minus if you want it more exact.', { n: dauer(cfg.hours * 60) }),
  );
  const rows = (d) => week.units.filter((u) => u.d === d);
  const quiet = (u) => u.type === 'med' || u.type === 'stretch';
</script>

<div class="wp" data-wochenplan>
  <header class="ph">
    <Crumb path={[{ href: '#/flow', label: t('Active|place') }, { href: '#/flow/training', label: t('Training') }]} here={t('Weekly plan')} />
    <PageHead title={t('Weekly plan')} text={t('Set your hours per week. The app suggests units and places them in the week. Everything can be changed.')} />
  </header>

  {#if !loaded}
    <p class="hint" role="status">{t('Loading…')}</p>
  {:else if stored === null}
    <!-- nothing saved yet: say why the page is empty and offer the next step -->
    <Empty icon={CalendarRange} title={t('No weekly plan yet')} text={t('A weekly plan turns your hours per week into units with times. Start with the basic plan and change it as it suits you.')} action={{ label: t('Start my weekly plan'), onclick: start }}>
      <a class="link" href="#/flow/plans">{t('Or look at the training plans')}</a>
    </Empty>
  {:else}
    <div class="ctl">
      <Seg options={viewOptions} value={view} onchange={(k) => (view = k)} label={t('View')} chips />
    </div>
    <p class="msg" role="status" aria-live="polite" data-wp-msg>{msg}</p>

    {#snippet hoursCard()}
      <section class="card pc hrs" aria-labelledby="wp-hours" data-wp-hours>
        <!-- Noah «2a» 06.12.2026: winter/summer and «Undo» stand in this card, one row less above the content -->
        <div class="hh">
          <h2 id="wp-hours">{t('Goal per week')}</h2>
          <button type="button" class="btn sm" onclick={undo} disabled={!history.length} data-wp-undo><Undo2 size={16} aria-hidden="true" />{t('Undo')}</button>
        </div>
        <Seg options={seasonOptions} value={seasonPick} onchange={(k) => (seasonPick = k)} label={t('Season')} chips />
        {#if !isNow}<p class="hint">{t('This is the plan for the {season} season, shown with an example week.', { season: summer ? t('summer') : t('winter') })}</p>{/if}
        <div class="stepper">
          <button type="button" class="btn sm" onclick={() => hoursStep(-1)} disabled={cfg.hours <= MIN_HOURS} aria-label={t('One hour less')} data-wp-hdec><Minus size={20} aria-hidden="true" /></button>
          <output class="big num" data-wp-hvalue>{t('{n} h|plan', { n: dauer(cfg.hours * 60) })}</output>
          <button type="button" class="btn sm" onclick={() => hoursStep(1)} disabled={cfg.hours >= MAX_HOURS} aria-label={t('One hour more')} data-wp-hinc><Plus size={20} aria-hidden="true" /></button>
        </div>
        <p class="sub">{t('with meditation and stretching, without the rest block')}</p>
        <p class="plan num"><b data-wp-plan>{t('Plan: {a} h of {b} h', { a: hoursText(allMins), b: dauer(goalNow * 60) })}</b></p>
        <span class="bar" role="img" aria-label={t('{n} percent of the goal', { n: pct })}><i style="width:{pct}%"></i></span>
        {#if parts.length}
          <ul class="parts" data-wp-parts>
            {#each parts as x (x.k)}<li data-wp-tp={x.k}><span>{x.label}</span><b class="num">{t('{n} h|plan', { n: hoursText(x.m) })}</b></li>{/each}
          </ul>
        {/if}
        {#each gone as g (g.key)}
          <p class="gone" data-wp-tp={g.key} data-wp-gone><span>{g.lead}</span> {#each g.items as it (it)}<span class="tag">{it}</span>{/each}</p>
        {/each}
        {#each overLines as line (line)}<p class="hint" data-wp-over>{line}</p>{/each}
        {#if overLines.length && outsideWeeks && !cfg.tpHours}<button type="button" class="btn sm" onclick={tpSet} data-wp-tpsuggest>{t('Suggest {n} h for these weeks', { n: dauer(tpSuggest * 60) })}</button>{/if}
        {#if oldSug.length}
          <p class="hint" data-wp-oldsug>{tn(oldSug.length, '1 old suggestion from «Suggest the week» is still in your week.', '{n} old suggestions from «Suggest the week» are still in your week.')} <button type="button" class="btn sm" onclick={dropOldSuggestions} data-wp-oldsug-go>{t('Take them out')}</button></p>
        {/if}
        {#if outsideWeeks}
          <div class="tpg" data-wp-tpgoal>
            <p class="sub">{t('Goal in weeks with TrainingPeaks')}</p>
            <div class="stepper">
              <button type="button" class="btn sm" onclick={() => tpStep(-1)} disabled={tpGoal <= MIN_HOURS} aria-label={t('One hour less')} data-wp-tpdec><Minus size={20} aria-hidden="true" /></button>
              <output class="big num" data-wp-tpvalue>{t('{n} h|plan', { n: dauer(tpGoal * 60) })}</output>
              <button type="button" class="btn sm" onclick={() => tpStep(1)} disabled={tpGoal >= MAX_HOURS} aria-label={t('One hour more')} data-wp-tpinc><Plus size={20} aria-hidden="true" /></button>
            </div>
            {#if cfg.tpHours}<button type="button" class="btn sm" onclick={tpSame} data-wp-tpsame>{t('Same as the goal above')}</button>{:else}<p class="sub">{t('Same as the goal above, until you change it.')}</p>{#if !overLines.length}<button type="button" class="btn sm" onclick={tpSet} data-wp-tpsuggest>{t('Suggest {n} h for these weeks', { n: dauer(tpSuggest * 60) })}</button>{/if}{/if}
          </div>
        {/if}
        <details class="more" data-wp-more>
          <KlappZeile>{t('More about this')}</KlappZeile>
          <p class="hint" data-wp-hint>{hoursLine}</p>
          {#each deepLines as line (line)}<p class="hint">{line}</p>{/each}
        </details>
        {#if byHand}<button type="button" class="btn sm" onclick={suggestAgain} data-wp-again>{t('Suggest the units from the hours again')}</button>{/if}
      </section>
    {/snippet}
    {#snippet goalsCard()}
      <section class="card pc goals" aria-labelledby="wp-goals" data-wp-goals>
        <h2 id="wp-goals">{t('Units per week')}</h2>
        <ul class="glist">
          {#each GOAL_TYPES as type (type)}
            <li class="goal" data-goal={type}>
              <span class="gn"><b>{nameOf(type)}</b><small>{goalMeta(type)}</small></span>
              <span class="stepper sm">
                <button type="button" class="btn sm" onclick={() => step(type, -1)} disabled={!cfg.counts[type]} aria-label={t('One less: {what}', { what: nameOf(type) })} data-wp-dec={type}><Minus size={16} aria-hidden="true" /></button>
                <output class="num" aria-live="polite" data-wp-count={type}>{cfg.counts[type] || 0}</output>
                <button type="button" class="btn sm" onclick={() => step(type, 1)} disabled={(cfg.counts[type] || 0) >= MAX_COUNT[type]} aria-label={t('One more: {what}', { what: nameOf(type) })} data-wp-inc={type}><Plus size={16} aria-hidden="true" /></button>
              </span>
              {#if FIXABLE.includes(type) && slotsOf(cfg, type).length}
                <p class="slots" data-wp-slots={type}>
                  {#each slotsOf(cfg, type) as s (s.d)}<span class="tag">{dayName(s.d, 'short')} {s.t} · {s.kind === 'fix' ? t('Fixed|place') : t('Wish|place')}</span>{/each}
                </p>
              {/if}
            </li>
          {/each}
        </ul>
        <p class="hint">{t('Meditation every second day and stretching in between come on their own.')}</p>
        <button type="button" class="btn sm" onclick={reset} data-wp-reset>{t('Back to the basic plan')}</button>
      </section>
    {/snippet}

    {#if view === 'std'}
      <div class="col" data-wp-view="std">
        <StandardWeek {cfg} week={stdWeek} {summer} {dayName} {nameOf} onchange={(next, text) => (next === cfg ? (msg = text) : commit(next, text))} />
        <div class="lay">
          <div class="col">
            {@render hoursCard()}
          </div>
          <div class="col">
            {@render goalsCard()}
          </div>
        </div>
      </div>
    {:else}
    <div class="lay" data-wp-view="week">
      <div class="col">
        {@render hoursCard()}

        {@render goalsCard()}
      </div>

      <div class="col">
        {#if week.warnings.length}
          <section class="card pc warn" aria-labelledby="wp-warn" data-wp-warn>
            <h2 id="wp-warn">{t('What does not fit')}</h2>
            <ul class="conflicts">
              {#each week.warnings as w, i (`${w.key}${i}`)}
                {@const way = wayOut(w)}
                {@const left = kept.includes(warnKey(w))}
                <li class="conf" data-wp-warning={w.key}>
                  <span>{warnText(w)}{#if left}<span class="tag">{t('left as is')}</span>{:else if way}{' '}{t('You have the choice:')}{/if}</span>
                  {#if !left}
                    <span class="sb">
                      {#if way}<button type="button" class="btn sm hi" onclick={way.run} data-wp-way>{way.label}</button>{/if}
                      <button type="button" class="btn sm" onclick={() => leave(w)} data-wp-leave>{t('Leave it|plan')}</button>
                    </span>
                  {/if}
                </li>
              {/each}
            </ul>
            <p class="hint">{t('Change a unit with plus or minus until it fits. The plan stays as it is until you do.')}</p>
          </section>
        {:else if !nothing}
          <p class="card pc good" data-wp-good><b>{t('It fits.')}</b> {tn(week.freeHalves, '{n} half day stays free', '{n} half days stay free', {})}, {t('at most {n} units a day, never more than two hard days in a row.', { n: Math.max(...week.perDay) })}</p>
        {/if}
        {#if notes.length}
          <details class="card pc fold" data-wp-notes>
            <KlappZeile>{t('What the plan changed on its own ({n})', { n: notes.length })}</KlappZeile>
            <ul>{#each notes as n (n)}<li>{n}</li>{/each}</ul>
          </details>
        {/if}

        {#if nothing}
          <Empty icon={CalendarRange} title={t('No units chosen')} text={t('With no unit the week stays empty. Let the app suggest units from your hours, or add one with plus.')} action={{ label: t('Suggest from {n} hours', { n: dauer(cfg.hours * 60) }), onclick: suggestAgain }} />
        {/if}
      </div>
    </div>
    {/if}

    <!-- next step: what usually comes after the plan -->
    <nav class="next" aria-label={t('As next')} data-wp-next>
      <span class="nl">{t('As next')}</span>
      <a class="btn btn-link sm" href="#/flow/training" data-wp-to-training>{t('To your week in Training')}<ChevronRight size={16} aria-hidden="true" /></a>
      <a class="btn btn-link sm" href="#/flow" data-wp-to-goals>{t('Your week goals on Active')}<ChevronRight size={16} aria-hidden="true" /></a>
      <a class="btn btn-link sm" href="#/week" data-wp-to-week>{t('Plan the week with the weather')}<ChevronRight size={16} aria-hidden="true" /></a>
      <a class="btn btn-link sm" href="#/me/idealwoche" data-wp-to-ideal>{t('My ideal week from my data')}<ChevronRight size={16} aria-hidden="true" /></a>
    </nav>
  {/if}
</div>

<style>
  .wp {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 1240px;
    margin: 0 auto;
    min-width: 0;
  }
  .wp :global(.pagehead) {
    margin: 0;
  }
  .ph {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
  }
  .ctl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-3);
  }
  .hh {
    margin: 0 0 var(--sp-2);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .hh h2 {
    margin: 0;
  }
  .msg {
    margin: 0;
    min-height: 1.2em;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .lay {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-5);
    align-items: start;
  }
  @media (min-width: 1000px) {
    .lay {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
    }
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    min-width: 0;
  }
  .pc {
    padding: var(--sp-4);
    min-width: 0;
  }
  h2 {
    margin: 0 0 var(--sp-2);
    font: 600 var(--fs-card) var(--font-body);
  }
  .vh {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
  .sub,
  .hint {
    margin: var(--sp-2) 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .plan {
    margin: var(--sp-3) 0 var(--sp-2);
  }
  .parts {
    list-style: none;
    margin: var(--sp-3) 0 var(--sp-2);
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--sp-1);
  }
  .parts li {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-3);
    padding: var(--sp-1) 0;
    border-bottom: 1px solid var(--line);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .parts li b {
    color: var(--ink);
    font-weight: 600;
  }
  .gone {
    margin: var(--sp-2) 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-1) var(--sp-2);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .gone .tag {
    padding: 2px var(--sp-2);
    border-radius: 999px;
    background: var(--bg);
    border: 1px solid var(--line);
    color: var(--ink);
  }
  .more {
    margin-top: var(--sp-2);
    font-size: var(--fs-small);
  }
  .tpg {
    margin-top: var(--sp-3);
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    align-items: flex-start;
  }
  .stepper {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
  }
  .stepper .big {
    min-width: 5ch;
    text-align: center;
    font: 700 var(--fs-num) var(--font-body);
  }
  .stepper.sm {
    gap: var(--sp-2);
    flex-shrink: 0;
  }
  .stepper.sm output {
    min-width: 2ch;
    text-align: center;
    font-weight: 600;
  }
  .bar {
    display: block;
    height: 8px;
    border-radius: 999px;
    background: var(--line);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--accent, var(--ink));
    border-radius: 999px;
  }
  .glist {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .goal {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-3);
    padding: 10px 0;
    border-top: 1px solid var(--line);
  }
  .goal:first-child {
    border-top: 0;
  }
  .gn {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .gn small {
    color: var(--ink-2);
  }
  .warn ul,
  .fold ul {
    margin: var(--sp-2) 0;
    padding-left: 1.2em;
  }
  .good {
    margin: 0;
  }
  .day {
    display: grid;
    grid-template-columns: 84px minmax(0, 1fr);
    gap: var(--sp-3);
    align-items: start;
    padding: 12px 0;
    border-top: 1px solid var(--line);
  }
  .day:first-of-type {
    border-top: 0;
  }
  .dn {
    display: flex;
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
  }
  .lpill {
    padding: 1px 8px;
    border-radius: 999px;
    font-size: var(--fs-small);
    border: 1px solid var(--line);
  }
  .lpill.H {
    background: var(--warn-soft);
  }
  .lpill.M {
    background: var(--paper-2);
  }
  .evs {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .u {
    -webkit-touch-callout: none;
    display: grid;
    grid-template-columns: 3.4em minmax(0, 1fr) auto;
    gap: var(--sp-2);
    margin: 0;
    align-items: baseline;
  }
  .u time,
  .u .t,
  .u .m {
    -webkit-user-select: none;
    user-select: none;
  }
  .u.td-lift {
    background: var(--paper);
    border-radius: var(--r-card, 12px);
  }
  .day.drop {
    outline: 2px dashed var(--accent);
    outline-offset: -2px;
    border-radius: var(--r-card, 12px);
  }
  .u .t {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .u.quiet {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .u.withtick {
    grid-template-columns: 44px 3.4em minmax(0, 1fr) auto;
    column-gap: 0;
    align-items: center;
  }
  .u.withtick time,
  .u.withtick .t {
    padding-left: var(--sp-1);
  }
  .tk {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin: -8px 0;
    cursor: pointer;
  }
  .tick {
    width: 24px;
    height: 24px;
    margin: 0;
    accent-color: var(--accent, var(--ink));
    cursor: pointer;
  }
  .u.ticked .t {
    text-decoration: line-through;
    opacity: 0.7;
  }
  .like {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2) var(--sp-3);
    margin: 0 0 var(--sp-3);
    padding: var(--sp-3);
    border: 1px solid var(--ok);
    border-radius: var(--r-ctl);
    background: var(--ok-soft);
    font-size: var(--fs-small);
  }
  .slots {
    flex-basis: 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
  }
  .chip {
    min-width: 40px;
    min-height: 36px;
    padding: 0 10px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    background: var(--hi);
    color: var(--hi-ink);
    border-color: var(--hi);
  }
  .chip:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .ux {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .u.withtick .ux {
    margin-left: 44px;
  }
  .ab {
    min-height: 32px;
    padding: 4px 12px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .ab[aria-expanded='true'] {
    background: var(--paper-2);
  }
  .whybox {
    margin: 0;
    padding: 8px 10px;
    font-size: var(--fs-small);
    border: 1px solid var(--line);
    border-radius: 8px;
    background: var(--paper-2);
  }
  .whybox.mv {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-3);
  }
  .pick {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .conflicts {
    margin: var(--sp-2) 0;
    padding: 0;
    list-style: none;
  }
  .conf {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .conf:first-child {
    border-top: 0;
  }
  .strava {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 4px 0 4px 44px;
    padding: 8px 10px;
    font-size: var(--fs-small);
    border: 1px dashed var(--accent, var(--ink-2));
    border-radius: 8px;
  }
  .sb {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .mrow {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .starline {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    margin: var(--sp-2) 0;
  }
  .u.let-go .t {
    text-decoration: line-through;
    opacity: 0.6;
  }
  .big2 {
    margin: 0 0 var(--sp-2);
    font: 700 var(--fs-num) var(--font-body);
  }
  .pw {
    border-top: 1px solid var(--line);
  }
  .pw:first-of-type {
    border-top: 0;
  }
  .pw ul {
    margin: 0 0 var(--sp-2);
    padding: 0;
    list-style: none;
  }
  .pw li {
    padding: 2px 0;
    font-size: var(--fs-small);
  }
  .pw li.miss {
    color: var(--ink-2);
  }
  @media (max-width: 640px) {
    .u {
      grid-template-columns: 3.4em minmax(0, 1fr);
    }
    .u .m {
      grid-column: 2;
    }
    /* the base rule «nowrap» below comes later in the file and won: with the tags «let go» and «fixed» the row ran out of the page (390 px wide phone: 417 px) */
    .evs .u .m {
      white-space: normal;
    }
    .u.withtick {
      grid-template-columns: 44px 3.4em minmax(0, 1fr);
    }
    .u.withtick .m {
      grid-column: 3;
    }
  }
  .u .m {
    color: var(--ink-2);
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .tag {
    margin-left: 6px;
    padding: 0 6px;
    border-radius: 999px;
    border: 1px solid var(--line);
  }
  .free {
    margin: 0;
    color: var(--ink-2);
  }
  .next {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2) var(--sp-3);
  }
  .nl {
    font-weight: 600;
    font-size: var(--fs-small);
  }
  .link {
    color: var(--ink);
    text-decoration: underline;
  }
</style>
