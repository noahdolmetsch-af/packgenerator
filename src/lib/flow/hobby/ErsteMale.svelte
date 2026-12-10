<script>
  /**
   * «Erste Male» (Noah «19» 09.12.2026) and «Vor einem Jahr» (Noah «21»): two quiet blocks in «Geschafft» on the milestones page (flow/erstemale.js).
   * Only things that happened or are still open, no ranking, no «behind». The blocks stay away while there is nothing to say.
   */
  import { dayWord } from './words.js';
  import { dauer } from '../../dauer.js';
  import { t, tn, num } from '../../i18n.svelte.js';
  let { firsts = null, back = [], today } = $props();
  const NAMES = {
    ride100: 'First ride over 100 km',
    climb1000: 'First ride with 1,000 m up',
    zone4: 'First time 10 minutes in zone 4',
  };
  const valueOf = (it) => (it.id === 'ride100' ? `${num(it.value)} km` : it.id === 'climb1000' ? `${num(it.value)} m` : dauer(it.value));
  const rows = $derived(firsts ? [...firsts.items.map((it) => ({ id: it.id, it })), ...firsts.open.map((id) => ({ id, it: null }))] : []);
</script>

{#if firsts && rows.length}
  <section aria-labelledby="first-h" data-first-times>
    <h3 id="first-h">{t('First times {year}', { year: firsts.year })}</h3>
    <ul class="ft">
      {#each rows as r (r.id)}
        <li data-first={r.id} class:open={!r.it}>
          <span>{t(NAMES[r.id])}</span>
          {#if r.it}<small>{valueOf(r.it)} · {dayWord(r.it.day, today)}</small>{:else}<small>{t('not yet|first')}</small>{/if}
        </li>
      {/each}
    </ul>
  </section>
{/if}

{#if back.length}
  <section aria-labelledby="back-h" data-year-back>
    <h3 id="back-h">{t('Around this date in earlier years')}<small>{t('the last 7 days then')}</small></h3>
    <ul class="ft">
      {#each back as y (y.years)}
        <li data-back={y.years}>
          <span>{tn(y.years, 'A year ago', '{n} years ago')}</span>
          <small>{y.km ? `${num(y.km)} km · ` : ''}{dauer(y.min)} · {tn(y.days, '{n} active day', '{n} active days')}{#if y.longest}{' · '}{t('longest ride {km} km', { km: num(y.longest.km) })}{/if}</small>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  h3 {
    margin: 0 0 var(--sp-2);
    font: 700 var(--fs-section) / 1.25 var(--font-body);
  }
  h3 small {
    margin-left: var(--sp-2);
    font-weight: 400;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ft {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .ft li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2px 12px;
    min-width: 0;
  }
  .ft small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ft li.open span {
    color: var(--ink-3);
  }
</style>
