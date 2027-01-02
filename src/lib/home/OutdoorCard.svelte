<script>
  /**
   * «Draussen» (Noah 21.11.2026, Thread «Challenges in den Vordergrund stellen»): the card for a challenge with a daily
   * goal in minutes («60 minutes outdoors every day until 31.12.2026»), on top of Heute under the habits. Shows today's
   * minutes against the goal, adds minutes by hand (+15, +30, +60 or your own, Undo), counts Strava outdoor activities
   * by itself, and shows every day of the challenge as a dot. From 16:00 an open day gets a stronger frame and, with a
   * home place, the sunset and the latest start that still fits. Without a challenge one quiet line offers it
   * («Not now» asks again after 30 days). Everything is changeable: goal, days, name, end and delete (with Undo).
   * The record is the setting `outdoor` (src/lib/outdoor.js).
   */
  import { liveQuery } from 'dexie';
  import { TreePine, Pencil, Check, Bell, BellOff, Compass, Sprout } from '@lucide/svelte';
  import { db } from '../db.js';
  import { HOME_PLACE } from '../know.js';
  import { putSetting } from '../flowdb.js';
  import { toast } from '../flow/ui.svelte.js';
  import MinInput from '../flow/MinInput.svelte';
  import DateInput from '../ui/DateInput.svelte';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { keepTyped } from '../ui/keeptyped.js';
  import { backClose } from '../ui/backclose.js';
  import { PUSH_KEY } from '../push/schedule.js';
  import { setOutdoorRemind, outdoorRemindOn } from '../outdoorpush.js';
  import { resyncPhone } from '../ruhig/store.js';
  import { OUTDOOR_KEY, OVER_LINE_DAYS, REMIND_AT, okHm, CHIPS, DEFAULT_GOAL_MIN, MAX_GOAL_MIN, outdoorOf, startOutdoor, standing, addMin, undoMin, missingMin, untickMin, allMin, lightLine, offerOpen, hm, clearLight } from '../outdoor.js';
  import { addDays, daysBetween } from '../flow.js';
import { yearReady } from '../outdoor-year.js'; // «Dein Draussen-Jahr»: the look back on the last day and after (the window loads when it is opened)
  import KursZeile from '../ui/KursZeile.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { challengeKurs, challengeForecast, challengeEnd } from '../kurs.js';
  import { t, tn, locale } from '../i18n.svelte.js';
  import { outdoorActs } from '../outdoorquelle.js';
  import { heute } from './heute/kontext.js';
  import OutdoorOffer from '../remindlearn/OutdoorOffer.svelte'; // Lern-Paket Stufe 3: the reminder learns when you go out

  /** `offerLine` false (Aktiv): only a running challenge is shown there, the offer stays on Heute.
   *  `fold` (Aktiv, Impeccable 29.12.2026): the look back (dots, days reached, «A little behind») and the reminder stand behind one closed line.
   *  `noOffer` (Challenges «Läuft jetzt»): no offer line while nothing runs.
   *  `offerOnly` (Challenges, Noah «jetzt» 11.12.2026): only the quiet offer line, flat, inside the card «Neue Challenge»; a running challenge shows in «Läuft jetzt».
   *  `runOnly` (Challenges «Läuft jetzt», Noah «1a» 01.01.2027): nothing for a challenge that is over; it stands under «Vorbei».
   *  A challenge that is over is ONE line on Heute and Aktiv for 7 days (`OVER_LINE_DAYS`), then it is gone from there; nobody closes it. */
  let { today, offerLine = true, offerOnly = false, noOffer = false, fold = false, runOnly = false } = $props();

  const q = $derived(
    liveQuery(async () => {
      const [set, place, push] = await Promise.all([db.settings.get(OUTDOOR_KEY), db.settings.get(HOME_PLACE), db.settings.get(PUSH_KEY)]);
      const rec = outdoorOf(set?.value);
      const from = rec?.from ?? today;
      const acts = rec?.from ? await outdoorActs(db, from, rec.until) : [];
      return { rec, acts, place: place?.value ?? null, remind: outdoorRemindOn(push?.value) };
    }),
  );
  const d = $derived($q);
  const rec = $derived(d?.rec ?? null);
  const live = $derived(rec?.from && !rec.closed && !rec.stopped ? rec : null);
  const st = $derived(live ? standing(live, d.acts, today) : null);
  // where today's minutes come from (the watch counts since Noah 29.11.2026 «1a»): shown when Strava or the watch brought some
  const fromLine = $derived.by(() => {
    const x = st?.today;
    if (!x || !(x.strava > 0 || x.watch > 0)) return '';
    const p = [];
    if (x.strava > 0) p.push(t('{n} min from Strava', { n: x.strava }));
    if (x.watch > 0) p.push(t('{n} min from the watch', { n: x.watch }));
    if (x.hand > 0) p.push(t('{n} min from you', { n: x.hand }));
    return t('of that {parts}', { parts: p.join(', ') });
  });
  const sheetId = offerOnly ? 'oc-sh-offer' : 'oc-sh'; // two cards on the page Challenges, two windows: one id each
  const offer = $derived(!!d && !live && offerOpen(rec, today));
  const name = $derived(!live ? '' : live.name === 'Outdoors' ? t('Outdoors') : live.name);
  const over = $derived(st?.phase === 'over');
  const overLine = $derived(over && !runOnly && daysBetween(live.until, today) <= OVER_LINE_DAYS);
  const hideOver = $derived(over && !overLine);
  // «Jede Sache nur einmal» (Noah 07.12.2026): on Heute the minutes of today, the day «n of N» and the days in a row stand in the line of the card «Für heute» (with +30 min);
  // this card then keeps the course (dots, days reached, the verdict) and the ways to add minutes. Other pages that show this card keep every line.
  const hh = heute();
  const lean = $derived(!!hh?.draussenInZeile && st?.phase === 'running');
  const folded = $derived(fold && st?.phase === 'running');
  const late = $derived(st?.phase === 'running' && !st.today.done && new Date().getHours() >= 16);
  const light = $derived(st?.phase === 'running' && d.place ? lightLine(d.place, today, st.today.left) : null);
  const totalMin = $derived(live && over ? allMin(live, d.acts, today) : 0);
  // «Auf Kurs?» (Noah 29.11.2026 «3a», changed 06.12.2026 «Weiter»): «On course» only when the forecast reaches all days; before the forecast exists, while today can still be reached.
  const yearOk = $derived(!!live && yearReady(live, today));
  const kurs = $derived(st ? challengeKurs(st, new Date().getHours() * 60 + new Date().getMinutes()) : null);
  const forecast = $derived(st ? challengeForecast(st) : null);
  const ended = $derived(st ? challengeEnd(st) : null); // «Ziel erreicht» (Noah 29.11.2026 «5a»): when the time is over; never a verdict about days
  const kursText = $derived(!kurs ? '' : kurs.state === 'done' ? t('Today is reached.') : kurs.state === 'ok' ? t('{n} min are still missing today. The day counts if you get there.', { n: kurs.left }) : kurs.pace ? t('{n} min are still missing today. Every day that counts helps.', { n: kurs.left }) : t('{n} min are missing today, more than the day has left. Tomorrow is a new day.', { n: kurs.left }));
  const kursSmall = $derived(forecast ? t('If it goes on like this, it will be about {n} of {total} days on {day}.', { n: forecast.projected, total: forecast.total, day: new Date(`${live.until}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }) }) : '');

  const remindOn = $derived(!!d?.remind);
  // with the phone reminder on, the phone gets its new list (the day that is reached sends no reminder)
  const save = async (v) => {
    await putSetting(db, OUTDOOR_KEY, v);
    if (remindOn) resyncPhone();
  };
  let remindMsg = $state('');
  const WHY = {
    unsupported: 'This browser cannot get reminders. On the phone it works in Chrome.',
    denied: 'Your browser blocks notifications.',
    not_set_up: 'The server is not set up for this yet.',
    storage_not_set_up: 'The server is not set up for this yet.',
  };
  async function remind(on) {
    remindMsg = '';
    const r = await setOutdoorRemind(on);
    if (!r.ok) remindMsg = t(WHY[r.code] ?? 'The server could not be reached. Try again later.');
    else if (on) toast(t('The reminder comes every day at {time}.', { time: live?.remindAt ?? REMIND_AT }));
  }
  let kick = $state(0);
  async function add(n) {
    kick++;
    const next = addMin(live, today, n);
    if (next === live) return;
    await save(next);
    toast(t('+{n} min added for today.', { n }), () => save(undoMin(next, today)));
  }
  // «Tick off» (Noah 22.11.2026 «a», like the habit cards): the goal of today is reached in one tap; a second tap takes it back
  const ticked = $derived(!!st?.today.done);
  const canTick = $derived(st?.phase === 'running' && (!ticked || st.today.hand > 0));
  async function tick() {
    const before = live;
    const next = ticked ? untickMin(live, d.acts, today) : addMin(live, today, missingMin(live, d.acts, today));
    if (next === live) return;
    kick++;
    await save(next);
    toast(ticked ? t('Taken back.') : t('Done for today: {name}.', { name }), () => save(before));
  }
  async function fullGoal() {
    const before = live;
    await save(clearLight(live, today));
    toast(t('The full goal counts again.'), () => save(before));
  }
  const notNow = () => save({ ...(rec ?? {}), no: today });

  /* the window: start and change */
  let dialog = $state();
  let open = $state(false);
  let goal = $state(DEFAULT_GOAL_MIN);
  let from = $state('');
  let until = $state('');
  let nm = $state('');
  let at = $state(REMIND_AT);
  // «Remind me» is offered when the challenge starts (Noah 03.12.2026 «1-5a»); it is only a switch, the phone asks once for permission
  let remindNew = $state(true);
  let bad = $state('');
  // «Dein Draussen-Jahr» (Noah «5.1» 06.12.2026): the look back; its suggestion opens this window with the goal and 30 days filled in
  let YearC = $state(null);
  let yearOpen = $state(false);
  async function openYear() {
    YearC ??= (await import('./OutdoorYear.svelte')).default;
    yearOpen = true;
  }
  let fresh = $state(false); // the next challenge replaces the one that is over (its days and minutes by hand start again)
  function openSheet() {
    goal = live?.goalMin ?? DEFAULT_GOAL_MIN;
    from = live?.from ?? today;
    until = live?.until ?? `${today.slice(0, 4)}-12-31`;
    nm = live ? (live.name === 'Outdoors' ? '' : live.name) : '';
    at = live?.remindAt ?? REMIND_AT;
    remindNew = true;
    bad = '';
    fresh = false;
    open = true;
  }
  function openNext(goalMin, span) {
    openSheet();
    goal = goalMin;
    from = span.from;
    until = span.until;
    fresh = true;
  }
  $effect(() => {
    if (open && dialog && !dialog.open) dialog.showModal();
    if (!open && dialog?.open) dialog.close();
  });
  async function submit(e) {
    e.preventDefault();
    const g = Math.round(Number(goal));
    if (!(g >= 1 && g <= MAX_GOAL_MIN)) return (bad = t('Whole minutes from 1 to {n}.', { n: MAX_GOAL_MIN }));
    if (!from || !until || until < from) return (bad = t('The last day comes after the first day.'));
    if (!okHm(at)) return (bad = t('Enter the time like 16:00.'));
    const isNew = !live;
    const base = live && !fresh ? { ...live } : startOutdoor({ today, from, until, goalMin: g });
    await save(outdoorOf({ ...base, name: nm.trim() || 'Outdoors', goalMin: g, from, until, remindAt: at, stopped: false, closed: false }));
    open = false;
    if (isNew && remindNew) await remind(true);
  }
  async function stop() {
    const before = rec;
    await save({ ...live, stopped: true, no: today });
    open = false;
    toast(t('Challenge ended. You find it under Challenges › Over.'), () => save(before));
  }
  async function remove() {
    const before = rec;
    const a = await askDelete({ title: t('Delete the challenge «{name}»?', { name }), text: t('All minutes you added by hand are deleted with it. Strava stays as it is.'), label: t('Delete') });
    if (a !== 'delete') return;
    open = false;
    await deleteWithUndo({ run: async () => (await save({ no: today }), before), undo: (b) => save(b), text: t('Challenge «{name}» deleted.', { name }), name });
  }
  const dayWord = (x) => new Date(`${x}T12:00:00Z`).getUTCDate() + '.';
  const hmText = (min) => {
    const { h, m } = hm(min);
    return h && m ? t('{h} h {m} min', { h, m }) : h ? t('{h} h|duration', { h }) : t('{m} min', { m });
  };
</script>

{#if live && st && !offerOnly && overLine}
  <!-- «Vorbei» (Noah «1a» 01.01.2027): one line for 7 days, then only under Challenges › Over; «Schliessen» is not needed any more -->
  <section class="oc ol" aria-labelledby="oc-h" data-outdoor-card data-outdoor-over-line>
    <span class="mi" aria-hidden="true"><TreePine size={20} /></span>
    <span class="mt">
      <span id="oc-h" class="hd">{name}{' '}<span class="no">· {ended?.all ? t('Goal reached') : t('over')}</span></span>
      <span class="now" data-outdoor-over>{t('{n} of {total} days reached', { n: st.doneN, total: st.total })} · {hmText(totalMin)}</span>
    </span>
    <button type="button" class="btn sm hi" onclick={openYear} data-outdoor-year-open><Sprout size={16} aria-hidden="true" />{t('Your outdoor year')}</button>
  </section>
{:else if live && st && !offerOnly && !hideOver}
  <section class="oc" class:late class:done={st.today.done} aria-labelledby="oc-h" data-outdoor-card>
    <span class="mi" aria-hidden="true"><TreePine size={20} /></span>
    <span class="mt">
      <span id="oc-h" class="hd">
        {name}
        {#if st.phase === 'running'}{#if !lean}<span class="no">· {t('Day {n} of {total}', { n: st.dayNo, total: st.total })}</span>{/if}
        {:else if st.phase === 'soon'}<span class="no">· {t('starts on {day}', { day: new Date(`${live.from}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }) })}</span>
        {/if}
      </span>
      {#if st.phase === 'running'}
        {#if !lean}
          <span class="now" data-outdoor-now>
            {#if st.today.done}<Check size={16} strokeWidth={2.5} aria-hidden="true" /> {t('Done today: {min} of {goal} min', { min: st.today.total, goal: st.today.goal })}
            {:else}<b>{t('{min} of {goal} min today', { min: st.today.total, goal: st.today.goal })}</b> <span class="nw">· {t('{n} min to go', { n: st.today.left })}</span>{/if}
          </span>
          {#if fromLine}<small data-outdoor-strava>{fromLine}</small>{/if}
        {/if}
        {#if st.today.light}<small data-outdoor-light>{t('Today {n} min are enough.', { n: st.today.goal })} <button type="button" class="btn btn-link sm" onclick={fullGoal} data-outdoor-light-off>{t('Full goal again')}</button></small>{/if}
      {/if}
    </span>
    <button type="button" class="pen" aria-label={t('Change the challenge')} title={t('Change the challenge')} onclick={openSheet} data-outdoor-change><Pencil size={16} aria-hidden="true" /></button>

    {#if st.phase === 'running'}
      {#if !lean}<span class="bar" role="img" aria-label={t('{min} of {goal} min today', { min: st.today.total, goal: st.today.goal })}><i style:width="{Math.min(100, Math.round((st.today.total / st.today.goal) * 100))}%"></i></span>{/if}
      {#if canTick}
        <button type="button" class="btn tick" class:hi={!ticked} aria-pressed={ticked} onclick={tick} data-outdoor-tick><Check size={16} aria-hidden="true" />{ticked ? t('Ticked · take back') : t('Tick off|habit')}</button>
      {/if}
      <span class="adds">
        {#each CHIPS as n (n)}<button type="button" class="btn sm" onclick={() => add(n)} data-outdoor-add={n}>{t('+{n} min', { n })}</button>{/each}
      </span>
      {#key kick}<MinInput value={null} chips={CHIPS} onset={add} id="outdoor-min" />{/key}
      {#if light}
        <small class="lt" data-outdoor-light>{#if light.latest}{t('The sun sets at {set}. Start by {latest} and the light is enough for the rest.', { set: light.set, latest: light.latest })}{:else}{t('The sun sets at {set}.', { set: light.set })}{/if}</small>
      {/if}
      {#if offerLine && !st.today.done}
        <a class="btn btn-link sm ot" href="#/trips/dreams" data-outdoor-tips><Compass size={14} aria-hidden="true" />{t('Trip tips for your time')}</a>
      {/if}
    {/if}

    {#snippet verlauf()}
    <span class="dots" role="img" aria-label={t('{ok} of {past} days reached', { ok: st.doneN, past: st.doneN + st.missed })}>
      {#each st.days as g (g.day)}<i class={g.state} title={g.state === 'todo' ? dayWord(g.day) : `${dayWord(g.day)} · ${t('{n} min', { n: g.min ?? 0 })}`}></i>{/each}
    </span>
    <small class="sum">
      {t('{ok} of {past} days reached', { ok: st.doneN, past: st.doneN + st.missed })}{#if st.streak > 1 && !lean}{' · '}{tn(st.streak, '{n} day in a row', '{n} days in a row')}{/if} · {t('until {day}', { day: new Date(`${live.until}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) })}
    </small>
    {#if kurs}<KursZeile state={kurs.state} text={lean ? '' : kursText} small={kursSmall} data-outdoor-kurs />{/if}
    {/snippet}
    {#snippet erinnerung()}
    {#if st.phase === 'running' || st.phase === 'soon'}
      <span class="rem" data-outdoor-remind>
        {#if remindOn}
          <small><Bell size={14} aria-hidden="true" /> {t('Reminder on the phone every day at {time}', { time: live.remindAt })}</small>
          <button type="button" class="btn btn-link sm" onclick={() => remind(false)} data-outdoor-remind-off><BellOff size={14} aria-hidden="true" />{t('Switch off')}</button>
        {:else}
          <button type="button" class="btn sm" onclick={() => remind(true)} data-outdoor-remind-on><Bell size={16} aria-hidden="true" />{t('Remind me on the phone every day at {time}', { time: live.remindAt })}</button>
        {/if}
        {#if remindMsg}<small class="bad" role="alert">{remindMsg}</small>{/if}
        {#if st.phase === 'running'}<OutdoorOffer {live} acts={d.acts} {today} save={save} />{/if}
      </span>
    {/if}
    {/snippet}
    {#if folded}
      <!-- Impeccable Aktiv (Noah «1-5a» 29.12.2026, F1): on Aktiv the card shows what you do now; the look back and the reminder sit behind one closed line -->
      <details class="fold" data-outdoor-fold>
        <KlappZeile>{t('History and reminder')}</KlappZeile>
        <div class="foldin">
          {@render verlauf()}
          {@render erinnerung()}
        </div>
      </details>
    {:else}
      {@render verlauf()}
      {@render erinnerung()}
    {/if}
    {#if yearOk}
      <span class="adds">
        <button type="button" class="btn sm hi" onclick={openYear} data-outdoor-year-open><Sprout size={16} aria-hidden="true" />{t('Your outdoor year')}</button>
      </span>
    {/if}
  </section>
{:else if offer && offerLine && !noOffer}
  <section class="none" class:flat={offerOnly} data-outdoor-offer>
    <p>{t('Start a challenge with a daily goal? For example 60 minutes outdoors every day, counted by Strava, your watch and by you.')}</p>
    <span class="adds">
      <button type="button" class="btn hi sm" onclick={openSheet} data-outdoor-start><TreePine size={16} aria-hidden="true" />{t('Start')}</button>
      <button type="button" class="btn sm" onclick={notNow}>{t('Not now')}</button>
    </span>
  </section>
{/if}

{#if yearOpen && YearC && live}<YearC rec={live} {today} onclose={() => (yearOpen = false)} onnext={openNext} />{/if}

{#if !offerOnly || open}
<dialog use:keepTyped={'outdoor'} class="sheet oc-sheet" bind:this={dialog} use:backClose onclose={() => (open = false)} aria-labelledby={sheetId}>
  <form onsubmit={submit}>
    <h2 id={sheetId} class="title">{live ? t('Your challenge') : t('Start a challenge')}</h2>
    <p class="muted">{t('Every day with enough minutes outdoors counts. Voluntary, changeable any time.')}</p>
    <label><span class="lbl">{t('Name')}</span><input class="inp" type="text" maxlength="40" placeholder={t('Outdoors')} bind:value={nm} /></label>
    <label><span class="lbl">{t('Minutes per day|challenge')}</span><input class="inp num" type="text" inputmode="numeric" bind:value={goal} /></label>
    <div class="two">
      <label><span class="lbl">{t('First day')}</span><DateInput bind:value={from} /></label>
      <label><span class="lbl">{t('Last day')}</span><DateInput bind:value={until} min={from} /></label>
    </div>
    <label><span class="lbl">{t('Reminder time on the phone')}</span><input class="inp" type="time" bind:value={at} data-outdoor-at /></label>
    {#if !live}<label class="chk"><input type="checkbox" bind:checked={remindNew} data-outdoor-remind-new /> {t('Remind me on the phone every day at this time (you can switch it off any time)')}</label>{/if}
    <p class="how">{t('Counts by itself: walking, hiking, running, a ride that is not on the trainer, skiing from Strava, and the same workouts of your watch that Strava does not have. Everything else you add with +15, +30, +60 or your own minutes.')}</p>
    {#if bad}<p class="bad" role="alert">{bad}</p>{/if}
    <div class="acts">
      <button type="submit" class="btn hi">{live ? t('Save') : t('Start')}</button>
      {#if live}<button type="button" class="btn" onclick={stop}>{t('End the challenge')}</button><button type="button" class="btn" onclick={remove}>{t('Delete')}</button>{/if}
      <button type="button" class="btn btn-link" onclick={() => (open = false)}>{t('Cancel')}</button>
    </div>
  </form>
</dialog>
{/if}

<style>
  .oc {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 14px;
    padding: 12px 16px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    color: var(--ink);
    min-width: 0;
  }
  .oc.ol {
    gap: 8px 12px;
  }
  /* a phone is narrow: the name and the numbers keep a readable width, the button goes under them (one short card, not a tall strip) */
  .oc.ol .mt {
    flex: 1 1 11rem;
  }
  .oc.ol .now {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .oc.late {
    border-color: var(--hi);
    box-shadow: 0 0 0 2px var(--hi-soft);
  }
  .oc.done {
    border-color: var(--accent);
  }
  .mi {
    flex: none;
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 10px;
    background: var(--accent);
    color: var(--paper);
  }
  .mt {
    flex: 1 1 0;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .hd {
    font: 650 var(--fs-body)/1.25 var(--font-body);
  }
  .no {
    color: var(--ink-3);
    font-weight: 500;
    white-space: nowrap; /* «Tag 38 von 40» breaks as one piece, not between «Tag» and «38» (Impeccable Aktiv, F1) */
  }
  .nw {
    white-space: nowrap;
  }
  /* 320 px (Noah «1-5a» 05.12.2026, impeccable Heute, Frage 5a): one running text, not a flex row that tore «0 von 60 · noch … Min heute» into columns */
  .now {
    display: block;
    font-size: var(--fs-body);
  }
  .now :global(svg) {
    display: inline-block;
    vertical-align: -3px;
    margin-right: 4px;
  }
  .mt small,
  .lt,
  .sum {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .pen {
    flex: none;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -6px -6px -6px 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .bar {
    flex: 1 1 100%;
    height: 12px;
    border-radius: 999px;
    background: var(--paper-2);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--accent);
  }
  .adds {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .lt,
  .sum {
    flex: 1 1 100%;
  }
  .ot {
    flex: 1 1 100%;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    justify-content: flex-start;
  }
  .fold {
    flex: 1 1 100%;
    min-width: 0;
  }
  .foldin {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 14px;
    padding-bottom: 4px;
  }
  .rem {
    flex: 1 1 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
  }
  .rem small {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .rem .bad {
    flex: 1 1 100%;
    color: var(--bad);
  }
  .dots {
    flex: 1 1 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .dots i {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--paper-2);
    border: 1px solid var(--line);
  }
  .dots i.ok {
    background: var(--accent);
    border-color: var(--accent);
  }
  /* a day that did not reach the goal is a plain empty circle, never red (Noah «1b» 01.01.2027, Impeccable Aktiv 2, F1): the app never passes a verdict on days */
  .dots i.miss {
    background: var(--paper-2);
    border-color: var(--line);
  }
  .dots i.today {
    border: 2px solid var(--hi);
    background: var(--paper);
  }
  .none {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
    padding: 12px 16px;
    border: 1px dashed var(--line-strong);
    border-radius: var(--radius-card);
    color: var(--ink-2);
    background: var(--paper);
  }
  .none.flat {
    padding: 0;
    border: 0;
    background: none;
  }
  .none p {
    flex: 1 1 16rem;
    margin: 0;
    font-size: var(--fs-small);
  }
  form {
    display: grid;
    gap: 12px;
  }
  h2,
  p {
    margin: 0;
  }
  label {
    display: grid;
    gap: 4px;
  }
  .chk {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .two {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .how {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .bad {
    color: var(--bad);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
</style>
