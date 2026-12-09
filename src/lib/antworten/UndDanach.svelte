<script>
  /**
   * «Und danach?» on a saved trip (Noah «1a» 08.12.2026): your battery and mood on the day after the trip next to your usual, from the answers of
   * «Wi gaht's?». Only with an answer after the trip and enough days before it (danach.js). Observation only. Shown for the whole trip, not for one day.
   * trip: the trip (startDate, end by tripEnd); today: the day of today.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { t, num } from '../i18n.svelte.js';
  import { addDays } from '../flow.js';
  import { SHORT } from '../abfragen/kern.js';
  import { danach, BASE_DAYS } from './danach.js';
  import AusAntworten from './AusAntworten.svelte';

  let { start = '', end = '', today = '' } = $props();
  const q = liveQuery(async () => (start && end ? await db.abAnswers.where('day').between(addDays(start, -BASE_DAYS), addDays(end, 2), true, true).toArray().catch(() => []) : []));
  const rows = $derived($q ?? []);
  const items = $derived(danach(rows, start, end, today));
  const word = (s) => (s === 'lower' ? t('lower than usual') : s === 'higher' ? t('higher than usual') : t('as usual'));
</script>

{#if items.length}
  <section class="rv-sec" aria-labelledby="danach-h" data-danach>
    <div class="rv-h"><div><h2 id="danach-h">{t('And afterwards?')}</h2><p class="rv-sub">{t('your answers on the day after the trip · only to look at')}</p></div></div>
    <ul class="rv-box">
      {#each items as x (x.qid)}
        <li class="rv-row" data-danach-row={x.qid}>
          <span class="rv-m"><span class="rv-t">{t(SHORT[x.qid])} · {t('Day {n} after', { n: x.after })}</span><small>{t('usually {n}', { n: num(x.usual) })}</small></span>
          <span class="mv"><b>{num(x.value)}</b> <small>{word(x.state)}</small></span>
        </li>
      {/each}
    </ul>
    <AusAntworten rows={rows} qids={items.map((x) => x.qid)} title={t('Your answers around the trip')} how={t('Your answer on the day after the trip, next to the middle of your answers in the 60 days before it. Only what goes together, never a cause.')} />
  </section>
{/if}
