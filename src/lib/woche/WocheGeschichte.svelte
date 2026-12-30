<script>
  /**
   * «Deine Woche als Geschichte» (UX mutiger, Probe 4; Noah 19.12.2026 «1-5a»): the week as about five full-screen pictures,
   * like the year story (src/pages/JahrStory.svelte): the week in three numbers, outdoors (or the days in motion), the trip or the
   * longest activity, what does you good (with how sure), and «What do you take along?» with a goal for next week and the way into
   * «Woche planen». Tap right or left, the arrow keys or a swipe go on and back; Escape or × closes. Opened over the Wochenrückblick
   * (WochenRueckblick.svelte, ?geschichte); the rules are in woche/geschichte.js, every number comes from its one place.
   */
  import { liveQuery } from 'dexie';
  import { X, ChevronLeft, ChevronRight, CalendarCheck } from '@lucide/svelte';
  import { db } from '../db.js';
  import { listTrips } from '../touren/aufraeumen.js'; // «Tourenzahlen gleich»: ohne die zwei Beispiel-Touren, wie Touren und Rückblick
  import { tripFacts } from '../review/rueckblick.js';
  import { projectLines } from '../lernen/chronik.js';
  import { weekFive, weekSums, weekEnd, weekHighs, weekAhead } from '../weekreview.js';
  import { dayDots, usualWeek } from '../weekrhythm.js';
  import { weekStand } from '../home/wochenstand.js';
  import { OUTDOOR_KEY, outdoorOf, withWatch } from '../outdoor.js';
  import { NOTES_KEY, noteOf, putNote } from '../weekmore.js';
  import { hintQuery } from '../abdb.js';
  import { configOf } from '../abfragen.js';
  import { readRueck, rejectedIds } from '../weiss/rueckmeldung.js';
  import { isoWeek, typeKey, shiftDay } from '../training.js';
  import { stepTo } from '../lernen/jahrstory.js';
  import { stravaName } from '../stravanames.js';
  import { rideTimeS, dates } from '../review/fmt.js';
  import { dauerSek } from '../dauer.js';
  import { outdoorDots, tripOfWeek, weekStory, weekOver } from './geschichte.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';

  // data: what the Wochenrückblick has read already (acts, flowActs, log, sessions, the sources of the week calculation)
  let { data, monday, today, onclose } = $props();

  const moreQ = liveQuery(async () => {
    const [trips, debriefs, rides, learnings, outdoor, notes] = await Promise.all([db.trips.toArray(), db.debriefs.toArray(), db.rides.toArray(), db.learnings.toArray(), db.settings.get(OUTDOOR_KEY), db.settings.get(NOTES_KEY)]);
    return { trips: listTrips(trips), debriefs, rides, learnings: learnings.filter((l) => !l.archivedAt), outdoor: outdoorOf(outdoor?.value), notes: notes?.value ?? null };
  });
  const more = $derived($moreQ);

  // the strongest lever of «Zusammenhänge» (the same as the line on Heute), loaded only while the story is open; with how sure it is
  let lever = $state(null);
  $effect(() => {
    let gone = false;
    const sub = hintQuery().subscribe({
      next: async (h) => {
        try {
          const [E, W, A, F, S] = await Promise.all([import('../erkenntnisse.js'), import('../erkenntnisse/words.js'), import('../erkenntnisse/aktiv.js'), import('../flow/ui.svelte.js'), import('../erkenntnisse/serie.js')]);
          const acts = await A.countedActs(db);
          if (gone) return;
          const ownAll = E.ownNumberQuestions(configOf(h.cfg).own);
          const own = E.ownNumberQuestions(ownAll, h.ownOff);
          const series = S.seriesOf({ rows: h.rows, health: h.health, log: h.log, days: E.lastDays(today, E.WINDOW_DAYS + 1), weather: h.weather, events: h.events, outdoor: h.outdoor, own, acts });
          const row = E.leversOf(E.insights(series, today, { own }), 1, rejectedIds(await readRueck(db), 'lever.'))[0];
          const name = (key) => (key.startsWith('act:') ? F.actName(acts.acts.find((a) => a.id === key.slice(4))) : (ownAll.find((q) => `own:${q.id}` === key)?.text ?? ''));
          lever = row ? { line: W.leverLine(t, num, name, row), tip: W.tipOf(t, name, row), level: E.certaintyOf(row) } : null;
        } catch {
          lever = null;
        }
      },
      error: () => (lever = null),
    });
    return () => {
      gone = true;
      sub.unsubscribe();
    };
  });

  const over = $derived(weekOver(monday, today));
  const slides = $derived.by(() => {
    if (!data || !more) return [];
    const upto = weekEnd(monday, today);
    const five = weekFive(data, monday, today);
    const calc = weekSums(data, monday, upto);
    const acts = withWatch(data.acts, data.health);
    const stand = weekStand({ rec: more.outdoor, acts, monday, sunday: upto });
    const od = outdoorDots(more.outdoor, acts, monday, today);
    const facts = tripFacts({ trips: more.trips, debriefs: more.debriefs, rides: more.rides, learnings: more.learnings, today });
    const ahead = weekAhead(data.acts, data.sessions ?? [], monday, over ? null : today, (m) => weekSums(data, m, weekEnd(m, today)).secs, usualWeek(data, monday));
    return weekStory({
      monday,
      five,
      dots: dayDots(calc, monday, today),
      outdoor: od && stand.outdoor ? { dots: od, stand: stand.outdoor } : null,
      trip: tripOfWeek(facts, monday),
      longest: weekHighs(data.acts, monday)?.longest ?? null,
      lever,
      ahead,
      goal: noteOf(more.notes, shiftDay(monday, 7)).goal,
    });
  });

  let i = $state(0);
  const s = $derived(slides[Math.min(i, slides.length - 1)] ?? null);
  const go = (step) => (i = stepTo(i, step, slides.length));
  const close = () => onclose?.();
  const typing = (e) => !!e.target?.closest?.('input, textarea');
  function onkey(e) {
    if (e.key === 'Escape') (e.preventDefault(), close());
    else if (typing(e)) return;
    else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') (e.preventDefault(), go(1));
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') (e.preventDefault(), go(-1));
  }
  // a tap on the left third goes back, anywhere else on; a swipe sideways too (not on buttons, links and the field)
  let x0 = null;
  let swiped = false;
  const onControl = (e) => !!e.target.closest?.('button, a, input, label, textarea, form');
  function down(e) {
    x0 = onControl(e) ? null : e.clientX;
    swiped = false;
  }
  function up(e) {
    if (x0 == null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) {
      swiped = true;
      go(dx < 0 ? 1 : -1);
    }
  }
  function tap(e) {
    if (swiped || onControl(e)) return;
    const r = e.currentTarget.getBoundingClientRect();
    go(e.clientX - r.left < r.width / 3 ? -1 : 1);
  }

  const fmt = (d, o) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', ...o });
  const range = (a, b) => `${fmt(a, { day: 'numeric', month: a.slice(5, 7) === b.slice(5, 7) ? undefined : 'long' })}–${fmt(b, { day: 'numeric', month: 'long' })}`;
  const letter = (d) => fmt(d, { weekday: 'narrow' });
  const big = (sl) => (sl?.kind === 'trip' && sl.lines.length ? projectLines([{ id: sl.id, lines: sl.lines }], 320, 320, 16) : null);
  const SURE = { sure: 'Sure', trend: 'Tendency', few: 'Too little data' };
  const aheadText = (a) =>
    !a ? t('Nothing to go by yet. Next week starts fresh.')
    : a.key === 'calmer' ? t('The load rose three weeks in a row. Next week could be a calmer one.')
    : a.key === 'running' ? (a.usualWeeks ? t('This week is still running. Your usual whole week has about {h} h (middle of the {n} weeks before).', { h: dauerSek(a.usualSecs), n: a.usualWeeks }) : t('This week is still running. Your usual week has about {h} h.', { h: dauerSek(a.usualSecs) }))
    : a.key === 'back' ? t('A quieter week lies behind you. Next week can bring your usual rhythm again, about {h} h.', { h: dauerSek(a.usualSecs) })
    : t('Keep your rhythm: about {h} h, like this week.', { h: dauerSek(a.secs) });

  // «What do you take along?»: one goal for next week, kept where the Wochenrückblick keeps it (My note and my goal)
  let goal = $state(null);
  let kept = $state(false);
  const goalNow = $derived(goal ?? (s?.kind === 'take' ? s.goal : ''));
  async function keep(e) {
    e.preventDefault();
    if (!s || s.kind !== 'take') return;
    const cur = (await db.settings.get(NOTES_KEY))?.value ?? null;
    await db.settings.put({ key: NOTES_KEY, value: putNote(cur, s.next, { goal: goalNow.trim() }) });
    kept = true;
  }

  let el = $state();
  $effect(() => el?.focus());
  // the pictures stand over the whole screen: moved to <body>, so no page part with its own layer (a fold, a sticky head) cuts them off
  function portal(node) {
    document.body.appendChild(node);
    return { destroy: () => node.remove() };
  }
</script>

<svelte:window onkeydown={onkey} />

<div class="story" use:portal role="dialog" aria-modal="true" aria-label={t('Your week as a story')} tabindex="-1" bind:this={el} data-wochengeschichte data-slide={s?.kind}>
  <div class="dashes" aria-hidden="true">
    {#each slides as _, n (n)}<i class:on={n <= i}></i>{/each}
  </div>
  <button type="button" class="close" aria-label={t('Close')} onclick={close} data-wg-close><X size={24} aria-hidden="true" /></button>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="stage" onclick={tap} onpointerdown={down} onpointerup={up}>
    {#if s}
      {#key i}
        <div class="slide {s.kind}" aria-live="polite" aria-label={t('Slide {n} of {k}', { n: i + 1, k: slides.length })} data-wg-slide={s.kind}>
          {#if s.kind === 'cover'}
            <p class="kick">{t('Your week as a story')}</p>
            <h1>{t('Your week')}</h1>
            <p class="lead num">{t('Wk {n}', { n: isoWeek(s.monday) })} · {range(s.monday, s.sunday)}</p>
            {#if s.n || s.km || s.hours}
              <ul class="three">
                <li data-wg-num="hours"><b class="num">{dauerSek(s.hours)}</b><small>{t('Hours|five')}</small></li>
                <li data-wg-num="km"><b class="num">{num(s.km)}</b><small>{t('km on the bike|story')}</small></li>
                <li data-wg-num="n"><b class="num">{num(s.n)}</b><small>{t('Sessions')}</small></li>
              </ul>
            {:else}
              <p class="lead">{t('A quiet week. That belongs to it too.')}</p>
            {/if}
            <p class="hint">{t('Tap or swipe to go on.')}</p>
          {:else if s.kind === 'days'}
            <p class="kick">{s.what === 'outdoor' ? t('Outdoors') : t('In motion|story')}</p>
            <p class="big num">{t('{n} of {m}|story', { n: s.n, m: s.of })}</p>
            <ol class="dots" aria-hidden="true">
              {#each s.dots as d (d.day)}<li class:on={d.on} class:fut={d.future} class:out={d.out}><i></i><span>{letter(d.day)}</span></li>{/each}
            </ol>
            <p class="lead">{s.what === 'outdoor' ? tn(s.of, 'Outdoors on {n} of {m} day', 'Outdoors on {n} of {m} days', { n: s.n, m: s.of }) : tn(s.of, 'Active on {n} of {m} day.', 'Active on {n} of {m} days.', { n: s.n, m: s.of })}</p>
          {:else if s.kind === 'trip'}
            {@const m = big(s)}
            <p class="kick">{t('Your trip this week')}</p>
            {#if m}<svg class="route" viewBox="0 0 {m.w} {m.h}" aria-hidden="true">{#each m.paths as p (p.id)}<path d={p.d} />{/each}</svg>{/if}
            <h2>{s.title}</h2>
            <p class="lead num">{dates(s.start, s.end)}{#if s.km}{' '}· {num(s.km)} km{/if}</p>
            {#if s.href}<a class="lnk" href={s.href} onclick={close}>{t('Open the trip')}</a>{/if}
          {:else if s.kind === 'act'}
            <p class="kick">{t('Longest activity')}</p>
            <h2>{stravaName(s.name) || t(typeKey(s.type))}</h2>
            <p class="big num">{rideTimeS(s.secs)}</p>
            {#if s.km}<p class="lead num">{num(s.km)} km</p>{/if}
            <a class="lnk" href="#/flow/training/a/{encodeURIComponent(s.id)}" onclick={close}>{t('Open the activity')}</a>
          {:else if s.kind === 'good'}
            <p class="kick">{t('What does you good')}</p>
            <h2>{s.line}</h2>
            <p class="lead">{s.tip}</p>
            <p class="sure" data-wg-sure={s.level}><i aria-hidden="true"></i>{t(SURE[s.level] ?? SURE.few)} · {t('from your last 90 days')}</p>
            <a class="lnk" href="#/me/insights" onclick={close}>{t('What goes together')}</a>
          {:else}
            <h2>{t('What do you take along?')}</h2>
            <p class="lead">{aheadText(s.ahead)}</p>
            <form class="goalform" onsubmit={keep}>
              <label for="wg-goal">{t('One goal for week {kw}', { kw: isoWeek(s.next) })}</label>
              <div class="row">
                <input id="wg-goal" type="text" maxlength="120" value={goalNow} oninput={(e) => ((goal = e.currentTarget.value), (kept = false))} placeholder={t('e.g. two rides outside')} data-wg-goal />
                <button type="submit" class="keep" disabled={!goalNow.trim()} data-wg-keep>{t('Keep|goal')}</button>
              </div>
              {#if kept}<p class="ok" role="status" data-wg-kept>{t('Kept. It waits in the review of week {kw}.', { kw: isoWeek(s.next) })}</p>{/if}
            </form>
            <a class="btn-story" href="#/week" onclick={close} data-wg-plan><CalendarCheck size={16} aria-hidden="true" />{t('Plan next week')}</a>
            <button type="button" class="lnk q" onclick={close} data-wg-review>{t('Back to the review')}</button>
          {/if}
        </div>
      {/key}
    {/if}
  </div>
  <div class="nav">
    <button type="button" class="nb" aria-label={t('Back')} disabled={i <= 0} onclick={() => go(-1)}><ChevronLeft size={24} aria-hidden="true" /></button>
    <span class="num">{slides.length ? `${i + 1} / ${slides.length}` : '…'}</span>
    <button type="button" class="nb" aria-label={t('Next|story')} disabled={i >= slides.length - 1} onclick={() => go(1)} data-wg-next><ChevronRight size={24} aria-hidden="true" /></button>
  </div>
</div>

<style>
  .story {
    position: fixed;
    inset: 0;
    z-index: 1000;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    background: var(--ink);
    color: var(--paper);
    outline: none;
    overflow: hidden;
    user-select: none;
  }
  .dashes {
    display: flex;
    gap: 4px;
    padding: max(10px, env(safe-area-inset-top)) 64px 0 14px;
  }
  .dashes i {
    flex: 1 1 0;
    height: 3px;
    border-radius: 2px;
    background: color-mix(in srgb, var(--paper) 28%, transparent);
  }
  .dashes i.on {
    background: var(--paper);
  }
  .close {
    position: absolute;
    top: max(2px, env(safe-area-inset-top));
    right: 8px;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .stage {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    place-items: center;
    cursor: pointer;
    touch-action: pan-y;
    overflow-y: auto;
  }
  .slide {
    width: min(560px, 100%);
    box-sizing: border-box;
    padding: 24px 20px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 14px;
    text-align: center;
    animation: fade 0.35s ease;
  }
  @keyframes fade {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .slide {
      animation: none;
    }
  }
  h1 {
    margin: 0;
    font: 700 var(--fs-display) / 1.1 var(--font-body);
  }
  h2 {
    margin: 0;
    font: 700 var(--fs-page) / 1.2 var(--font-body);
    overflow-wrap: break-word;
  }
  .kick,
  .hint {
    margin: 0;
    opacity: 0.7;
    font-size: var(--fs-small);
  }
  .kick {
    font-weight: 600;
  }
  .lead {
    margin: 0;
    font-size: var(--fs-sub);
    opacity: 0.9;
  }
  .big {
    margin: 0;
    font: 700 var(--fs-display) / 1 var(--font-body);
  }
  .three {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    width: 100%;
    margin: 6px 0 0;
    padding: 0;
    list-style: none;
  }
  .three li {
    display: grid;
    gap: 4px;
    padding: 12px 6px;
    border-radius: var(--radius-card);
    background: color-mix(in srgb, var(--paper) 10%, transparent);
  }
  .three b {
    font: 700 var(--fs-section) / 1.1 var(--font-body);
  }
  .three small {
    font-size: var(--fs-small);
    opacity: 0.8;
  }
  .dots {
    display: flex;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .dots li {
    display: grid;
    justify-items: center;
    gap: 6px;
    font-size: var(--fs-small);
    opacity: 0.85;
  }
  .dots i {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 2px solid color-mix(in srgb, var(--paper) 45%, transparent);
  }
  .dots .on i {
    border-color: var(--accent-soft);
    background: var(--accent-soft);
  }
  .dots .fut i,
  .dots .out i {
    border-style: dashed;
    opacity: 0.5;
  }
  .route {
    width: min(70vw, 36vh, 360px);
    height: auto;
  }
  .route path {
    fill: none;
    stroke: var(--accent-soft);
    stroke-width: 4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .sure {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 4px 12px;
    border: 1px solid color-mix(in srgb, var(--paper) 40%, transparent);
    border-radius: 999px;
    font-size: var(--fs-small);
  }
  .sure i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: color-mix(in srgb, var(--paper) 50%, transparent);
  }
  .sure[data-wg-sure='sure'] i {
    background: var(--accent-soft);
  }
  .sure[data-wg-sure='trend'] i {
    background: var(--warn);
  }
  .lnk {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 12px;
    border: 0;
    background: transparent;
    color: inherit;
    font: 600 var(--fs-small) var(--font-body);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .goalform {
    display: grid;
    gap: 8px;
    width: 100%;
    text-align: left;
    user-select: text;
  }
  .goalform label {
    font-size: var(--fs-small);
    opacity: 0.85;
  }
  .row {
    display: flex;
    gap: 8px;
  }
  .row input {
    flex: 1 1 auto;
    min-width: 0;
    min-height: var(--tap);
    padding: 0 12px;
    border: 1px solid color-mix(in srgb, var(--paper) 45%, transparent);
    border-radius: 12px;
    background: color-mix(in srgb, var(--paper) 8%, transparent);
    color: inherit;
    font: inherit;
  }
  .keep {
    min-height: var(--tap);
    padding: 0 16px;
    border: 1px solid var(--paper);
    border-radius: 12px;
    background: transparent;
    color: inherit;
    font: 600 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .keep:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .ok {
    margin: 0;
    font-size: var(--fs-small);
  }
  .btn-story {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap-m);
    padding: 0 22px;
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font-weight: 600;
    text-decoration: none;
  }
  .nav {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 18px;
    padding: 6px 0 max(10px, env(safe-area-inset-bottom));
    font-size: var(--fs-small);
    opacity: 0.85;
  }
  .nb {
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    border: 0;
    border-radius: 999px;
    background: color-mix(in srgb, var(--paper) 12%, transparent);
    color: inherit;
    cursor: pointer;
  }
  .nb:disabled {
    opacity: 0.3;
    cursor: default;
  }
</style>
