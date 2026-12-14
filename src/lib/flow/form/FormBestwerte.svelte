<script>
  /**
   * «Neue Bestwerte» (Noah 13.12.2026, thread «Neue Bestwerte bei Ruhepuls und HFV melden», ideas A–D): inside the card «Was auffällt».
   *   part 'lines': the newest best of the resting pulse and the HFV (today or the last 2 days) as one sentence each, with what came before (A),
   *                 and the best of the 7-day mean (B) when the single value has none. Nothing when nothing is a best.
   *   part 'list':  the closed row «Meine Bestwerte» (C): lowest resting pulse, highest HFV and the rides (D), each with its day.
   * Observation only. The sentences come from auswerten/bestwert-text.js (the same words as the hint on Heute). table: the day table of the page.
   */
  import { ChevronDown, Trophy } from '@lucide/svelte';
  import { bestsToday, trendBests, beforeOf, allTimeBests, rideBests } from '../../auswerten/bestwert.js';
  import { bestSentence, beforeText } from '../../auswerten/bestwert-text.js';
  import { shiftDays } from '../../daymath.js';
  import { shown } from '../../messwerte.js';
  import { t, num, locale } from '../../i18n.svelte.js';

  let { table, today, part = 'lines' } = $props();

  const min = (v) => shown('sleep', v, num);
  const dayText = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
  const daily = $derived(table ? bestsToday(table, today, 2) : []);
  const trend = $derived(table ? trendBests(table, today).filter((b) => !daily.some((d) => d.key === b.key.slice(0, 3))) : []);
  const lines = $derived([...daily, ...trend].map((b) => ({ b, text: bestSentence(b, today), before: b.key.length === 3 ? beforeText(beforeOf(table, b.day), min) : '' })));

  const rows = $derived.by(() => {
    if (!table || part !== 'list') return [];
    const a = allTimeBests(table);
    const out = [];
    if (a.rhr) out.push({ id: 'rhr', label: t('Lowest resting pulse'), value: num(Math.round(a.rhr.value)), day: a.rhr.day });
    if (a.hrv) out.push({ id: 'hrv', label: t('Highest HRV'), value: `${num(Math.round(a.hrv.value))} ms`, day: a.hrv.day });
    const r = rideBests(table);
    if (r.time) out.push({ id: 'ride', label: t('Longest ride'), value: min(Math.round(r.time.value / 60)), day: r.time.day });
    if (r.hm) out.push({ id: 'hm', label: t('Most climbing on a ride'), value: `${num(Math.round(r.hm.value))} m`, day: r.hm.day });
    if (r.w20) out.push({ id: 'w20', label: t('Highest 20-minute power'), value: `${num(Math.round(r.w20.value))} W`, day: r.w20.day });
    return out;
  });
  const fresh = (day) => day >= shiftDays(today, -3);
</script>

{#if part === 'lines'}
  {#each lines as l (l.b.key)}
    <div class="best" data-best={l.b.key}>
      <p class="sen"><Trophy size={16} aria-hidden="true" /><span data-best-text>{l.text}</span></p>
      {#if l.before}<p class="sub" data-best-before>{l.before}</p>{/if}
    </div>
  {/each}
{:else if rows.length}
  <details class="how" data-best-list>
    <summary><Trophy size={16} aria-hidden="true" /><span>{t('My bests')}</span><ChevronDown class="cv" size={16} aria-hidden="true" /></summary>
    <p class="note">{t('Your best days since your records began. Only a look back, nothing you have to beat.')}</p>
    <ul>
      {#each rows as r (r.id)}
        <li data-best-row={r.id}><span class="lbl">{r.label}</span><strong>{r.value}</strong><span class="when">{fresh(r.day) ? `${dayText(r.day)} · ${t('new|best')}` : dayText(r.day)}</span></li>
      {/each}
    </ul>
  </details>
{/if}

<style>
  .best {
    display: grid;
    gap: 2px;
  }
  .sen {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 0;
    font-weight: 600;
  }
  .sen :global(svg) {
    flex: none;
    margin-top: 3px;
    color: var(--accent, currentColor);
  }
  .sub,
  .note {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .how summary {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
    cursor: pointer;
    color: var(--ink-2);
  }
  ul {
    list-style: none;
    margin: 6px 0 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }
  li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 12px;
    padding: 6px 0;
    border-top: 1px solid var(--line);
    font-size: var(--fs-small);
  }
  li .lbl {
    color: var(--ink-2);
  }
  li strong {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  li .when {
    grid-column: 1 / -1;
    color: var(--ink-3);
  }
</style>
