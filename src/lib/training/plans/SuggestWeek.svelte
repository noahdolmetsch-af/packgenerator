<script>
  import { dauer } from '../../dauer.js';
  /**
   * «Training verbessern» 2 (Noah 2.11.2026 «2»): «Suggestion for this week» in Aktiv › Training › Woche. It builds a
   * week from the goal, the race, today's readiness and the sports of Aktiv, says why, and takes it over only on a tap
   * (with Undo). «Another suggestion» shows the next layout. Everything is a suggestion.
   */
  import { untrack, onMount, tick } from 'svelte';
  import { Sparkles, Pencil, X, Plus, Minus, CloudRain } from '@lucide/svelte';
  import { t, num, lang } from '../../i18n.svelte.js';
  import { suggestWeek, weeklySports, candidateSports, learnHabits, noHabits, VARIANTS, SRC, FOCUS } from '../suggest.js';
  import { KIND_NAMES, ZONE_NAMES, shiftDay, weekOf } from '../../training.js';
  import { TP_SRC } from '../wochenplan.js';

  let { acts = [], flowActs = [], plan = [], goal = null, monday, today, level = null, hfvHigh = false, daysToRace = null, dayLimits = {}, forecast = null, sportGoals = {}, habits = null, onlimits, onsportgoals, onhabits, onapply, preset = null } = $props();

  let open = $state(false);
  let variant = $state(0);
  let push = $state(0); // −1 easier, 0, +1 harder
  let focus = $state('cardio');
  const FOCUS_NAMES = { cardio: 'Endurance', hit: 'Intervals', kraft: 'Strength', ruhe: 'Recovery' };
  let hoursSet = $state(null); // hours per week set with + / −, or null = from the goal

  const sportName = (s) => (lang.v === 'de' && s.nameDe ? s.nameDe : s.name) || t('Activity');
  const sports = $derived(weeklySports(flowActs, monday, sportGoals));
  // «Goal per sport»: how often per week each sport of Aktiv goes into the suggestion (0–3), remembered
  const cands = $derived(candidateSports(flowActs, monday).map((c) => ({ ...c, n: sports.find((x) => x.id === c.id)?.perWeek ?? 0 })));
  function stepSport(c, d) {
    const n = Math.max(0, Math.min(3, c.n + d));
    if (n === c.n) return;
    onsportgoals?.({ ...sportGoals, [c.id]: n });
    edits = null;
    form = null;
  }
  // minutes per week of the four weeks before the shown one (weeks with nothing do not count)
  const recent = $derived.by(() => {
    const weeks = [1, 2, 3, 4].map((i) => acts.filter((a) => a.day >= shiftDay(monday, -7 * i) && a.day < shiftDay(monday, -7 * (i - 1))).reduce((s, a) => s + (a.movingS || 0) / 60, 0)).filter((m) => m > 0);
    return weeks.length ? weeks.reduce((a, b) => a + b, 0) / weeks.length : null;
  });
  // the kind the person does most (bike, run or hike) in the last two months
  const mainKind = $derived.by(() => {
    const n = { bike: 0, run: 0, hike: 0 };
    acts.filter((a) => a.day >= shiftDay(today, -60) && a.kind in n).forEach((a) => n[a.kind]++);
    const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
    return top[1] ? top[0] : 'bike';
  });
  // a strength sport of Aktiv, when the person has one (gym, strength …)
  const strengthSport = $derived(flowActs.find((a) => !a.paused && /^(gym|strength|kraft)/i.test(a.id) || /strength|kraft|gym/i.test(a.name))?.id ?? null);
  // the forecast of the home place (rain per day), when there is one: the long session avoids a rainy day
  const wx = $derived(Object.fromEntries((forecast?.days ?? []).filter((d) => d.rain).map((d) => [d.date, d.rain])));
  const sug = $derived(suggestWeek({ monday, today, goal, daysToRace, level, hfvHigh, recentMins: recent, mainKind, sports, variant, nameOf: sportName, hoursSet, push, focus, strengthSport, dayLimits, wx, habits }));
  // «Training verbessern» 2 (Noah 3.11.2026): every day of the suggestion can be changed here, before it is taken over:
  // swap the session for another sport, change minutes and zone, remove it, move it, add more sessions on a day
  let edits = $state(null); // the changed list, or null while the suggestion is untouched
  let form = $state(null); // { id (null = new), act, day, mins, zone }
  const list = $derived(edits ?? sug.sessions);
  const days = $derived(weekOf(monday).filter((d) => d >= today));
  const actOf = (s) => (s.sport ? `sport:${s.sport}` : `kind:${s.kind}`);
  const KINDS = ['bike', 'run', 'hike'];
  const sportsAll = $derived(flowActs.filter((a) => !a.paused));
  const sortList = (l) => [...l].sort((a, b) => a.day.localeCompare(b.day));
  const startEdit = (s) => (form = { id: s.id, act: actOf(s), day: s.day, mins: s.mins, zone: s.zone ?? 0 });
  const startAdd = (day) => (form = { id: null, act: `kind:${mainKind}`, day: day ?? days[0], mins: 45, zone: 2 });
  function saveForm(e) {
    e.preventDefault();
    const mins = Math.round(Number(form.mins));
    if (!(mins >= 5 && mins <= 1440) || !form.day) return;
    const [type, key] = form.act.split(/:(.*)/s);
    const old = list.find((x) => x.id === form.id);
    const changed = !old || actOf(old) !== form.act;
    const next = {
      ...(old ?? {}),
      id: old?.id ?? `${SRC}-new-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
      src: SRC,
      day: form.day,
      kind: type === 'sport' ? 'other' : key,
      sport: type === 'sport' ? key : undefined,
      name: changed ? '' : old.name,
      mins,
      zone: Number(form.zone) || null,
    };
    edits = sortList([...list.filter((x) => x.id !== next.id), next]);
    form = null;
  }
  const dropOne = (id) => ((edits = list.filter((x) => x.id !== id)), (form = null));
  const stepHours = (d) => ((hoursSet = Math.min(40, Math.max(1, (hoursSet ?? sug.hours) + d))), (edits = null), (form = null));
  const setPush = (n) => ((push = n), (edits = null), (form = null));
  const setFocus = (f) => ((focus = f), (edits = null), (form = null));
  // «Tage sperren / Zeit pro Tag»: tap a weekday to cycle any → 1 h → 30 min → free; it is remembered
  const CYCLE = [null, 60, 30, 0];
  const allDays = $derived(weekOf(monday));
  const limitName = (n) => (n === 0 ? t('free') : n === 30 ? t('≤30 min') : n === 60 ? t('≤1 h') : t('any'));
  function cycleDay(i) {
    const cur = dayLimits[i] ?? null;
    const nxt = CYCLE[(CYCLE.indexOf(cur) + 1) % CYCLE.length];
    const out = { ...dayLimits };
    if (nxt == null) delete out[i];
    else out[i] = nxt;
    onlimits?.(out);
    edits = null;
    form = null;
  }
  const reset = () => ((edits = null), (form = null));
  // V4b2: the row on top of Training (WeekModes) opens the suggestion too
  onMount(() => {
    const go = () => {
      open = true;
      variant = 0;
      hoursSet = null;
      push = 0;
      focus = 'cardio';
      reset();
      tick().then(() => document.querySelector('[data-suggest]')?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }));
    };
    window.addEventListener('pg:suggest-week', go);
    return () => window.removeEventListener('pg:suggest-week', go);
  });
  // «Training verbessern» 8: the look back offers hours for next week; a tap opens the suggestion with those hours
  $effect(() => {
    const p = preset;
    if (!p?.n) return;
    untrack(() => {
      open = true;
      variant = 0;
      push = 0;
      focus = 'cardio';
      hoursSet = p.hours;
      reset();
    });
  });
  const OUTDOOR = ['bike', 'run', 'hike'];
  const rainy = (s) => OUTDOOR.includes(s.kind) && !s.sport && wx[s.day] === 'rain';
  const label = (s) => (s.sport ? sportName(flowActs.find((a) => a.id === s.sport) ?? { name: '' }) : s.name ? t(s.name) : t(KIND_NAMES[s.kind]));
  const fmt = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(lang.v, { timeZone: 'UTC', weekday: 'short' });
  const hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const hasWeek = $derived(plan.some((s) => s.src !== TP_SRC && s.day >= monday && s.day < shiftDay(monday, 7) && s.day >= today));

  function take() {
    // «Own changes are remembered»: what was removed or lengthened before taking over counts for the next suggestion
    if (onhabits) onhabits(learnHabits(habits, sug.sessions, list));
    onapply(list.map((s) => ({ ...s, name: s.sport ? '' : s.name ? t(s.name) : '' })));
    open = false;
  }
</script>

{#snippet editor()}
  <li class="sugw-form" data-sug-form>
    <form onsubmit={saveForm}>
      <label>{t('Sport')}
        <select class="sel" bind:value={form.act} data-sug-act>
          {#each KINDS as k (k)}<option value="kind:{k}">{t(KIND_NAMES[k])}</option>{/each}
          {#each sportsAll as a (a.id)}<option value="sport:{a.id}">{sportName(a)}</option>{/each}
        </select>
      </label>
      <label>{t('Day')}
        <select class="sel" bind:value={form.day} data-sug-day>
          {#each days as d (d)}<option value={d}>{new Date(`${d}T12:00:00Z`).toLocaleDateString(lang.v, { timeZone: 'UTC', weekday: 'long' })}</option>{/each}
        </select>
      </label>
      <label>{t('Minutes')}<input class="inp num" type="number" min="5" max="1440" step="5" bind:value={form.mins} data-sug-mins /></label>
      <label>{t('Zone')}
        <select class="sel" bind:value={form.zone} data-sug-zone>
          <option value={0}>{t('no zone')}</option>
          {#each ZONE_NAMES as n, i (n)}<option value={i + 1}>Z{i + 1} {t(n)}</option>{/each}
        </select>
      </label>
      <div class="sugw-row">
        <button type="submit" class="btn hi sm" data-sug-save>{t('Save')}</button>
        <button type="button" class="btn btn-link sm" onclick={() => (form = null)}>{t('Cancel')}</button>
      </div>
    </form>
  </li>
{/snippet}

{#if !open}
  <button type="button" class="btn sm sugw-open" onclick={() => ((open = true), (variant = 0), (hoursSet = null), (push = 0), (focus = 'cardio'), reset())} data-suggest-open><Sparkles size={16} aria-hidden="true" />{t('Suggestion for this week')}</button>
{:else}
  <div class="sugw" data-suggest>
    <h3 class="sugw-h">{t('Suggestion for this week')}</h3>
    <div class="sugw-days" role="group" aria-label={t('Days and time')} data-sug-days>
      {#each allDays as d, i (d)}
        <button type="button" class="chip sugw-day" aria-pressed={(dayLimits[i] ?? null) !== null} onclick={() => cycleDay(i)} data-sug-day-btn={i}>
          <b>{fmt(d)}</b><small>{limitName(dayLimits[i] ?? null)}</small>
        </button>
      {/each}
    </div>
    <p class="sugw-note">{t('Tap a day to limit it: any → 1 h at most → 30 min at most → free (no session). Another tap goes on.')}</p>
    {#if cands.length}
      <div class="sugw-sports" data-sug-sports>
        <span class="sugw-sports-h">{t('Times per week')}</span>
        {#each cands as c (c.id)}
          <div class="sugw-sport" data-sug-sport={c.id}>
            <span>{sportName(c)}</span>
            <button type="button" class="ib" aria-label={t('Less often')} onclick={() => stepSport(c, -1)} data-sug-sport-minus><Minus size={16} aria-hidden="true" /></button>
            <b class="num">{c.n}×</b>
            <button type="button" class="ib" aria-label={t('More often')} onclick={() => stepSport(c, 1)} data-sug-sport-plus><Plus size={16} aria-hidden="true" /></button>
          </div>
        {/each}
      </div>
    {/if}
    {#if sug.sessions.length || edits}
      <div class="sugw-hours" data-sug-hours>
        <span>{t('Hours per week')}</span>
        <button type="button" class="ib" aria-label={t('Fewer hours')} onclick={() => stepHours(-0.5)} data-sug-minus><Minus size={16} aria-hidden="true" /></button>
        <b class="num">{num(hoursSet ?? sug.hours)}</b>
        <button type="button" class="ib" aria-label={t('More hours')} onclick={() => stepHours(0.5)} data-sug-plus><Plus size={16} aria-hidden="true" /></button>
      </div>
      <div class="sugw-pick" role="group" aria-label={t('Harder or easier')} data-sug-push>
        {#each [[-1, 'Easier'], [0, 'As is'], [1, 'Harder']] as [n, name] (n)}
          <button type="button" class="chip" aria-pressed={push === n} onclick={() => setPush(n)} data-sug-push-btn={n}>{t(name)}</button>
        {/each}
      </div>
      <div class="sugw-pick" role="group" aria-label={t('Focus')} data-sug-focus>
        {#each FOCUS as f (f)}
          <button type="button" class="chip" aria-pressed={focus === f} onclick={() => setFocus(f)} data-sug-focus-btn={f}>{t(FOCUS_NAMES[f])}</button>
        {/each}
      </div>
      <ul class="sugw-why">{#each sug.why as w (w.key)}<li>{t(w.key, w.vars?.name ? { ...w.vars, name: t(w.vars.name) } : w.vars)}</li>{/each}</ul>
      <ul class="sugw-list">
        {#each list as s (s.id)}
          <li data-sug-row={s.id}>
            <b>{fmt(s.day)}</b>
            <span>{label(s)}{#if rainy(s)}<small class="sugw-rain" data-sug-rain><CloudRain size={14} aria-hidden="true" />{t('Rain: indoors?')}</small>{/if}</span>
            <span class="num">{hm(s.mins)}{#if s.zone}{' · '}Z{s.zone}{/if}</span>
            <span class="sugw-ic">
              <button type="button" class="ib" aria-label={t('Change this session')} onclick={() => startEdit(s)} data-sug-edit><Pencil size={16} aria-hidden="true" /></button>
              <button type="button" class="ib" aria-label={t('Remove this session')} onclick={() => dropOne(s.id)} data-sug-drop><X size={16} aria-hidden="true" /></button>
            </span>
          </li>
          {#if form?.id === s.id}{@render editor()}{/if}
        {/each}
      </ul>
      {#if form && form.id === null}{@render editor()}{:else}
        <button type="button" class="btn btn-link sm sugw-add" onclick={() => startAdd()} data-sug-add><Plus size={16} aria-hidden="true" />{t('Add a session')}</button>
      {/if}
      {#if !noHabits(habits)}
        <p class="sugw-note" data-sug-habits>{t('Your earlier changes are remembered for the next suggestions.')} <button type="button" class="btn btn-link sm" onclick={() => onhabits?.({ drop: {}, mins: {} })} data-sug-forget>{t('Forget them')}</button></p>
      {/if}
      <p class="sugw-sum num">{t('{n} h in total', { n: dauer(list.reduce((a, x) => a + x.mins, 0)) })}</p>
      <div class="sugw-row">
        <button type="button" class="btn hi sm" onclick={take} data-suggest-take>{hasWeek ? t('Take over (replaces the planned days)') : t('Take over')}</button>
        {#if VARIANTS > 1}<button type="button" class="btn sm" onclick={() => ((variant = (variant + 1) % VARIANTS), reset())} data-suggest-more>{t('Another suggestion')}</button>{/if}
        <button type="button" class="btn btn-link sm" onclick={() => (open = false)}>{t('Close')}</button>
      </div>
    {:else}
      <p class="none">{t('No day is left in this week. Look at next week.')}</p>
      <button type="button" class="btn btn-link sm" onclick={() => (open = false)}>{t('Close')}</button>
    {/if}
  </div>
{/if}

<style>
  .sugw-open {
    margin-top: 0.7rem;
  }
  .sugw {
    margin-top: 0.7rem;
    display: grid;
    gap: 0.5rem;
    padding: 0.8rem;
    border-radius: 0.7rem;
    background: var(--paper-2);
  }
  .sugw-h {
    margin: 0;
    font-size: var(--fs-body);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .sugw-why {
    display: grid;
    gap: 0.2rem;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .sugw-list li {
    display: grid;
    grid-template-columns: 2.6rem 1fr auto auto;
    gap: 0.5rem;
    padding: 0.35rem 0;
    border-top: 1px solid var(--line);
  }
  .sugw-sum,
  .none {
    margin: 0;
    font-size: var(--fs-small);
  }
  .sugw-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }
  .sugw-hours {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .sugw-hours span {
    flex: 1;
  }
  .sugw-pick {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .chip {
    min-height: 36px;
    padding: 0 0.8rem;
    border-radius: 999px;
    border: 1px solid var(--line-strong);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
  }
  .chip[aria-pressed='true'] {
    background: var(--brand);
    color: var(--brand-ink);
    border-color: var(--brand);
  }
  .sugw-days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 0.25rem;
  }
  /* on a phone seven buttons are too narrow for «beliebig»: four and three, wider and easier to tap */
  @media (max-width: 480px) {
    .sugw-days {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .sugw-day {
    display: grid;
    padding: 0.2rem 0;
    min-width: 0;
    min-height: var(--tap);
    border-radius: 0.6rem;
    text-align: center;
    line-height: 1.15;
  }
  .sugw-day small {
    white-space: nowrap;
    font-size: var(--fs-small);
    opacity: 0.8;
  }
  .sugw-note {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .sugw-rain {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sugw-sports {
    display: grid;
    gap: 0.2rem;
  }
  .sugw-sports-h {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .sugw-sport {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .sugw-sport span {
    flex: 1;
  }
  .sugw-ic {
    display: flex;
    gap: 2px;
  }
  .sugw-add {
    justify-self: start;
  }
  .sugw-list li.sugw-form {
    display: block;
  }
  .sugw-form form {
    display: grid;
    gap: 0.5rem;
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  }
  .sugw-form .sugw-row {
    grid-column: 1 / -1;
  }
  .sugw-form label {
    display: grid;
    gap: 0.2rem;
    font-size: var(--fs-small);
  }
</style>
