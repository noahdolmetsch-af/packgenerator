<script>
  /**
   * «Und gestern Abend?» (Noah «1-5a» 19.12.2026, Frage 2a, Thread «Lücken in meinen Daten erfassen»): the evening questions of yesterday that
   * stayed open, asked once more in the morning (rules: gesternOf in kern.js). One question at a time, one tap answers; the answer is kept for
   * yesterday (saveAnswers, so the mood also lands in yesterday's daily check). «Nicht jetzt» puts them away for today.
   * Stands in the strip «Frage des Moments» on Heute (after the morning questions) and on the page of the morning round (#/check/morning).
   */
  import { liveQuery } from 'dexie';
  import { Check } from '@lucide/svelte';
  import { db } from '../db.js';
  import AnswerInput from './AnswerInput.svelte';
  import { saveAnswers, saveSnooze } from '../abdb.js';
  import { AB_KEY, AB_SNOOZE_KEY, answerRow, skipToday, stampOf } from '../abfragen.js';
  import { gesternOf, gesternKey, gesternId, GESTERN_RECENT_DAYS, SHORT } from './kern.js';
  import { askText } from './words.js';
  import { addDays } from '../flow.js';
  import { t, num } from '../i18n.svelte.js';

  let { today, open = $bindable(false), sep = false } = $props(); // sep: a line under it, where questions follow right below (#/check/morning)
  let now = $state(stampOf());
  $effect(() => {
    const id = setInterval(() => (now = stampOf()), 60_000);
    return () => clearInterval(id);
  });
  const query = $derived.by(() => {
    const from = addDays(today, -GESTERN_RECENT_DAYS);
    return liveQuery(async () => {
      const [cfg, snooze, answers, checks] = await Promise.all([
        db.settings.get(AB_KEY),
        db.settings.get(AB_SNOOZE_KEY),
        db.abAnswers.where('day').aboveOrEqual(from).toArray(),
        db.flowChecks.where('day').aboveOrEqual(from).toArray(),
      ]);
      return { cfg: cfg?.value ?? null, snooze: snooze?.value ?? {}, answers, checks };
    });
  });
  const data = $derived($query);
  const g = $derived(data ? gesternOf({ now, today, cfg: data.cfg, answers: data.answers, checks: data.checks, snooze: data.snooze }) : null);
  const cur = $derived(g?.next ?? null);
  const done = $derived(g ? g.items.filter((x) => x.done) : []);
  $effect(() => {
    open = !!cur;
  });
  let draft = $state(null);
  let saving = false;
  async function commit() {
    const q = cur?.q;
    const v = draft;
    if (!q || v == null || saving || !g) return;
    saving = true;
    try {
      // kept for yesterday, without a time of day (the evening reminder reads only answers with a time, erinnerung.js)
      const row = answerRow(q, v, { day: g.day });
      if (row) await saveAnswers([{ ...row, id: gesternId(q.id, g.day) }]);
    } finally {
      draft = null;
      saving = false;
    }
  }
  function notNow() {
    if (!g || !data) return;
    let sn = data.snooze ?? {};
    for (const x of g.items) if (!x.done) sn = { ...sn, ...skipToday({}, gesternKey(x.q.id), now) };
    saveSnooze(sn);
  }
  const valueText = (x) => (Number.isInteger(x.value) ? String(x.value) : num(x.value));
</script>

{#if g && (cur || done.length)}
  <div class="ga" class:sep data-gestern={cur ? 'open' : 'done'}>
    {#if cur}
      <div class="top">
        <small class="part">{t('And yesterday evening?')}</small>
        <button type="button" class="not" onclick={notNow} data-gestern-not>{t('Not now|gestern')}</button>
      </div>
      <b class="q">{askText(cur.q, g.day, data.cfg)}</b>
      <AnswerInput q={cur.q} bind:value={draft} id="ga-in" label={`${t('And yesterday evening?')} ${askText(cur.q, g.day, data.cfg)}`} quick onanswer={() => queueMicrotask(commit)} />
    {/if}
    {#if done.length}
      <ul class="dn" data-gestern-done>
        {#each done as x (x.q.id)}
          <li><Check size={16} strokeWidth={2.5} aria-hidden="true" /><span class="num">{t('{name} yesterday evening: {v}', { name: t(SHORT[x.q.id]), v: valueText(x) })}</span></li>
        {/each}
      </ul>
    {/if}
  </div>
{/if}

<style>
  .ga {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .ga.sep {
    padding-bottom: 12px;
    margin-bottom: 8px;
    border-bottom: 1px solid var(--line);
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .part {
    color: var(--ink-3);
    font: 600 var(--fs-tiny) / 1.3 var(--font-body);
  }
  .q {
    color: var(--ink);
    font: 650 var(--fs-sub) / 1.35 var(--font-body);
    text-wrap: pretty;
  }
  .not {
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
  .dn {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .dn li {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
  }
  .dn li span {
    flex: 1;
  }
</style>
