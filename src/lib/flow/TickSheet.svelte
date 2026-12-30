<script>
  import { backClose } from '../ui/backclose.js'; // Regeln der App (14.10.2026): back closes this window first
  /**
   * v0.51.0 «Im Flow»: the sheet of a long press on an activity, only when needed: where (Yoga
   * Studio / Zuhause), how many (Liegestütze +10 / +20 / own number), how long (optional), a commute,
   * or straight into the countdown.
   * Noah 20.10.2026 «4a»: «Hide tile» pauses the activity (it leaves «Heute abhaken», the history stays),
   * with «Undo»; it comes back under Aktiv › Aktivitäten (tap it, «Pause or delete» › «Resume»).
   * «Gestern nachtragen» (Noah 21.11.2026 «bitte hiermit fortfahren»): «When» above the rest: today, yesterday, the day before
   * or any earlier day (date field, up to a year back), and an optional time. The entry counts on that day.
   */
  import { untrack } from 'svelte';
  import Seg from '../ui/Seg.svelte';
  import MinInput from './MinInput.svelte';
  import { Timer, Bike, X, Check, EyeOff } from '@lucide/svelte';
  import { db } from '../db.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { ui, tickWith, tickMany, openTimer, actName, goalName, clockState, dayWord } from './ui.svelte.js';
  import { t, tn, locale } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { quickDays, pickedDay, momentOf, BACK_MAX } from './nachtragen.js';
  import { addDays } from '../flow.js';
  import { lastSeven } from '../home/habits.js';
  import { wd } from './words.js';
  import { streaks } from '../flowmed.js';
  import { MAX_NOTE } from './notiztext.js';

  const MIN_BUTTONS = [15, 30, 45, 60];
  // `log`: the ticks of Aktiv, for the week circles (Noah 05.12.2026 «1a»: the own rows with the circles left Heute, the circles show here)
  let { st = null, log = [] } = $props();
  let dlg = $state();
  let sub = $state(null);
  let amount = $state(null);
  let own = $state('');
  let min = $state(null);
  let note = $state(''); // «Notiz zu jedem Haken» (Noah 23.12.2026 «1d»): written with the tick
  let today = $state(localDay());
  let whenKey = $state(localDay()); // a quick day (YYYY-MM-DD) or 'other'
  let otherDay = $state('');
  let time = $state('');
  let multi = $state(false); // «Mehrere Tage in einem Rutsch»: the day buttons become switches
  let picks = $state([]); // the keys switched on in that mode: quick days and 'other'

  const a = $derived(st?.act ?? null);
  const week = $derived(a ? lastSeven(new Set(log.filter((e) => e.actId === a.id && e.day).map((e) => e.day)), today, addDays) : []);
  const row = $derived(a ? streaks(log, a.id, today).now : 0);
  $effect(() => {
    if (st && dlg && !dlg.open) {
      sub = st.goals.length > 1 ? st.openSub : null;
      amount = st.act.perTap;
      own = '';
      min = null;
      note = '';
      today = localDay();
      // «Gestern nichts abgehakt? Nachtragen» opens the window with the day already chosen
      const pre = untrack(() => ui.tickDay);
      ui.tickDay = null;
      whenKey = pre && quickDays(today).includes(pre) ? pre : today;
      otherDay = '';
      time = '';
      multi = false;
      picks = [];
      dlg.showModal();
    }
    if (!st && dlg?.open) dlg.close();
  });
  const close = () => (ui.tick = null);
  const n = $derived(amount === 'own' ? Math.max(1, Math.round(Number(own) || 0)) : amount);
  // the day the entry counts on: a quick choice, or the date field (null while it is empty or no day)
  const day = $derived(whenKey === 'other' ? pickedDay(otherDay, today) : whenKey);
  const quick = $derived(quickDays(today).map((d, i) => ({ key: d, name: i === 0 ? t('Today|day') : i === 1 ? t('Yesterday|day') : dayWord(d, today) })));
  const longDay = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
  const when = $derived(day && day !== today ? { day: day, at: momentOf(day, time, today) } : { day: undefined, at: momentOf(today, time, today) });
  // «Mehrere Tage in einem Rutsch»: one entry for each day switched on, the newest first
  const days = $derived(
    multi
      ? [...new Set(picks.map((k) => (k === 'other' ? pickedDay(otherDay, today) : k)).filter(Boolean))].sort().reverse()
      : day
        ? [day]
        : [],
  );
  const manyBad = $derived(multi && picks.includes('other') && !pickedDay(otherDay, today));
  const flip = (k) => (picks = picks.includes(k) ? picks.filter((x) => x !== k) : [...picks, k]);
  function setMulti(on) {
    const keep = on ? [whenKey] : picks; // going back to one day keeps the first one that was switched on
    multi = on;
    picks = on ? keep : [];
    if (!on) whenKey = keep[0] ?? today;
  }
  const rest = () => ({ sub: sub ?? undefined, n: a.perTap > 1 ? n : undefined, min: min ?? undefined, note: note || undefined });
  async function go() {
    if (!a || !days.length || manyBad) return;
    if (multi && days.length > 1) await tickMany(a, rest(), days, (d) => momentOf(d, time, today));
    else await tickWith(a, { ...rest(), ...(multi ? { day: days[0] !== today ? days[0] : undefined, at: momentOf(days[0], time, today) } : when) });
    close();
  }
  async function commute() {
    if (!days.length || manyBad) return;
    await tickWith(a, { via: 'commute', n: 1, note: note || undefined, ...(multi ? { day: days[0] !== today ? days[0] : undefined, at: momentOf(days[0], time, today) } : when) });
    close();
  }
  async function hide() {
    const id = a.id;
    const nm = actName(a);
    close();
    await db.flowActs.update(id, { paused: true });
    offerDone(t('«{name}» hidden. Show it again under Aktiv › Activities.', { name: nm }), () => db.flowActs.update(id, { paused: false }));
  }
  function clock() {
    const id = a.id;
    close();
    if (!clockState.tm) clockState.sub = sub;
    openTimer(id);
  }
</script>

<dialog use:backClose class="sheet from-below aksheet" bind:this={dlg} onclose={close} onclick={(e) => e.target === dlg && close()} aria-labelledby="tick-h" data-backdrop="own">
  {#if a}
    <div class="hd vd-head">
      <div class="ht"><h2 id="tick-h">{t('Tick {name}', { name: actName(a) })}</h2><p class="muted">{t('long press · only when needed')}</p></div>
      <button type="button" class="xb" aria-label={t('Close')} onclick={close}><X size={20} aria-hidden="true" /></button>
    </div>
    <div class="wk" data-tick-week>
      <span class="dots" role="img" aria-label={t('{n} of 7 days', { n: week.filter((g) => g.on).length })}>
        {#each week as g (g.day)}<span><i class:ok={g.on} aria-hidden="true">{#if g.on}<Check size={14} strokeWidth={2.5} />{/if}</i>{wd(g.day)}</span>{/each}
      </span>
      {#if row > 1}<span class="ser">{tn(row, '{n} day in a row', '{n} days in a row')}</span>{/if}
    </div>
    <p class="lbl" id="tick-when">{t('When')}</p>
    {#if multi}
      <div class="chips" role="group" aria-labelledby="tick-when">
        {#each quick as q (q.key)}<button type="button" class="dc" aria-pressed={picks.includes(q.key)} data-day={q.key} onclick={() => flip(q.key)}>{q.name}</button>{/each}
        <button type="button" class="dc" aria-pressed={picks.includes('other')} data-day="other" onclick={() => flip('other')}>{t('Other day')}</button>
      </div>
    {:else}
      <Seg chips full={false} labelledby="tick-when" value={whenKey} onchange={(k) => (whenKey = k)} options={[...quick, { key: 'other', name: t('Other day') }]} />
    {/if}
    {#if multi ? picks.includes('other') : whenKey === 'other'}
      <input class="inp when" type="date" data-when-day bind:value={otherDay} min={addDays(today, -BACK_MAX)} max={today} aria-label={t('Day')} />
      {#if otherDay && !pickedDay(otherDay, today)}<p class="hint bad" role="alert">{t('Pick a day from the last year, up to today.')}</p>{/if}
    {/if}
    <button type="button" class="btn btn-link sm many" aria-pressed={multi} data-multi onclick={() => setMulti(!multi)}>{multi ? t('Only one day') : t('Several days in one go')}</button>
    <label class="tm"><span>{t('Time (optional)')}</span><input class="inp when" type="time" data-when-time bind:value={time} /></label>
    {#if multi && days.length > 1}<p class="hint" data-when-note>{t('You tick off for {n} days. Each counts on its own day in the weekly goals and in Analysis.', { n: days.length })}</p>
    {:else if days.length && days[0] !== today}<p class="hint" data-when-note>{t('You tick off for {day}. It counts on that day in the weekly goals and in Analysis.', { day: longDay(days[0]) })}</p>{/if}
    {#if st.goals.length > 1}
      <p class="lbl" id="tick-where">{t('Where')}</p>
      <Seg chips full={false} labelledby="tick-where" value={sub} onchange={(k) => (sub = k)} options={st.goals.map((r) => ({ key: r.goal.id, name: goalName(r.goal) }))} />
    {/if}
    <p class="lbl" id="tick-min">{t('Duration (optional)')}</p>
    <Seg chips full={false} labelledby="tick-min" value={min} onchange={(k) => (min = k)} options={[...MIN_BUTTONS].map((m) => ({ key: m, name: m === 60 ? '60 min' : String(m) }))} />
    <MinInput value={min} chips={MIN_BUTTONS} onset={(m) => (min = m)} id="tick-own-min" />
    {#if a.perTap > 1}
      <p class="lbl" id="tick-n">{t('How many')}</p>
      <Seg chips full={false} labelledby="tick-n" value={amount} onchange={(k) => (amount = k)} options={[{ key: a.perTap, name: `+${a.perTap}` }, { key: a.perTap * 2, name: `+${a.perTap * 2}` }, { key: 'own', name: t('own number') }]} />
      {#if amount === 'own'}<input class="inp own" type="number" inputmode="numeric" min="1" bind:value={own} aria-label={t('How many')} />{/if}
    {/if}
    <label class="lbl" for="tick-note">{t('Note (optional)')}</label>
    <textarea id="tick-note" class="inp nt" rows="2" maxlength={MAX_NOTE} bind:value={note} placeholder={t('Who was there, what was it like?')} data-tick-note></textarea>
    <div class="rw">
      <span class="ib" aria-hidden="true"><Timer size={20} /></span>
      <span class="rt"><b>{t('Stopwatch')}</b><small>{t('runs until you are done, then ticks off')}</small></span>
      <button type="button" class="btn" onclick={clock}>{t('Start|check')}</button>
    </div>
    <div class="rw">
      <span class="ib" aria-hidden="true"><EyeOff size={20} /></span>
      <span class="rt"><b>{t('Hide tile')}</b><small>{t('the history stays; back under Aktiv › Activities')}</small></span>
      <button type="button" class="btn" onclick={hide} data-tick-hide>{t('Hide')}</button>
    </div>
    <div class="acts vd-foot">
      {#if a.counts.includes('commute')}<button type="button" class="btn cm" onclick={commute}><Bike size={20} aria-hidden="true" />{t('Commute')}</button>{/if}
      <button type="button" class="btn" onclick={close}>{t('Cancel')}</button>
      <button type="button" class="btn hi" onclick={go} disabled={!days.length || manyBad}><Check size={16} aria-hidden="true" />{t('Tick off')}</button>
    </div>
  {/if}
</dialog>

<style>
  /* v0.105.0 Design-Refresh P8 «Aktiv» (A2): the light window: the title with the close button, the
     choices as chips, the stopwatch as a row, «Abbrechen» and «Abhaken» at the bottom right */
  dialog.aksheet {
    /* «Nie abgeschnitten»: .vd-head (title, ✕) and .vd-foot («Abbrechen», «Abhaken») stay put, only the middle scrolls; the three
       variables tell them the window's own padding (app.css «Fester Kopf») */
    --dlg-px: var(--sp-5);
    --dlg-pt: var(--sp-5);
    --dlg-pb: var(--sp-5);
    width: min(640px, calc(100vw - 24px));
    padding: var(--sp-5);
    border-color: var(--card-line);
    border-radius: var(--radius-card);
  }
  .hd {
    display: flex;
    align-items: flex-start;
    gap: var(--sp-3);
    margin-bottom: var(--sp-2);
  }
  .ht {
    flex: 1;
    min-width: 0;
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
  }
  .muted {
    margin: 2px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .xb {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink);
    cursor: pointer;
  }
  dialog .lbl {
    margin: var(--sp-4) 0 6px;
  }
  /* the last 7 days as circles, as the own habit rows had them (Noah 05.12.2026 «1a») */
  .wk {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
    margin: var(--sp-2) 0 var(--sp-2); /* the circles sat too close under the heading (Noah 05.12.2026) */
  }
  .dots {
    display: flex;
    gap: 8px;
  }
  .dots > span {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  .dots i {
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border: 2px solid var(--line-strong);
    border-radius: 50%;
    color: var(--paper);
  }
  .dots i.ok {
    border-color: var(--accent);
    background: var(--accent);
  }
  .ser {
    padding: 3px 10px;
    border-radius: 999px;
    background: var(--paper-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 600;
    white-space: nowrap;
  }
  dialog .nt {
    width: 100%;
    resize: vertical;
    min-height: var(--row-m);
  }
  .own {
    margin-top: 8px;
    max-width: 140px;
  }
  .when {
    margin-top: 8px;
    max-width: 180px;
  }
  .tm {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    margin-top: var(--sp-3);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .tm .when {
    margin-top: 0;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .dc {
    min-height: var(--tap);
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-body) var(--font-body);
    cursor: pointer;
  }
  .dc[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .many {
    margin-top: 6px;
  }
  .hint {
    margin: 6px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .hint.bad {
    color: var(--bad);
  }
  .rw {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    margin-top: var(--sp-4);
    padding-top: var(--sp-3);
    border-top: 1px solid var(--line);
  }
  .cm {
    margin-right: auto;
  }
  .ib {
    display: grid;
    flex: none;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .rt {
    flex: 1;
    min-width: 0;
    line-height: 1.3;
  }
  .rt b {
    display: block;
    font-weight: 500;
  }
  .rt small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--sp-2);
    margin-top: var(--sp-5);
  }
</style>
