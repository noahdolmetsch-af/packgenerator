<script>
  /**
   * «Aus deinen Antworten» (Noah «2a» 08.12.2026, Paket «Antworten überall nutzen»): the small sign under a number or a sentence that comes from
   * your answers of «Wi gaht's?», for example «Aus deinen Antworten · 22 von 30 Tagen». One tap opens the window with the answers behind it,
   * how it was counted and the way to all answers. Observation only. rows: the history (abdb.js historyQuery); qids: the questions behind
   * the number; of: the days that count; n: the days with an answer; how: one sentence for «How it was counted».
   */
  import { tn, t, num } from '../i18n.svelte.js';
  import ChartSheet from '../charts/ChartSheet.svelte';
  import { QUESTION } from '../abfragen.js';
  import { qText, dayShort } from '../abfragen/words.js';
  import { lastAnswers } from './nutzung.js';
  import { SHORT } from '../abfragen/kern.js';

  let { rows = [], qids = [], n = null, of = null, unit = 'days', how = '', title = '' } = $props();
  let open = $state(false);
  const last = $derived(lastAnswers(rows, qids, 8));
  const label = $derived(n == null ? t('From your answers') : of ? t('From your answers · {n} of {m} days', { n: num(n), m: num(of) }) : unit === 'weeks' ? tn(n, 'From your answers · {n} week', 'From your answers · {n} weeks') : tn(n, 'From your answers · {n} day', 'From your answers · {n} days'));
  const nameOf = (qid) => (SHORT[qid] ? t(SHORT[qid]) : qText(QUESTION[qid]) || qid);
  const several = $derived(new Set(last.map((a) => a.qid)).size > 1);
</script>

<button type="button" class="zeichen" onclick={() => (open = true)} aria-haspopup="dialog" data-aus-antworten>{label}</button>

{#if open}
  <ChartSheet kicker={t('From your answers')} title={title || t('Your answers behind this')} onclose={() => (open = false)}>
    {#if how}<p class="how">{how}</p>{/if}
    {#if last.length}
      <ul class="list" data-aus-antworten-list>
        {#each last as a (a.id)}
          <li><span class="d">{dayShort(a.day)}</span><span class="q">{several ? nameOf(a.qid) : ''}</span><b class="num">{num(a.value)}</b></li>
        {/each}
      </ul>
    {/if}
    <p class="cap">{t('Scale 1–10. Only what goes together, never a cause.')}</p>
    <a class="btn" href="#/me/history" data-aus-antworten-alle>{t('See all answers')}</a>
  </ChartSheet>
{/if}

<style>
  .zeichen {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    align-self: flex-start;
    max-width: 100%;
    margin: 0;
    padding: 3px 10px;
    border: 0;
    border-radius: 999px;
    background: var(--accent-soft);
    color: var(--accent);
    font: inherit;
    font-size: var(--fs-small);
    font-weight: 600;
    line-height: 1.35;
    text-align: left;
    cursor: pointer;
  }
  .zeichen::before {
    content: '';
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
  }
  /* the finger needs 44 px, the pill stays small */
  .zeichen::after {
    content: '';
    position: absolute;
    inset: -8px -4px;
  }
  .how,
  .cap {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
  }
  .list li {
    display: grid;
    grid-template-columns: 7.5em minmax(0, 1fr) auto;
    gap: 10px;
    padding: 7px 0;
    border-top: 1px solid var(--line);
    font-size: var(--fs-small);
  }
  .q {
    min-width: 0;
    overflow-wrap: break-word;
  }
</style>
