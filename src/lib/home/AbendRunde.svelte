<script module>
  import { roundQuestions, fromChecks, dayOf, configOf } from '../abfragen.js';
  import { coreFirst, SHORT } from '../abfragen/kern.js';

  /**
   * «Die Abend-Runde in der Tageskarte» (Noah «1-5a» 11.12.2026, Thread «Wi gaht's + Datenanalyse»): the evening questions of «Wi gaht's?»
   * one after the other, straight in the card. Mood, satisfaction and battery first (coreFirst), then the rest of the evening list.
   * Pure: today's state of every question. answers / checks as abQuery gives them; snooze the «put away» record.
   * → [{ q, done, value, skipped }] in the order they are asked.
   */
  export function eveningItems({ cfg = null, today, answers = [], checks = [], snooze = {}, part = 'evening' } = {}) {
    if (!today) return [];
    const rows = [...answers, ...fromChecks(checks)];
    // your own order of the evening page (Noah 13.12.2026 «2a») wins; without one the core questions come first
    const list = roundQuestions(cfg, part, today, answers);
    return (configOf(cfg).roundOrder[part]?.length ? list : coreFirst(list, part))
      .map((d) => d.q)
      .filter((q) => q && !q.hello)
      .map((q) => {
        const mine = rows
          .filter((r) => r.day === today && r.qid === q.id && r.value != null)
          .sort((a, b) => String(a.at ?? '').localeCompare(String(b.at ?? '')))
          .at(-1);
        const put = snooze?.[q.id];
        return { q, done: !!mine, value: mine?.value ?? null, skipped: !mine && !!put && dayOf(put) >= today };
      });
  }
</script>

<script>
  import { Moon, Sun, ChevronLeft, ChevronRight } from '@lucide/svelte';
  import { FACE_QIDS } from '../abfragen/skala.js';
  import RoundTile from './RoundTile.svelte';
  import AnswerInput from '../abfragen/AnswerInput.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { abQuery, saveAnswers, saveSnooze, saveConfig } from '../abdb.js';
  import { answerRow, skipToday, lastAnswer, stampOf, setOn } from '../abfragen.js';
  import { askText } from '../abfragen/words.js';
  import { addDays } from '../flow.js';
  import { t, num } from '../i18n.svelte.js';
  import { heute } from './heute/kontext.js';

  // part: 'evening' (the card from 18:00) or 'midday' («Mittagsrunde», Noah «1a» 20.12.2026: a third round at 13:00, between 11:00 and 17:59)
  let { today, part = 'evening' } = $props();
  const midday = $derived(part === 'midday');
  const h = heute();
  const query = $derived(abQuery(today));
  const data = $derived($query);
  let now = $state(stampOf());
  $effect(() => {
    const id = setInterval(() => (now = stampOf()), 60_000);
    return () => clearInterval(id);
  });

  const items = $derived(data ? eveningItems({ cfg: data.cfg, today, answers: data.answers, checks: data.checks, snooze: data.snooze, part }) : []);
  // what the round on Heute said before (nothing falls away): today's goal and the values of the day, from the answers and the day's check
  const todays = $derived((data ? [...data.answers, ...fromChecks(data.checks)] : []).filter((r) => r.day === today && r.value != null));
  const vals = $derived(Object.keys(SHORT).map((qid) => ({ qid, v: lastAnswer(todays, qid)?.value ?? null })).filter((x) => x.v != null));
  const goal = $derived((() => {
    const g = lastAnswer(todays, 'ziele.ziel')?.value;
    return typeof g === 'string' ? g : '';
  })());
  const valueText = (v) => (Number.isInteger(v) ? String(v) : num(v));
  let changing = $state(null); // the question you went back to
  let draft = $state(null);
  const cur = $derived(changing ? (items.find((x) => x.q.id === changing) ?? null) : (items.find((x) => !x.done && !x.skipped) ?? null));
  const at = $derived(cur ? items.indexOf(cur) : items.length);
  const answered = $derived(items.filter((x) => x.done).length);
  const handled = $derived(items.filter((x) => x.done || x.skipped).length);
  const yesterday = (qid) => lastAnswer((data?.answers ?? []).filter((a) => a.day === addDays(today, -1)), qid)?.value ?? null;
  // chips (one choice) and yes/no have no «one tap moves on» of their own like the five steps: a pick moves on by itself too
  const auto = $derived(cur ? (cur.q.form.kind === 'yesno' || (cur.q.form.kind === 'chips' && !cur.q.form.multi && !cur.q.form.note)) : false);
  const needsNext = $derived(!!cur && !(cur.q.form.kind === 'scale') && !auto);

  let saving = false;
  async function commit() {
    const q = cur?.q;
    const v = draft;
    if (!q || v == null || saving) return;
    saving = true;
    try {
      const row = answerRow(q, v, { at: stampOf() });
      // one row per question and day, like the strip on Heute: a changed answer replaces the one before
      if (row) await saveAnswers([{ ...row, id: `ab-kern-${q.id}-${today}` }]);
      changing = null;
    } finally {
      draft = null;
      saving = false;
    }
  }
  $effect(() => {
    if (auto && draft != null) queueMicrotask(commit);
  });

  const snoozeOf = () => ({ ...(data?.snooze ?? {}) });
  function skip() {
    if (!cur) return;
    if (changing) {
      changing = null;
      draft = null;
      return;
    }
    saveSnooze({ ...snoozeOf(), [cur.q.id]: skipToday({}, cur.q.id, now)[cur.q.id] });
    draft = null;
  }
  // «Not now»: everything of the evening that is not answered waits for tomorrow
  function notNow() {
    let sn = snoozeOf();
    for (const x of items) if (!x.done) sn = { ...sn, [x.q.id]: skipToday({}, x.q.id, now)[x.q.id] };
    saveSnooze(sn);
    changing = null;
    draft = null;
  }
  function askAgain() {
    const sn = snoozeOf();
    for (const x of items) if (!x.done) delete sn[x.q.id];
    saveSnooze(sn);
  }
  // «Ausblenden» (Noah «2c» 20.12.2026): hide a question right in the round; Undo for 8 seconds, back on under Ich › Wi gaht's (the group's switch)
  async function hideCur() {
    const q = cur?.q;
    if (!q) return;
    const before = configOf(data?.cfg);
    await saveConfig(setOn(before, q.id, false, stampOf()));
    draft = null;
    changing = null;
    offerDone(t('«{q}» is hidden. You can switch it on again under Ich › Wi gaht\'s.', { q: askText(q, today, before) }), () => saveConfig(before));
  }
  // one step back: the question before this one (also after the last one)
  function back() {
    const prev = items[(cur ? at : items.length) - 1];
    if (!prev) return;
    if (prev.skipped) {
      const sn = snoozeOf();
      delete sn[prev.q.id];
      saveSnooze(sn);
    }
    draft = null;
    changing = prev.q.id;
  }
</script>

{#if data && !items.length && !midday}
  <RoundTile {today} size="w" />
{:else if data && !items.length}
  <!-- no midday question is on: nothing to show -->
{:else}
  <div class="ar" data-evening-round data-round-part={part} data-evening-state={!data ? 'wait' : cur ? 'open' : 'done'}>
    <div class="top">
      <!-- the title opens the whole evening page («Abend-Rückblick», #/check/evening): nothing of the page falls away -->
      {#if midday}
        <span class="hd" data-midday-title><Sun size={16} aria-hidden="true" />{t('Midday round')}</span>
      {:else}
        <a class="hd" href="#/check/evening" data-evening-page><Moon size={16} aria-hidden="true" />{t('Evening round')}<ChevronRight size={14} aria-hidden="true" /></a>
      {/if}
      {#if cur}<small class="num" data-evening-step>{t('Question {n} of {m}', { n: at + 1, m: items.length })}</small>{/if}
    </div>
    {#if data && items.length}
      <div class="bar" role="progressbar" aria-label={midday ? t('Midday round') : t('Evening round')} aria-valuemin="0" aria-valuemax={items.length} aria-valuenow={handled}><i style="width: {Math.round((handled / items.length) * 100)}%"></i></div>
    {/if}
    {#if cur}
      <ItemMenu name={askText(cur.q, today, data.cfg)} verbs={{ hide: { run: hideCur, explain: 'Off this round. You switch it on again under Ich › Wi gaht\'s.' } }}>
        <b class="q" id="ar-q">{askText(cur.q, today, data.cfg)}</b>
      </ItemMenu>
      {#key cur.q.id}
        <AnswerInput q={cur.q} bind:value={draft} id="ar-in" label={askText(cur.q, today, data.cfg)} quick faces={FACE_QIDS.has(cur.q.id)} last={yesterday(cur.q.id)} onanswer={() => queueMicrotask(commit)} />
      {/key}
      <div class="acts">
        {#if needsNext}<button type="button" class="btn hi" disabled={draft == null} onclick={commit} data-evening-next>{t('Next|round')}</button>{/if}
        {#if at > 0}<button type="button" class="l" onclick={back} data-evening-back><ChevronLeft size={14} aria-hidden="true" />{t('Back|round')}</button>{/if}
        <button type="button" class="l" onclick={skip} data-evening-skip>{t('Skip|abendrunde')}</button>
        {#if !changing}<button type="button" class="l" onclick={notNow} data-evening-not>{t('Not now|abendrunde')}</button>{/if}
        <button type="button" class="l" onclick={() => h?.askRound?.()} data-moment-more>{t('More questions|moment')}<ChevronRight size={14} aria-hidden="true" /></button>
      </div>
    {:else if data}
      <p class="done" data-evening-done>
        {#if answered}
          <b>{midday ? t('Done for now.') : t('Good night.')}</b>{' '}{t('{n} of {m} answered.', { n: answered, m: items.length })}
        {:else}
          <b>{midday ? t('Not asked at midday.') : t('Not asked tonight.')}</b>
        {/if}
      </p>
      {#if vals.length || goal}
        <p class="sum num" data-evening-sum>{[...vals.map((x) => t('{name} {v}', { name: t(SHORT[x.qid]), v: valueText(x.v) })), goal ? t('Goal: {goal}', { goal }) : ''].filter(Boolean).join(' · ')}</p>
      {/if}
      <div class="acts">
        {#if answered}<button type="button" class="l" onclick={back} data-evening-back><ChevronLeft size={14} aria-hidden="true" />{t('Back|round')}</button>{/if}
        {#if items.some((x) => x.skipped)}<button type="button" class="l" onclick={askAgain} data-evening-again>{t('Ask the rest now|abendrunde')}</button>{/if}
        <button type="button" class="l" onclick={() => h?.askRound?.()} data-moment-more>{t('More questions|moment')}<ChevronRight size={14} aria-hidden="true" /></button>
      </div>
    {/if}
  </div>
{/if}

<style>
  .ar {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
  }
  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
  }
  .hd {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap-sq);
    color: var(--ink);
    font-weight: 600;
    text-decoration: none;
  }
  .hd :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .top small {
    margin-left: auto;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
    font-weight: 500;
  }
  .bar {
    height: 4px;
    border-radius: 999px;
    background: var(--paper-2);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: var(--accent);
    transition: width 0.2s ease;
  }
  .q {
    color: var(--ink);
    font: 650 var(--fs-sub) / 1.35 var(--font-body);
    text-wrap: pretty;
  }
  /* «Frage in der Tageskarte sichtbarer» (Noah «b» 28.12.2026): while a question is open it is the loudest thing of the card: the field is
     tinted (TagesKarte.svelte), the label is in the accent colour, the bar is easy to see, the question is big */
  .ar[data-evening-state='open'] .hd {
    color: var(--accent);
    font-weight: 650;
  }
  .ar[data-evening-state='open'] .hd :global(svg) {
    color: var(--accent);
  }
  .ar[data-evening-state='open'] .top small {
    color: var(--ink-2);
  }
  .ar[data-evening-state='open'] .bar {
    height: 6px;
    background: color-mix(in srgb, var(--accent) 20%, var(--paper));
  }
  .ar[data-evening-state='open'] .q {
    font-size: var(--fs-section);
    line-height: 1.25;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 6px;
  }
  .acts .btn {
    flex: 1 1 100%;
  }
  .l {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    padding: 0 6px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }
  .done {
    margin: 0;
    color: var(--ink-2);
    font: 500 var(--fs-body) / 1.4 var(--font-body);
  }
  .done b {
    color: var(--ink);
  }
  .sum {
    margin: 0;
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.4 var(--font-body);
    overflow-wrap: break-word;
  }
</style>
