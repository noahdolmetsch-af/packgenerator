<script>
  /**
   * «Tagesblatt» (Noah «2a» 13.12.2026, Skizze 3): one tap on a day of the week opens a window with everything of that day: the sessions
   * and rides, the night before and after, the resting pulse, the mood and what was ticked. Arrows go to the day before and after (inside
   * the week). Only reading (dayFacts in weektracks.js); nothing is changed here. Escape and ✕ close it.
   */
  import { X, ChevronLeft, ChevronRight } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { dauerSek } from '../dauer.js';
  import { shiftDay } from '../training.js';
  import { t, num, locale, lang } from '../i18n.svelte.js';

  /** facts: dayFacts(); first/last: the days of the week; onday: go to another day; onclose */
  let { facts, first, last, onday, onclose } = $props();
  let dialog;
  // «Tagesakte» (Noah «1a 2c 3c 4b 5c» 29.12.2026): the whole day with the answers, the weather and the usual ranges; the sheet loads only when asked for
  let akteOpen = $state(false);
  const loadAkte = () => import('../tagesakte/Tagesakte.svelte');
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  const long = $derived(new Date(`${facts.day}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }));
  const short = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'long' });
  const prev = $derived(shiftDay(facts.day, -1));
  const next = $derived(shiftDay(facts.day, 1));
  const dur = (m) => dauerSek(Math.round(m) * 60);
  const nameOf = (s) => (lang.v === 'de' && s.nameDe) || s.name;
  const empty = $derived(!facts.sessions.length && !facts.rides.length && !facts.ticked.length && facts.sleepBefore == null && facts.sleepAfter == null && facts.rhr == null && facts.mood == null);
</script>

<dialog bind:this={dialog} use:backClose class="tb" aria-labelledby="tb-h" onclose={() => onclose?.()} data-tagesblatt={facts.day}>
  <header>
    <h2 id="tb-h">{long}</h2>
    <button type="button" class="x" onclick={() => dialog.close()} aria-label={t('Close')}><X size={20} aria-hidden="true" /></button>
  </header>
  <p class="cap">{t('Everything of this day on one sheet. Only reading, nothing is rated.')}</p>

  {#if facts.future}
    <p class="say" data-tb-empty>{t('This day has not happened yet.')}</p>
  {:else if empty}
    <p class="say" data-tb-empty>{t('Nothing was recorded on this day.')}</p>
  {:else}
    {#if facts.sessions.length || facts.rides.length}
      <section class="blk" data-tb="move">
        <h3>{t('Moving|spur')}{#if facts.min}{' · '}{dur(facts.min)}{/if}</h3>
        <ul>
          {#each facts.sessions as s (s.id)}
            <li><span class="n">{nameOf(s)}</span><span class="v num">{s.min ? `${s.minQuelle === 'ca.' ? t('ca.') + ' ' : ''}${dur(s.min)}` : '–'}</span></li>
          {/each}
          {#each facts.rides as r, i (i)}
            <li><span class="n">{t('Ride|tage')}</span><span class="v num">{num(r.km)} km{r.hm ? ` · ${num(Math.round(r.hm))} m` : ''}</span></li>
          {/each}
        </ul>
      </section>
    {/if}
    <div class="grid">
      {#if facts.sleepBefore != null}<div class="tile" data-tb="before"><small>{t('Night before|tage')}</small><b class="num">{dur(facts.sleepBefore)}</b></div>{/if}
      {#if facts.sleepAfter != null}<div class="tile" data-tb="after"><small>{t('Night after|tage')}</small><b class="num">{dur(facts.sleepAfter)}</b></div>{/if}
      {#if facts.rhr != null}<div class="tile" data-tb="rhr"><small>{t('Resting pulse|spur')}</small><b class="num">{num(facts.rhr)} <span>bpm</span></b></div>{/if}
      {#if facts.mood != null}<div class="tile" data-tb="mood"><small>{t('Mood|spur')}</small><b class="num">{num(facts.mood)} <span>/ 10</span></b></div>{/if}
    </div>
    {#if facts.ticked.length}
      <section class="blk" data-tb="ticked">
        <h3>{t('Ticked off|tage')}</h3>
        <p class="say">{facts.ticked.join(', ')}</p>
      </section>
    {/if}
  {/if}

  <button type="button" class="akte" onclick={() => (akteOpen = true)} data-tb-akte>{t('See everything of this day|akte')}</button>
  <nav class="nav" aria-label={t('Other days|tage')}>
    <button type="button" disabled={prev < first} onclick={() => onday?.(prev)} data-tb-prev><ChevronLeft size={16} aria-hidden="true" />{prev < first ? '' : short(prev)}</button>
    <button type="button" disabled={next > last} onclick={() => onday?.(next)} data-tb-next>{next > last ? '' : short(next)}<ChevronRight size={16} aria-hidden="true" /></button>
  </nav>
</dialog>

{#if akteOpen}
  {#await loadAkte() then m}<m.default day={facts.day} onclose={() => (akteOpen = false)} />{/await}
{/if}

<style>
  .tb {
    width: min(92vw, 520px);
    max-height: 80dvh;
    padding: var(--sp-4);
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--paper);
    color: var(--ink);
    overflow: auto;
  }
  .tb::backdrop {
    background: var(--scrim);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  h3 {
    margin: var(--sp-3) 0 var(--sp-1);
    font-size: var(--fs-card);
  }
  .akte {
    display: block;
    width: 100%;
    min-height: var(--tap);
    margin-top: var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .x {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 0;
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 4px;
  }
  li {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-2);
    font-size: var(--fs-body);
  }
  .n {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .blk {
    padding: var(--sp-3);
    border-radius: var(--radius);
    background: var(--paper-2);
    margin-top: var(--sp-3);
  }
  .blk h3 {
    margin-top: 0;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--sp-2);
    margin-top: var(--sp-3);
  }
  .tile {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: var(--sp-3);
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  .tile small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .tile b {
    font: 700 var(--fs-section) / 1.2 var(--font-body);
  }
  .tile b span {
    font: 500 var(--fs-small) / 1 var(--font-body);
    color: var(--ink-2);
  }
  .say {
    margin: 0;
  }
  .cap {
    margin: var(--sp-2) 0 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .nav {
    display: flex;
    justify-content: space-between;
    margin-top: var(--sp-3);
  }
  .nav button {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-block-size: var(--tap);
    padding: 0 var(--sp-2);
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .nav button:disabled {
    visibility: hidden;
  }
</style>
