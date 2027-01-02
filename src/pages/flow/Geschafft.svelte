<script>
  import { readLite } from '../../lib/actlite.js';
  /**
   * «Geschafft» (Noah 19.11.2026 «1-5a», Thread «Training erfassen vereinfachen», T1): the one page after a tick.
   *   #/flow/geschafft?e=<entry id>   what you did, how often this week, the week in hours and days, the weekly goals still
   *                                   open, a comparison with the last time (only with Strava numbers), one next step.
   * It only counts and looks (never «good» or «too little»), saves nothing and has no new data; «Rückgängig» takes the tick
   * back as the message after the tick does. It replaces the two links «Dein Verlauf» and «Meilensteine» of that message;
   * «Alle Zahlen» leads to the sport's page. The rules are pure and tested (lib/flow/geschafft.js).
   * T2 «Haken zuerst»: a tap on a tile of Aktiv ticks and opens this page; two optional chip rows (duration 30/45/60/90, feeling light/good/hard)
   * save `min` and `feel` on the entry of the tick (lib/flow/feel.js); the same chip again takes it back.
   * Draft: https://claude.ai/artifact/2gziTtHYQWcPa7wPDsWwah
   */
  import { liveQuery } from 'dexie';
  import { Check, ChevronRight, Star, Undo2 } from '@lucide/svelte';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import Empty from '../../lib/ui/Empty.svelte';
  import { db } from '../../lib/db.js';
  import { flowQuery, seedIfNeeded } from '../../lib/flow/data.svelte.js';
  import { flowStates } from '../../lib/flow.js';
  import { actName, undoTick, toast } from '../../lib/flow/ui.svelte.js';
  import { putEntry, changeEntry } from '../../lib/flowdb.js';
  import { MIN_CHIPS, FEELS, canSetMinutes, withMinutes, setMinutes, withFeel } from '../../lib/flow/feel.js';
  import MinInput from '../../lib/flow/MinInput.svelte';
  import TickPuls from '../../lib/flow/TickPuls.svelte'; // «Puls zu jedem Haken» (Noah «1a 2a» 29.12.2026)
  import VeloKm from '../../lib/flow/VeloKm.svelte'; // «Welches Velo, wie viele Kilometer?» (Noah 10.12.2026 «1-7 alle umsetzen»)
  import { canAskKm } from '../../lib/flow/velokm.js';
  import { removeTickKm, restoreTickKm } from '../../lib/flow/velokmdb.js';
  import { FEEL_KEY } from '../../lib/flow/feelword.js';
  import { MAX_NOTE, tickNote, saveTickNote } from '../../lib/flow/notiz.js'; // «Notiz zu jedem Haken» (Noah 23.12.2026 «1d 2d 3a»)
  import { BLOCKS_KEY, blocksMap, blockFor, standardBlock, blockChips, saveBlockSize, rememberBlocks, restoreBlocks } from '../../lib/flow/bloecke.js';
  import { offerDone } from '../../lib/ui/rename.svelte.js';
  import ItemMenu from '../../lib/ui/ItemMenu.svelte'; // «Nicht gemacht» (Noah 23.12.2026 «2a»): the ⋯ of the tick
  import { notDone } from '../../lib/flow/nichtgemacht.js';
  import { isUnitEntry, weekOfEntry, setUnitTick } from '../../lib/flow/unitdone.js';
  import { sportHref } from '../../lib/flow/mysports.js';
  import { GOAL_KEY, PLAN_KEY, plannerSessions as planSessionsOf, mondayOf } from '../../lib/training.js';
  import { geplantFromSaved } from '../../lib/training/wochenzahlen.js'; // «Eine Wochenrechnung»: Geplant is one number on every page
  import { SP_KEY, prefsOf as spPrefsOf, teamSessions } from '../../lib/spielerplus.js';
  import { zones } from '../../lib/strava/zones.svelte.js';
  import { WEEKPLAN_KEY } from '../../lib/training/wochenplan.js';
  import { WEEKLOG_KEY } from '../../lib/training/wochenlog.js';
  import { UNIT_NAME } from '../../lib/training/wochenplan-text.js';
  import ZielErreicht from '../../lib/ui/ZielErreicht.svelte'; // «Auf Kurs?» (Noah 29.11.2026 «5a»): «Ziel erreicht»
  import { weekReached } from '../../lib/kurs.js';
  import { dauer } from '../../lib/dauer.js';
  import { entryToShow, sourceKey, nthThisWeek, weekNumbers, hoursGoal, openGoals, compareLast, nextUnit, plannedFor, plannedWeek, zoneVsPlan } from '../../lib/flow/geschafft.js';
  import { actFacts, satzLines } from '../../lib/flow/satz.js';
  import { reserveH, rememberH } from '../../lib/flow/satzhoehe.js';
  import { localDay } from '../../lib/localday.js';
  import { actHref } from '../../lib/strava/acthref.js';
  import { watchHref } from '../../lib/flow/uhrkurve.js';
  import { idOf as fitbitIdOf } from '../../lib/flow/fitbittraining.js';
  import { t, tn, num, locale } from '../../lib/i18n.svelte.js';

  let { params = new URLSearchParams() } = $props();
  const today = localDay();
  const q = flowQuery(today);
  const data = $derived($q);
  $effect(() => {
    seedIfNeeded(data);
  });
  const acts = $derived(data?.acts ?? []);
  const log = $derived(data?.log ?? []);
  const wanted = $derived(params.get('e') ?? '');
  const entry = $derived(data ? entryToShow(log, wanted, today) : null);
  const act = $derived(entry ? (acts.find((a) => a.id === entry.actId) ?? null) : null);

  // what the settings and Strava hold (read once per entry; nothing here changes while you look)
  let more = $state.raw(null);
  $effect(() => {
    const e = entry;
    if (!e) return (more = null);
    let stale = false;
    (async () => {
      const [goal, weekplan, weeklog, plan, sp] = await Promise.all([db.settings.get(GOAL_KEY), db.settings.get(WEEKPLAN_KEY), db.settings.get(WEEKLOG_KEY), db.settings.get(PLAN_KEY), db.settings.get(SP_KEY)]);
            const activities = e.stravaId ? await readLite(db, (T) => T.toArray()).catch(() => []) : [];
      // Pulsverlauf auffindbar (Noah 01.12.2026, Paket 2b): the link to the activities shows only where there are activities
      const actN = await readLite(db, (T) => T.count()).catch(() => 0);
      const stars = await db.flowStars.toArray().catch(() => []);
      const allLog = await db.flowLog.toArray().catch(() => []);
      if (!stale) more = { allLog, goal: goal?.value ?? null, weekplan: weekplan?.value ?? null, weeklog: weeklog?.value ?? null, plan: plan?.value ?? null, actN, team: teamSessions(spPrefsOf(sp?.value)), sp: sp?.value ?? null, activities, stars };
    })();
    return () => (stale = true);
  });

  const states = $derived(data ? flowStates(acts, log, today, data.tripDays) : []);
  const nth = $derived(nthThisWeek(log, entry));
  const week = $derived(entry ? weekNumbers(log, acts, entry.day) : null);
  const goalH = $derived(more && entry ? hoursGoal(more, entry.day) : null);
  const goals = $derived(entry ? openGoals(states, entry.actId) : { list: [], open: 0, all: 0 });
  const compare = $derived(more && entry?.stravaId ? compareLast(more.activities, entry.stravaId) : null);
  const planned = $derived(more && entry ? plannedFor(more.plan, entry, more.activities) : null);
  const zoneCmp = $derived(planned && more && entry?.stravaId ? zoneVsPlan(planned, more.activities.find((a) => String(a.id) === String(entry.stravaId)), zones.bounds) : null);
  // «Geplant» of the week is the one number of Training › Woche (`planWeekNumbers`: the units of the weekly plan, the sessions of the plan, the team dates), not
  // only the saved sessions: «Planned 7 h» here next to «Planned 13 h 55» on Training was the same week (Widersprüche-Jagd Runde 5). Weeks without a weekly plan keep the sessions.
  const weekPlan = $derived.by(() => {
    if (!(more && entry && week)) return null;
    const monday = mondayOf(entry.day);
    const n = geplantFromSaved({ weekplan: more.weekplan, weeklog: more.weeklog, plan: more.plan, sp: more.sp }, monday, today);
    if (n) return n.mins > 0 ? { planned: n.mins, done: Math.round(week.mins), n: n.units } : null;
    return plannedWeek(more.plan, entry.day, week.mins);
  });
  const nowTime = new Date().toLocaleTimeString('sv-SE', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' });
  const next = $derived(more ? nextUnit(more.weekplan, more.weeklog, { day: today, time: nowTime }, planSessionsOf(more.plan, more.team)) : null);
  // «Meilensteine» (stars are kept per milestone id «<activity>.…»): a star reached on the day of this tick
  const star = $derived(more && entry ? more.stars.some((s) => s.day === entry.day && String(s.msId).startsWith(`${entry.actId}.`)) : false);

  const fmt = (d, o) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', ...o });
  const SOURCE = { hand: 'ticked by you', strava: 'from Strava|done', timer: 'with the stopwatch', commute: 'ride to work', plan: 'from your plan' };
  const when = $derived(entry ? (entry.day === today ? t('Today|day') : fmt(entry.day, { weekday: 'long', day: 'numeric', month: 'short' })) : '');
  const amount = $derived(entry ? [entry.min ? t('{n} min', { n: entry.min }) : '', entry.n > 1 ? `${entry.n}×` : ''].filter(Boolean).join(' · ') : '');
  const nthText = $derived(nth <= 1 ? t('The first time this week') : t('Time {n} this week', { n: nth }));
  const dayShort = (d) => fmt(d, { weekday: 'short' }).replace('.', '').slice(0, 2);
  const unitText = $derived(next ? `${fmt(next.day, { weekday: 'short' }).replace('.', '')} ${next.t} · ${t(UNIT_NAME[next.type] ?? next.type)}` : '');
  // «Ziel erreicht» only after the tick that took the week over its goal: the minutes up to and including this tick (by its time) against the goal
  const reached = $derived.by(() => {
    if (!goalH || !entry) return false;
    const key = (e) => e.at || e.day;
    const upTo = weekNumbers(log.filter((e) => key(e) <= key(entry)), acts, entry.day).mins;
    return weekReached({ mins: upTo, goalMins: goalH * 60, justMins: entry.min || 0 });
  });
  const pct = $derived(goalH && week ? Math.min(100, Math.round((week.mins / 60 / goalH) * 100)) : 0);

  // «Der Satz nach dem Haken» (Noah 27.11.2026 «1b 2a»): two lines on top, the strongest first (rules: lib/flow/satz.js)
  const ownGoal = $derived(entry ? goals.list.find((g) => g.act.id === entry.actId) : null);
  const satz = $derived(more && entry && act ? satzLines(actFacts({ act, acts, log: more.allLog, entry, goal: ownGoal ? { n: ownGoal.n, of: ownGoal.of, met: ownGoal.met } : null }), actName(act), actName) : []);

  // the card arrives a moment later: its place is kept at the height it usually has (satzhoehe.js), and the real height is remembered for the next tick
  let satzBoxH = $state(0);
  $effect(() => {
    if (satzBoxH) rememberH(window.innerWidth, satzBoxH);
  });

  // «Kürzen …» from the tick (Noah 01.01.2027 «b», Rundgang): the page of the activity it came from (Strava) or of the watch workout it was made from
  const watchQ = $derived(entry && entry.stravaId == null && String(entry.id).startsWith('fl-fbl-') && entry.day ? liveQuery(() => db.healthDays.get(entry.day)) : null);
  const kuerzenHref = $derived.by(() => {
    if (entry?.stravaId != null) return `${actHref(entry.stravaId)}?kuerzen=1`;
    const ex = (watchQ ? $watchQ : null)?.exercises?.find((e) => fitbitIdOf(entry.day, e) === entry.id);
    return ex ? `${watchHref(entry.day, ex)}?kuerzen=1` : null;
  });
  // «Notiz zu jedem Haken»: a free text on the tick (for a tick of a Strava activity it is the note of that activity); it saves when you leave the field
  const stravaQ = $derived(entry?.stravaId != null ? liveQuery(() => db.activities.get(String(entry.stravaId))) : null);
  const stravaAct = $derived(stravaQ ? $stravaQ : null);
  const savedNote = $derived(entry ? tickNote(entry, stravaAct?.note ? new Map([[String(entry.stravaId), stravaAct.note]]) : null) : '');
  let noteText = $state('');
  let noteDirty = false;
  let noteFor = '';
  let noteSaved = $state(false);
  $effect(() => {
    const s = savedNote;
    const id = entry?.id ?? '';
    if (id !== noteFor) {
      noteFor = id;
      noteDirty = false;
      noteSaved = false;
    }
    if (!noteDirty) noteText = s;
  });
  async function saveNote() {
    if (!entry || noteText.trim() === savedNote.trim()) return void (noteDirty = false);
    const was = savedNote;
    const e = entry;
    const res = await saveTickNote(db, e, noteText);
    noteDirty = false;
    noteSaved = !!res;
    if (res) offerDone(noteText.trim() ? t('Note saved.') : t('Note removed.'), () => saveTickNote(db, e, was));
  }

  const FEEL_TEXT = FEEL_KEY;
  // «Haken zuerst»: both are optional and can be taken back by tapping the chosen chip again
  const chooseMin = (m) => entry && changeEntry(db, entry.id, (e) => withMinutes(e, m));
  // an own length typed by hand (Noah 21.11.2026): next to every row of duration buttons; the same value again keeps it
  const ownMin = (m) => entry && changeEntry(db, entry.id, (e) => setMinutes(e, m));
  // «Block-Knöpfe» (Noah 21.11.2026 «a»): blocks of the sport (sauna 12 min, running indoors 10 min, any sport you set); the last choice is marked
  const blocksQ = liveQuery(() => db.settings.get(BLOCKS_KEY));
  const bl = $derived(entry ? blockFor(blocksMap($blocksQ?.value), entry.actId, act) : { size: 0, count: 0, own: false });
  let sizing = $state(false);
  let sizeText = $state('');
  const chooseBlock = async (c) => {
    if (!entry) return;
    const taken = entry.min === c.min;
    await chooseMin(c.min);
    if (!taken) await rememberBlocks(db, entry.actId, c.n);
  };
  function openSize() {
    sizeText = bl.size ? String(bl.size) : '';
    sizing = true;
  }
  async function saveSize(v) {
    if (!entry) return;
    const before = await saveBlockSize(db, entry.actId, v);
    sizing = false;
    const name = actName(act);
    offerDone(Number(v) > 0 ? t('«{name}»: blocks of {n} min.', { name, n: Math.round(Number(v)) }) : t('«{name}»: no own blocks.', { name }), () => restoreBlocks(db, before));
  }
  const chooseFeel = (f) => entry && changeEntry(db, entry.id, (e) => withFeel(e, f));

  async function back() {
    const e = entry;
    if (!e) return;
    const name = actName(act);
    const kmGone = e.kmId ? await removeTickKm(db, e.id) : []; // the km typed for this tick go with it
    if (!(await undoTick(e.id))) {
      if (kmGone.length) await restoreTickKm(db, e.id, kmGone);
      return;
    }
    // «Plan zuerst» (T4): a tick that came from a unit of the weekly plan also takes the tick in the plan back, and puts it back with «Undo»
    const unit = isUnitEntry(e) ? { monday: weekOfEntry(e), id: e.unit } : null;
    if (unit) await setUnitTick(db, { ...unit, on: false, today });
    toast(t('{name} · taken back', { name }), async () => {
      await putEntry(db, e);
      if (kmGone.length) await restoreTickKm(db, e.id, kmGone);
      if (unit) await setUnitTick(db, { ...unit, on: true, today: e.day });
    });
    location.hash = '#/flow';
  }
</script>

<div class="geschafft" data-geschafft>
  <header class="ph">
    <Crumb path={[{ href: '#/flow', label: t('Active|place') }]} here={t('Done|page')} />
  </header>

  {#if !data}
    <p class="muted" role="status">{t('Loading…')}</p>
  {:else if !entry || !act}
    <h1 tabindex="-1" data-page-title>{t('Done page')}</h1>
    <Empty text={wanted ? t('This tick is gone, perhaps it was taken back.') : t('Nothing ticked yet. Tick something on Active and this page shows what it brought.')} action={{ label: t('Back to Active'), href: '#/flow' }} />
  {:else}
    <section class="head" data-geschafft-head>
      <span class="check" aria-hidden="true"><Check size={24} strokeWidth={2.5} /></span>
      <div class="ht">
        <h1 tabindex="-1" data-page-title>{t('Done page: {name}', { name: actName(act) })}{#if amount || entry.feel}{' '}<span class="amt">· {[amount, entry.feel ? t(FEEL_TEXT[entry.feel]) : ''].filter(Boolean).join(' · ')}</span>{/if}</h1>
        <p class="src" data-geschafft-source>{when} · {t(SOURCE[sourceKey(entry)])}</p>
      </div>
      <span class="mn" data-geschafft-menu><ItemMenu name={actName(act)} verbs={{ notdone: async () => { if (await notDone([entry], { act })) location.hash = '#/flow'; } }} /></span>
    </section>

    {#if satz.length}
      <section class="card gs satz" data-geschafft-satz aria-label={t('What this tick says')} bind:offsetHeight={satzBoxH}>
        {#each satz as l, i (l.kind)}
          <p class:big={i === 0} data-satz-kind={l.kind}>{l.text}</p>
        {/each}
        <small>{t('Counted from your ticks. Only a look, nothing is graded.')}</small>
      </section>
    {:else if !more && entry}
      <!-- the card comes a moment later (it reads all ticks): keep its place, so the chips below do not jump under a finger -->
      <section class="card gs satz sk" aria-hidden="true" style:min-height="{reserveH(window.innerWidth)}px" data-geschafft-satz-wait></section>
    {/if}

    <section class="card gs how" data-geschafft-how aria-label={t('Optional: how long and how was it')}>
      {#if canSetMinutes(entry)}
        {#if bl.size}
          <div class="chips" role="group" aria-label={t('How long')} data-geschafft-mins data-geschafft-blocks>
            <span class="cl">{t('How long? (optional)')}</span>
            {#each blockChips(bl.size) as c (c.n)}
              <button type="button" class="chip" class:on={entry.min === c.min} class:usual={bl.count === c.n && entry.min !== c.min} aria-pressed={entry.min === c.min} aria-label={t('{n} × {size} min = {min} min', { n: c.n, size: bl.size, min: c.min })} data-block={c.n} data-min={c.min} onclick={() => chooseBlock(c)}>{t('{n} × {size} min', { n: c.n, size: bl.size })}</button>
            {/each}
            <button type="button" class="btn btn-link" data-geschafft-size onclick={openSize}>{t('Change block')}</button>
          </div>
        {:else}
          <div class="chips" role="group" aria-label={t('How long')} data-geschafft-mins>
            <span class="cl">{t('How long? (optional)')}</span>
            {#each MIN_CHIPS as m (m)}
              <button type="button" class="chip" class:on={entry.min === m} aria-pressed={entry.min === m} data-min={m} onclick={() => chooseMin(m)}>{t('{n} min', { n: m })}</button>
            {/each}
            <button type="button" class="btn btn-link" data-geschafft-size onclick={openSize}>{t('In blocks')}</button>
          </div>
        {/if}
        {#if sizing}
          <div class="blocksize" data-geschafft-sizing>
            <label class="inl">{t('One block lasts')} <input class="inp n" type="number" min="1" max="1440" inputmode="numeric" bind:value={sizeText} aria-label={t('One block lasts')} data-block-size /> {t('min|unit')}</label>
            <button type="button" class="btn" data-block-save disabled={!(Number(sizeText) >= 1)} onclick={() => saveSize(sizeText)}>{t('Save')}</button>
            {#if bl.own}<button type="button" class="btn btn-link" data-block-reset onclick={() => saveSize(0)}>{standardBlock(act) ? t('Standard') : t('No blocks')}</button>{/if}
            <button type="button" class="btn btn-link" onclick={() => (sizing = false)}>{t('Cancel')}</button>
          </div>
          <small>{t('The buttons then count blocks of this length, for this sport only. The button of your last choice is marked.')}</small>
        {/if}
        <MinInput value={entry.min ?? null} chips={bl.size ? blockChips(bl.size).map((c) => c.min) : MIN_CHIPS} onset={ownMin} id="geschafft-own-min" />
      {/if}
      {#if kuerzenHref}<a class="btn btn-link" href={kuerzenHref} data-geschafft-kuerzen>{t('Forgot to stop the timer? Shorten …')}</a>{/if}
      <div class="chips" role="group" aria-label={t('How was it')} data-geschafft-feel>
        <span class="cl">{t('How was it? (optional)')}</span>
        {#each FEELS as f (f)}
          <button type="button" class="chip" class:on={entry.feel === f} aria-pressed={entry.feel === f} data-feel={f} onclick={() => chooseFeel(f)}>{t(FEEL_TEXT[f])}</button>
        {/each}
      </div>
      <div class="notiz" data-geschafft-notiz>
        <label class="cl" for="geschafft-note">{t('Note (optional)')}</label>
        <textarea id="geschafft-note" class="inp" rows="2" maxlength={MAX_NOTE} bind:value={noteText} oninput={() => ((noteDirty = true), (noteSaved = false))} onblur={saveNote} placeholder={t('Who was there, what was it like?')} data-geschafft-note></textarea>
        {#if noteSaved}<small class="saved" role="status" data-geschafft-note-saved>{t('Saved')}</small>{/if}
      </div>
      {#if canAskKm(entry, act) || entry.kmId}<VeloKm {entry} />{/if}
      <small>{t('Both are optional. Tap a chosen one again to take it back. Your own length goes in the field.')}</small>
    </section>

    <div class="lay">
      <div class="col">
        <section class="card gs obs" data-geschafft-obs aria-label={t('This time')}>
          <b data-geschafft-nth>{nthText}</b>
          {#if star}<p class="gstar" data-geschafft-star><Star size={16} aria-hidden="true" />{t('A new star today: {sport}', { sport: actName(act) })} <a href="#/flow/milestones?act={encodeURIComponent(entry.actId)}">{t('Milestones')}<ChevronRight size={14} aria-hidden="true" /></a></p>{/if}
          {#if planned}
            <p class="plan" data-geschafft-plan>
              {#if planned.did != null}{t('Planned {planned} min, done {did} min', { planned: planned.planned, did: planned.did })}{:else}{t('Planned {planned} min', { planned: planned.planned })}{/if}{#if planned.zone}{' · '}{t('Zone {z}', { z: planned.zone })}{/if}{#if planned.tp}{' · '}{t('from TrainingPeaks')}{/if}
            </p>
            {#if zoneCmp}<p class="plan" data-geschafft-zone>{t('Planned zone {plan}, most of the time in zone {ride}', zoneCmp)}</p>{/if}
          {/if}
          {#if compare?.rows.length}
            <ul class="cmp" data-geschafft-compare>
              <li class="cl">{t('Compared with the last time ({date})', { date: fmt(compare.before.day, { day: 'numeric', month: 'short' }) })}</li>
              {#each compare.rows as r (r.k)}
                <li>{r.k === 'min' ? t('{now} instead of {before} min', r) : r.k === 'km' ? t('{now} instead of {before} km', { now: num(r.now), before: num(r.before) }) : t('Heart rate avg {now} instead of {before}', r)}</li>
              {/each}
            </ul>
            <p class="quiet">{t('Only to look at.')}</p>
          {:else if compare}
            <p class="quiet" data-geschafft-quiet>{t('There is no earlier one to compare with yet.')}</p>
          {:else}
            <p class="quiet" data-geschafft-quiet>{t('With a watch or Strava this card shows time, distance and heart rate next to the last time.')}</p>
          {/if}
        </section>
        {#if !entry.stravaId}<TickPuls {entry} />{/if}
      </div>

      <div class="col">
        <section class="card gs wk" data-geschafft-week aria-labelledby="gs-week">
          <div class="row"><b id="gs-week">{t('This week|done')}</b><span class="big num" data-geschafft-hours>{dauer(week.mins)}</span></div>
          {#if goalH}
            <div class="prog" role="img" aria-label={t('{n} percent of the weekly goal', { n: pct })}><i style="width:{pct}%"></i></div>
            <small>{t('of {h} h weekly goal', { h: num(goalH) })}</small>
          {:else if !week.mins}
            <small>{t('Without a duration only the days count.')}</small>
          {/if}
          <div class="days" data-geschafft-days>
            {#each week.days as d, i (d)}
              <span class:today={d === entry.day}>{dayShort(d)}<b class:y={week.done[i]} aria-hidden="true">{#if week.done[i]}<Check size={14} class="ic-in" aria-hidden="true" />{/if}</b><span class="vh">{fmt(d, { weekday: 'long' })}: {week.done[i] ? t('trained|day') : t('nothing ticked')}</span></span>
            {/each}
          </div>
          <small>{tn(week.daysDone, '{n} day with training this week', '{n} days with training this week')}</small>
          {#if weekPlan}<small data-geschafft-weekplan>{t('Planned {planned} h, done {done} h', { planned: dauer(weekPlan.planned), done: dauer(weekPlan.done) })}</small>{/if}
        </section>
        {#if reached}<ZielErreicht text={t('With this you reached the {h} h of the week.', { h: num(goalH) })} label={t('Set the next goal')} href="#/flow/training" data-geschafft-ziel />{/if}

        <section class="card gs gl" data-geschafft-goals aria-labelledby="gs-goals">
          <b id="gs-goals">{t('Weekly goals')}</b>
          {#if goals.list.length}
            <ul class="goals">
              {#each goals.list as g (g.act.id)}
                <li><span>{actName(g.act)}</span><span class={g.met ? 'ok' : 'muted'}>{g.met ? t('reached') : t('{n} of {m} so far', { n: g.n, m: g.of })}</span></li>
              {/each}
            </ul>
          {:else}
            <small>{goals.all ? t('All weekly goals on track') : t('You have no weekly goals yet.')}</small>
          {/if}
        </section>
      </div>
    </div>

    <section class="card gs nx" data-geschafft-next aria-label={t('As next')}>
      <div class="row">
        <span class="nt">
          {#if next}<small>{t('As next')}</small><a href="#/flow/wochenplan" data-geschafft-unit><b>{unitText}</b></a>{:else}<small>{t('That is it for now.')}</small>{/if}
        </span>
        <a class="btn hi" href="#/flow" data-geschafft-back>{t('Back to Active')}</a>
      </div>
      <div class="row links">
        <a class="lk" href={sportHref(act)} data-geschafft-all>{t('All numbers of this training')}<ChevronRight size={16} aria-hidden="true" /></a>
        <a class="lk" href="#/flow/milestones?act={encodeURIComponent(entry.actId)}" data-geschafft-ms>{t('Milestones')}<ChevronRight size={16} aria-hidden="true" /></a>
        <a class="lk" href="#/auswerten/woche" data-geschafft-review>{t('Week in review')}<ChevronRight size={16} aria-hidden="true" /></a>
        {#if more?.actN > 0}<a class="lk" href="#/flow/alle" data-geschafft-activities>{t('See all activities with heart rate')}<ChevronRight size={16} aria-hidden="true" /></a>{/if}
        <button type="button" class="lk" onclick={back} data-geschafft-undo><Undo2 size={16} aria-hidden="true" />{t('Undo')}</button>
      </div>
    </section>
  {/if}
</div>

<style>
  .geschafft {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 1100px;
    margin: 0 auto;
    min-width: 0;
  }
  .ph {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
  }
  .head {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .mn {
    flex: none;
    margin-inline-start: auto;
  }
  .check {
    display: grid;
    place-items: center;
    flex: none;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    background: var(--accent-soft);
    color: var(--accent);
  }
  .ht {
    min-width: 0;
  }
  h1 {
    margin: 0;
    font: 700 var(--fs-section) / 1.2 var(--font-body);
    overflow-wrap: break-word;
  }
  .amt {
    font-weight: 500;
    color: var(--ink-2);
  }
  .src {
    margin: 2px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .satz {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
  }
  .satz p {
    margin: 0;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .satz p.big {
    color: var(--ink);
    font-size: var(--fs-body);
    font-weight: 600;
    line-height: 1.4;
  }
  .satz small {
    color: var(--ink-3);
  }
  .lay {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-4);
    align-items: start;
  }
  @media (min-width: 1000px) {
    .lay {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    min-width: 0;
  }
  .gs {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px 16px;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .chips .cl {
    flex: none;
    min-width: 5.5em;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .notiz {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: var(--sp-3);
  }
  .notiz .cl {
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .notiz textarea {
    width: 100%;
    resize: vertical;
    min-height: var(--row-m);
  }
  .notiz .saved {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .chip {
    min-height: var(--tap);
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: 99px;
    background: var(--paper);
    color: var(--ink);
    font: 600 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .chip.usual:not(.on) {
    border-color: var(--ink-2);
    border-style: dashed;
  }
  .blocksize {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }
  .blocksize .inl {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .blocksize .inp {
    width: 5.5em;
  }
  .chip.on {
    border-color: var(--ink);
    background: var(--ink);
    color: var(--paper);
  }
  .gs b {
    font-size: var(--fs-body);
  }
  small,
  .quiet {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .plan {
    margin: 0;
    overflow-wrap: break-word;
    font-size: var(--fs-body);
  }
  .gstar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .gstar :global(svg) {
    color: var(--warn);
  }
  .gstar a {
    display: inline-flex;
    align-items: center;
    color: var(--ink);
    font-weight: 600;
  }
  .cmp {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: var(--fs-small);
  }
  .cmp .cl {
    color: var(--ink-3);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
  }
  .big {
    font: 700 var(--fs-page) var(--font-body);
  }
  .prog {
    height: 10px;
    border-radius: 99px;
    background: var(--paper-2);
    overflow: hidden;
  }
  .prog i {
    display: block;
    height: 100%;
    border-radius: 99px;
    background: var(--accent);
  }
  .days {
    display: flex;
    gap: 6px;
  }
  .days > span {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    color: var(--ink-3);
    font-size: var(--fs-small);
    position: relative;
  }
  .days b {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--paper-2);
    color: var(--ink);
    font-size: var(--fs-small);
  }
  .days b.y {
    background: var(--accent);
    color: var(--paper);
  }
  .days .today b {
    outline: 2px solid var(--ink);
    outline-offset: 1px;
  }
  .goals {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: var(--fs-small);
  }
  .goals li {
    display: flex;
    justify-content: space-between;
    gap: 10px;
  }
  .goals li > :first-child {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .goals .ok {
    color: var(--ok);
    font-weight: 600;
  }
  .nt {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .nt a {
    color: var(--ink);
    text-decoration: none;
  }
  .links {
    justify-content: flex-start;
    gap: 4px 18px;
  }
  .lk {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: 500 var(--fs-small) var(--font-body);
    text-decoration: underline;
    cursor: pointer;
  }
  .vh {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
</style>
