<script>
  import KlappZeile from '../ui/KlappZeile.svelte';
  /**
   * One question of «Fragen» as the page and the assistant show it: the answer in one sentence, its limit, the calm line «Stand»,
   * «Why? How it was counted» and «More about this». `slim`: a question that still needs data is one slim row («Needs 5 more days
   * with a ride»); a tap opens the sentence with its numbers, the limit, how it is counted and the way on. `row` (Stand, Noah
   * «Freigeben» 15.12.2026, Fund F-12): an answered question as one row, the question and the start of its answer in one line; a tap
   * opens the whole card (answer, limit, «Stand», how it is counted, the way on). The words come from
   * saetze.js, the answer from `answerOf` (fragen.js): nothing is counted here.
   */
  import { ChevronDown } from '@lucide/svelte';
  import { GROUP, ASK, sentence, limit, HOW, more, need } from './saetze.js';
  import { t } from '../i18n.svelte.js';
  import ErkenntnisBeleg from '../erkenntnisse/ErkenntnisBeleg.svelte';
  import { questionBeleg } from '../erkenntnisse/beleg.js';

  let { q, a, stand = '', slim = false, row = false, calm = false, noGroup = false } = $props();
  const m = $derived(more(q.key, a));
  // «Erkenntniskarten» (P1 Soll-Ist, Noah «3b» 16.12.2026): how sure and how many days stand behind the answer, the same line as on Wochenblick, Verlauf and Gut tut
  const beleg = $derived(questionBeleg(q.key, a));
  // `calm` (Noah «Ja» 01.01.2027, Impeccable-Test Auswerten): the page «Fragen» says «Beobachtung, keine Ursache.» once under its title,
  // so a card leaves the same opening words out and keeps only what is its own (the number of days).
  const lim = $derived.by(() => {
    const full = limit(q.key, a);
    const lead = `${t('Observation, not a cause.')} `;
    return calm && full.startsWith(lead) ? full.slice(lead.length) : full;
  });
</script>

{#if slim}
  <div class="slim" data-frage={q.key} data-state={a.state}>
    <details>
      <summary>
        <span class="sm"><b>{ASK[q.key]()}</b><small data-frage-braucht>{need(q.key, a)}</small></span>
        <ChevronDown size={20} aria-hidden="true" />
      </summary>
      <div class="sb">
        <p class="ans few" data-frage-antwort>{sentence(q.key, a)}</p>
        <ErkenntnisBeleg b={beleg} />
        <p class="lim">{limit(q.key, a)}</p>
        <p class="lim">{HOW[q.key]()}</p>
        {#if m}<a class="more" href={m.href} data-frage-mehr>{t('More about this')}: {m.label} ›</a>{/if}
      </div>
    </details>
  </div>
{:else if row}
  <div class="slim row" data-frage={q.key} data-state={a.state} data-frage-zeile>
    <details>
      <summary>
        <span class="sm"><b>{ASK[q.key]()}</b><small class="pre" data-frage-kurz>{sentence(q.key, a)}</small></span>
        <ChevronDown size={20} aria-hidden="true" />
      </summary>
      <div class="sb">
        <p class="ans" data-frage-antwort>{sentence(q.key, a)}</p>
        <ErkenntnisBeleg b={beleg} />
        <p class="lim">{limit(q.key, a)}</p>
        {#if stand}<p class="stand" data-frage-stand>{stand}</p>{/if}
        <p class="lim">{HOW[q.key]()}</p>
        {#if m}<a class="more" href={m.href} data-frage-mehr>{t('More about this')}: {m.label} ›</a>{/if}
      </div>
    </details>
  </div>
{:else}
  <div class="card q" data-frage={q.key} data-state={a.state}>
    {#if !noGroup}<p class="g">{GROUP[q.group]()}</p>{/if}
    <h2 class="ask-t">{ASK[q.key]()}</h2>
    <p class="ans" data-frage-antwort>{sentence(q.key, a)}</p>
    <ErkenntnisBeleg b={beleg} />
    <p class="lim">{lim}</p>
    {#if stand}<p class="stand" data-frage-stand>{stand}</p>{/if}
    <details class="why">
      <KlappZeile>{t('Why? How it was counted')}</KlappZeile>
      <p>{HOW[q.key]()}</p>
    </details>
    {#if m}<a class="more" href={m.href} data-frage-mehr>{t('More about this')}: {m.label} ›</a>{/if}
  </div>
{/if}

<style>
  .q {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    min-width: 0;
  }
  .g {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-weight: 500;
  }
  .ask-t {
    margin: 0;
    font: 600 var(--fs-h3, 1.05rem) / 1.3 var(--font-body);
  }
  .ans {
    margin: 0;
    line-height: 1.5;
  }
  .ans.few {
    color: var(--ink-2);
  }
  .lim {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .stand {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .slim {
    border: 1px solid var(--line);
    border-radius: var(--r-lg, 14px);
    min-width: 0;
  }
  .slim summary {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    min-height: var(--row);
    padding: var(--sp-2) var(--sp-4);
    cursor: pointer;
    list-style: none;
    color: var(--ink-3);
  }
  .slim summary::-webkit-details-marker {
    display: none;
  }
  .slim .sm {
    flex: 1;
    min-width: 0;
    line-height: 1.35;
  }
  .slim .sm b {
    display: block;
    color: var(--ink);
    font-weight: 500;
  }
  .slim .sm small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  /* the answer in one line; the whole sentence stands in the opened row */
  .slim .sm .pre {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: var(--ink-2);
  }
  .slim details[open] .pre {
    display: none;
  }
  .slim details[open] summary :global(svg) {
    transform: rotate(180deg);
  }
  .sb {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    padding: 0 var(--sp-4) var(--sp-2);
  }
  .why p {
    margin: 0 0 var(--sp-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .more {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--ink);
    font-size: var(--fs-small);
    font-weight: 500;
  }
</style>
