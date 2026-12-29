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
  import { fromOf, valueQuestions, valuesOf, valueTiles, inRange } from '../../lib/flow/auswertung.js';
  import { dayName } from '../../lib/flow/auswertung/words.js';
  import { unitText } from '../../lib/abfragen/words.js';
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
  const isScale = $derived(qNow?.q?.form?.kind === 'scale');
  const qName = $derived(qNow ? qText(qNow.q) : '');
  const dv = $derived({ vals, from, to: today, scale: isScale, title: qName });
  // the unit as a word (cups → Tassen); «bpm» stays short, the long word would fill a tile
  const unit = $derived(qNow?.q?.form?.unit ? ` ${qNow.q.form.unit === 'bpm' ? 'bpm' : unitText(qNow.q.form.unit)}` : '');
  // one cup is «1 Tasse», not «1 Tassen»
  const withUnit = (v) => `${num(v)}${v === 1 && qNow?.q?.form?.unit === 'cups' ? ` ${t('cup|unit')}` : unit}`;

  // how many answers each question has in a period: the list says it, so nobody picks an empty question blind
  const valsOf = $derived(new Map(qs.map((x) => [x.qid, valuesOf(hist?.rows ?? [], x.qid)])));
  const countIn = (qid, key) => inRange(valsOf.get(qid) ?? [], fromOf(today, daysOf(key)), today).length;
  const list = $derived(qs.map((x) => ({ ...x, c: countIn(x.qid, span) })).sort((a, b) => b.c - a.c || b.n - a.n));
  // an empty period: the next longer one that has answers
  const longer = $derived(qNow && !vk.n ? SPANS.find((s) => s.days > period && countIn(qNow.qid, s.key) > 0) ?? null : null);
  // opening without a period in the address: the shortest period that has answers (a question with a few answers is not shown empty)
  const hasP = params.get('p') != null;
  let autoDone = false;
  $effect(() => {
    if (hasP || autoDone || !qNow || hist === undefined) return;
    autoDone = true;
    if (!countIn(qNow.qid, span)) {
      const k = SPANS.find((s) => countIn(qNow.qid, s.key) > 0)?.key;
      if (k) span = k;
    }
  });
</script>

<div class="ta">
  <header class="ph">
    <Crumb path={[{ href: '#/auswerten', label: t('Analysis|place') }]} here={t('Answers evaluated|tab')} />
    <PageHead title={t('Answers evaluated|tab')} sub={t('your check answers · only to look at')} />
  </header>

  {#if hist === undefined}
    <p class="hint" role="status">{t('Loading …')}</p>
  {:else if !qs.length}
    <Empty text={t('No answer with a number yet. They show up here as soon as you answer a check question.')} action={{ label: t('To the questions'), href: '#/auswerten/fragen' }}>
      <a href="#/auswerten/sportjahr">{t('Ticks: Sports year')}</a>
    </Empty>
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
            {#each list as x (x.qid)}<option value={x.qid}>{num(x.c)} · {qText(x.q)}</option>{/each}
          </select>
        </label>
      {/if}
    </div>

    {#if qNow}
      {#if vk.n}
        <div class="card vq" data-section="values">
          <h2 class="qh" data-q-name>{qName}</h2>
          <p class="qs">{isScale ? t('Answer from 1 to 10') : unit ? t('Answer in {unit}', { unit: unit.trim() }) : t('Answer as a number')}</p>
          <div class="vals num">
            <span data-val="n"><b>{num(vk.n)}</b><small>{vk.n === 1 ? t('Answer') : t('Answers')}</small></span>
            <span data-val="days"><b>{num(vk.days)}</b><small>{t('Days with an answer|tk')}</small></span>
            <span data-val="mean"><b>{vk.mean == null ? '–' : withUnit(vk.mean)}</b><small>Ø</small></span>
            <span data-val="min"><b>{vk.min == null ? '–' : withUnit(vk.min)}</b><small>{t('Lowest answer|tk')}</small></span>
            <span data-val="max"><b>{vk.max == null ? '–' : withUnit(vk.max)}</b><small>{t('Highest answer|tk')}</small></span>
            {#if vk.last}<span data-val="last"><b>{withUnit(vk.last.v)}</b><small>{t('Last answer|tk')} · {dayName(vk.last.day)}</small></span>{/if}
          </div>
        </div>
        <AnswerAnalyses d={dv} />
      {:else}
        <div class="card vq" data-section="values" data-empty-period>
          <h2 class="qh" data-q-name>{qName}</h2>
          {#if longer}
            <Empty size="klein" text={t('No answer to this question in {span} yet. In {next} there are {n}.', { span: t(SPANS.find((s) => s.key === span)?.name ?? ''), next: t(longer.name), n: num(countIn(qNow.qid, longer.key)) })} action={{ label: t('Show {span}', { span: t(longer.name) }), onclick: () => (span = longer.key) }} />
          {:else}
            <p class="hint" role="status">{t('No answer in this period. Choose a longer period or another question.')}</p>
          {/if}
        </div>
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
  .vq {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px;
    min-width: 0;
  }
  .qh {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
    overflow-wrap: break-word;
  }
  .qs {
    margin: 0 0 6px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .vals {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 8px;
  }
  /* phone: three tiles in a row, two rows instead of three, so the first diagram is higher up */
  @media (max-width: 560px) {
    .vals {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }
    .vals span {
      padding: 8px 9px;
    }
    .vals small {
      overflow-wrap: break-word;
    }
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
