<script>
  /**
   * «Datenvertrag» (P0 aus Noahs Entwurf «Auswerten Soll-Ist», Noah «3b» 16.12.2026): on Datenquellen, behind the closed line
   * «Pro Wert · letzte 12 Monate», every value of the Analyse with the days of the last 12 months that have one (the same count as
   * the source line on its page, `coverageOf` in auswerten/kennzahlen.js). Mounted only when the line is open, because it loads the
   * Analyse data. Values without a single day stay out and are counted in one quiet line.
   */
  import { ChevronRight } from '@lucide/svelte';
  import { analyseData } from '../analyse/data.svelte.js';
  import { analyseGroups } from '../analyse/catalog.js';
  import { windowOf } from '../analyse/detail.js';
  import { addDays } from '../analyse.js';
  import { contractOf, coverageOf, MIN } from '../auswerten/kennzahlen.js';
  import { t, num, locale } from '../i18n.svelte.js';

  const data = analyseData({ from: () => addDays(data.today, -400) });
  const days = windowOf('y', addDays(data.today, -1)).days;
  const groups = $derived(
    data.loading
      ? []
      : analyseGroups({ table: data.table, weights: data.weights, ctx: data.ctx, acts: data.acts, log: data.log, ownKeys: data.ownKeys })
          .map((g) => ({ key: g.key, name: g.name, rows: g.items.filter((it) => it.get && contractOf(it)).map((it) => ({ it, c: coverageOf(days, it.get, { sum: !!it.sum }) })) }))
          .map((g) => ({ ...g, empty: g.rows.filter((r) => !r.c.n).length, rows: g.rows.filter((r) => r.c.n) })),
  );
  const empty = $derived(groups.reduce((a, g) => a + g.empty, 0));
  const day = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const note = (r) => (r.c.status === 'old' ? t('No new value since {day}.|vertrag', { day: day(r.c.last) }) : r.c.status === 'few' ? t('Too few days for your usual range yet (from {n} days).|vertrag', { n: num(MIN) }) : '');
</script>

{#if data.loading}
  <p class="pw-wait">{t('Loading …')}</p>
{:else}
  {#each groups.filter((g) => g.rows.length) as g (g.key)}
    <h3 class="pw-g">{g.name}</h3>
    <ul class="pw" data-prowert={g.key}>
      {#each g.rows as r (r.it.key)}
        <li>
          <a href={r.it.href} data-prowert-row={r.it.key}>
            <span class="pw-n">{r.it.name}</span>
            <span class="pw-v num">{r.it.sum ? t('{n} days|vertrag', { n: num(r.c.n) }) : `${num(r.c.n)} / ${num(r.c.of)}`}</span>
            <ChevronRight size={16} aria-hidden="true" />
            <span class="pw-bar" class:warn={r.c.status !== 'ok'} aria-hidden="true"><i style="width:{Math.round((r.c.n / r.c.of) * 100)}%"></i></span>
            {#if note(r)}<small class="pw-note" data-prowert-note>{note(r)}</small>{/if}
          </a>
        </li>
      {/each}
    </ul>
  {/each}
  {#if empty}<p class="pw-wait" data-prowert-empty>{t('{n} more values have no day in the last 12 months.|vertrag', { n: num(empty) })}</p>{/if}
{/if}

<style>
  .pw-g {
    margin: var(--sp-3) 0 var(--sp-1);
    font-size: var(--fs-small);
    color: var(--ink-3);
    font-weight: 600;
  }
  .pw {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .pw a {
    display: grid;
    grid-template-columns: 1fr auto auto;
    align-items: center;
    gap: 2px var(--sp-2);
    min-height: var(--row);
    padding: var(--sp-1) 0;
    color: inherit;
    text-decoration: none;
    border-top: 1px solid var(--line);
  }
  .pw li:first-child a {
    border-top: 0;
  }
  .pw-v {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .pw-bar {
    grid-column: 1 / -1;
    height: 4px;
    background: var(--line);
    overflow: hidden;
  }
  .pw-bar i {
    display: block;
    height: 100%;
    background: var(--ok, var(--accent));
  }
  .pw-bar.warn i {
    background: var(--warn, var(--ink-3));
  }
  .pw-note {
    grid-column: 1 / -1;
    color: var(--ink-3);
  }
  .pw-wait {
    margin: var(--sp-2) 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
