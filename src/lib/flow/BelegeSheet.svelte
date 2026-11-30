<script>
  /**
   * «Woher kommt die Zahl?» (Noah 29.11.2026, Punkt 3 des Pakets «Haken-Verlauf»): the window behind a sentence of «Dein Tag und deine Woche». It names the
   * sentence and lists the ticks it was made from, one line each (date, time, what was logged, where it came from), in groups (this week, the
   * weeks before). If something is missing, «Catch up» leads to Aktiv. Only looking. The rules are flow/belege.js.
   * row: { key, label, text }; groups: belegeOf(...).groups; freeDays: the days without movement; onclose().
   */
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import HakenZeile from './HakenZeile.svelte';
  import { dayShort } from './words.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { row, groups = [], freeDays = [], onclose } = $props();
  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const LABEL = {
    day: (g) => t('The ticks of {day}', { day: dayShort(g.from) }),
    week: () => t('This week up to today'),
    weekBefore: (g) => t('Week of {day}, the same days', { day: dayShort(g.from) }),
    mix: () => t('The last 28 days'),
    free: () => t('The last 7 days up to yesterday'),
    rhythm: () => t('The last 90 days'),
    year: () => t('This month up to today'),
    yearBefore: () => t('The same days last year'),
    pause: () => t('The latest ticks of this activity'),
  };
</script>

<dialog class="sheet vdlg bel" bind:this={dialog} use:backClose {onclose} aria-labelledby="bel-h" data-belege-sheet={row.key}>
  <div class="vd-head">
    <div class="vd-t"><h2 id="bel-h">{t('Where does the number come from?')}</h2></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <p class="hint" data-belege-text><b>{row.label}:</b> {row.text}</p>
  {#each groups as g (g.key + g.from)}
    <section class="grp" data-belege-group={g.key}>
      <h3>{LABEL[g.key](g)} <span class="n">· {tn(g.n, '{n} line', '{n} lines')}</span></h3>
      {#if g.items.length}
        <ul>
          {#each g.items as item (item.id)}<HakenZeile {item} withDay={g.key !== 'day'} />{/each}
        </ul>
        {#if g.more}<p class="hint">{tn(g.more, '… and {n} more', '… and {n} more')}</p>{/if}
      {:else}
        <p class="hint">{t('Nothing ticked in these days.')}</p>
      {/if}
    </section>
  {/each}
  {#if row.key === 'free'}
    <p class="hint" data-belege-free>{freeDays.length ? t('Without movement: {days}.', { days: freeDays.map(dayShort).join(', ') }) : t('Movement on every one of these days.')}</p>
  {/if}
  <p class="hint"><a href="#/flow" data-belege-nachtragen onclick={() => dialog.close()}>{t('Something missing? Catch up on Active')} ›</a></p>
  <div class="vd-foot">
    <button type="button" class="btn hi" onclick={() => dialog.close()} data-belege-done>{t('Done|sheet')}</button>
  </div>
</dialog>

<style>
  .hint {
    margin: var(--sp-2) 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .hint b {
    color: var(--ink);
  }
  .grp {
    margin-top: var(--sp-3);
  }
  .grp h3 {
    margin: 0;
    font: 600 var(--fs-small) / 1.3 var(--font-body);
    color: var(--ink);
  }
  .n {
    color: var(--ink-3);
    font-weight: 400;
  }
  ul {
    margin: var(--sp-1) 0 0;
    padding: 0;
    list-style: none;
  }
</style>
