<script>
  /**
   * «Antworten ausgewertet» (was «Auswertung wie Training», Noah 20.10.2026): the answers of the check questions with a
   * number, evaluated like a ride: #/flow/auswertung?what=answers (&q=<question>&p=30|90|365). S5 (Noah 22.11.2026 «a»):
   * the ticks moved into the Sports year («Haken und Rhythmus»); the old address without answers leads there (nav.js,
   * redirectOf). Observation only. Loaded only when opened.
   */
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import Empty from '../../lib/ui/Empty.svelte';
  import AnaSheet from '../../lib/training/AnaSheet.svelte';
  import AnswerAnalyses from '../../lib/flow/auswertung/AnswerAnalyses.svelte';
  import { historyQuery } from '../../lib/abdb.js';
  import { QUESTION, configOf } from '../../lib/abfragen.js';
  import { qText } from '../../lib/abfragen/words.js';
  import { fromOf, valueQuestions, valuesOf, valueTiles } from '../../lib/flow/auswertung.js';
  import { spannen, fromOld, daysOf } from '../../lib/auswerten/spanne.js';
  import SpanneSchalter from '../../lib/auswerten/SpanneSchalter.svelte';
  import { t, num } from '../../lib/i18n.svelte.js';
  import { localDay } from '../../lib/localday.js';

  let { params = new URLSearchParams() } = $props();
  const today = localDay();

  // the same page for the answers of the Check-Fragen with a number
  const histQ = historyQuery();
  const hist = $derived($histQ);
  const own = $derived(configOf(hist?.cfg).own);
  const qs = $derived(valueQuestions(hist?.rows ?? []).map((x) => ({ ...x, q: QUESTION[x.qid] ?? own.find((o) => o.id === x.qid) ?? null })).filter((x) => x.q));
  let qid = $state(params.get('q') ?? '');
  const qNow = $derived(qs.find((x) => x.qid === qid) ?? qs[0] ?? null);
  const vals = $derived(qNow ? valuesOf(hist.rows, qNow.qid) : []);

  // the fixed switch «Verlauf» of Auswerten (Noah «5a» 13.12.2026, auswerten/spanne.js): 4 Wochen · 3 Monate · 1 Jahr · 2 Jahre;
  // an old address (p=30, p=90, p=365) opens the nearest span
  const SPANS = spannen();
  let span = $state(fromOld(params.get('p'), SPANS.map((s) => s.key), 'm3'));
  const period = $derived(daysOf(span));
  // the choice stays in the address, so «Zurück» and a reload come back to it
  $effect(() => {
    const s = new URLSearchParams({ what: 'answers' });
    if (qNow) s.set('q', qNow.qid);
    if (span !== 'm3') s.set('p', span);
    try {
      history.replaceState(history.state, '', `${location.pathname}${location.search}#/flow/auswertung?${s.toString()}`);
    } catch {
      /* a test page without history */
    }
  });

  const from = $derived(fromOf(today, period));
  const vk = $derived(valueTiles(vals, from, today));
  const dv = $derived({ vals, from, to: today, scale: qNow?.q?.form?.kind === 'scale' });
  const unit = $derived(qNow?.q?.form?.unit ? ` ${qNow.q.form.unit}` : '');
</script>

<div class="ta">
  <header class="ph">
    <Crumb path={[{ href: '#/auswerten', label: t('Analysis|place') }]} here={t('Answers evaluated|tab')} />
    <PageHead title={t('Answers evaluated|tab')} sub={t('your answers to the check questions · only to look at, nothing is rated')} />
  </header>

  {#if hist === undefined}
    <p class="hint" role="status">{t('Loading …')}</p>
  {:else if !qs.length}
    <Empty text={t('No answer with a number yet. Your ticks are evaluated in the Sports year.')} action={{ label: t('Sports year'), href: '#/auswerten/sportjahr' }} />
  {:else}
    <div class="pick card">
      <div class="pr">
        <span class="pl" id="tk-period">{t('Period|tk')}</span>
        <SpanneSchalter value={span} onchange={(v) => (span = v)} labelledby="tk-period" />
      </div>
      {#if qNow}
        <label class="pr">
          <span class="pl">{t('Question|tk')}</span>
          <select class="inp" value={qNow.qid} onchange={(e) => (qid = e.currentTarget.value)} data-tk-q>
            {#each qs as x (x.qid)}<option value={x.qid}>{qText(x.q)}</option>{/each}
          </select>
        </label>
      {/if}
    </div>

    {#if qNow}
      <div class="card vals num" data-section="values">
        <span data-val="n"><b>{num(vk.n)}</b><small>{t('Answers')}</small></span>
        <span data-val="days"><b>{num(vk.days)}</b><small>{t('Days|tk')}</small></span>
        <span data-val="mean"><b>{vk.mean == null ? '–' : `${num(vk.mean)}${unit}`}</b><small>Ø</small></span>
        <span data-val="min"><b>{vk.min == null ? '–' : `${num(vk.min)}${unit}`}</b><small>{t('Lowest|an')}</small></span>
        <span data-val="max"><b>{vk.max == null ? '–' : `${num(vk.max)}${unit}`}</b><small>{t('Highest|an')}</small></span>
        {#if vk.last}<span data-val="last"><b>{num(vk.last.v)}{unit}</b><small>{t('Last answer|tk')}</small></span>{/if}
      </div>
      {#if vk.n}
        <AnswerAnalyses d={dv} />
      {:else}
        <p class="hint" role="status">{t('No answer in this period. Choose a longer period or another question.')}</p>
      {/if}
    {/if}
  {/if}
</div>
<AnaSheet />

<style>
  .ta {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 1240px;
    margin: 0 auto;
    min-width: 0;
  }
  .ta :global(.pagehead) {
    margin: 0;
  }
  .pick {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 24px;
    padding: 14px 16px;
  }
  .pr {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .pl {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .pick select {
    min-width: 220px;
    max-width: 100%;
  }
  .vals {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 8px;
    padding: 16px;
  }
  .vals span {
    display: flex;
    flex-direction: column;
    padding: 10px 12px;
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  .vals b {
    font: 700 var(--fs-sub) / 1.25 var(--font-body);
  }
  .vals small {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .hint {
    margin: -8px 2px 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
