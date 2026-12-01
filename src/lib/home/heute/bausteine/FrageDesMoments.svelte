<script module>
  // «Frage des Moments» (Noah 30.11.2026 «1-5a», Thread «Wie geht's-Fragen täglich sichtbar machen»): ONE question at a time, straight on Heute,
  // answered with one tap and saved at once: morning sleep and battery, evening mood and satisfaction (rules in lib/abfragen/kern.js).
  // The window of the round stays («Weitere Fragen»). Everything is a suggestion: «Heute nicht» puts the questions away for today.
  export const slot = 'gruss';
  export const order = 3;
  export const show = (h) => h.ready && !h.editing && !h.emptyDevice;
</script>

<script>
  import { Check, ChevronRight, Hourglass } from '@lucide/svelte';
  import AnswerInput from '../../../abfragen/AnswerInput.svelte';
  import { abQuery, saveAnswers, saveSnooze, hintQuery } from '../../../abdb.js';
  import { answerRow, stampOf, skipToday, eveningEve, roundsOf, configOf, lastAnswer } from '../../../abfragen.js';
  import { momentOf, SHORT, waitFor, WAIT_NAME } from '../../../abfragen/kern.js';
  import { askText } from '../../../abfragen/words.js';
  import { addDays } from '../../../flow.js';
  import { t, tn, num } from '../../../i18n.svelte.js';
  import { heute } from '../kontext.js';

  const h = heute();
  const today = $derived(h.today);
  let now = $state(stampOf());
  $effect(() => {
    const id = setInterval(() => (now = stampOf()), 60_000);
    return () => clearInterval(id);
  });
  const query = $derived(abQuery(today));
  const data = $derived($query);
  const m = $derived(data ? momentOf({ now, today, cfg: data.cfg, answers: data.answers, checks: data.checks, snooze: data.snooze }) : null);

  // the question that is open: the next one, or the one you tapped «Change» on
  let changing = $state(null);
  let draft = $state(null);
  const cur = $derived(m ? (changing ? m.items.find((x) => x.q.id === changing) : m.next) : null);
  const done = $derived(m ? m.items.filter((x) => x.done && x.q.id !== changing) : []);
  const yesterday = (qid) => lastAnswer((data?.answers ?? []).filter((a) => a.day === addDays(today, -1)), qid)?.value ?? null;
  const valueText = (x) => (Number.isInteger(x.value) ? String(x.value) : num(x.value));
  const lineOf = (x) => (x.usual ? t('{name} {v} · your usual {u}', { name: t(SHORT[x.q.id]), v: valueText(x), u: num(x.usual.mean) }) : t('{name} {v}', { name: t(SHORT[x.q.id]), v: valueText(x) }));

  // «Sofort sehen, was die Antwort bringt» (Teil C): after an answer one quiet line says which link of «Zusammenhänge» your answers
  // feed and how many days it still needs («Noch 5 Tage bis Schlaf gegen Stimmung»). Worked out on this device, loaded only once something
  // is answered (the insights code stays out of the start), and only when a link is waiting.
  let waitData = $state(null);
  const answered = $derived(done.length > 0);
  $effect(() => {
    if (!answered) {
      waitData = null;
      return;
    }
    let gone = false;
    const sub = hintQuery().subscribe({
      next: async (hh) => {
        try {
          const E = await import('../../../erkenntnisse.js');
          if (gone) return;
          const ownAll = E.ownNumberQuestions(configOf(hh.cfg).own);
          const own = E.ownNumberQuestions(ownAll, hh.ownOff);
          const series = E.seriesOf({ rows: hh.rows, health: hh.health, log: hh.log, days: E.lastDays(today, E.WINDOW_DAYS + 1), weather: hh.weather, events: hh.events, own });
          const all = E.insights(series, today, { own });
          const waiting = E.soonOf(all, series, today).waiting.map(({ x, y, n }) => ({ x, y, n }));
          waitData = { waiting, minDays: E.MIN_DAYS, own: Object.fromEntries(ownAll.map((q) => [`own:${q.id}`, q.text])) };
        } catch {
          waitData = null;
        }
      },
      error: () => (waitData = null),
    });
    return () => {
      gone = true;
      sub.unsubscribe();
    };
  });
  const wait = $derived(waitData ? waitFor(waitData.waiting, done.map((x) => x.q.id), waitData.minDays, waitData.own) : null);
  const waitName = (k) => (WAIT_NAME[k] ? t(WAIT_NAME[k]) : (waitData?.own?.[k] ?? ''));

  let saving = false;
  async function commit() {
    const q = cur?.q;
    const v = draft;
    if (!q || v == null || saving) return;
    saving = true;
    try {
      const at = stampOf();
      const row = answerRow(q, v, { at });
      // one row per question and day: a changed answer replaces the one before
      if (row) await saveAnswers([{ ...row, id: `ab-kern-${q.id}-${today}` }]);
      changing = null;
    } finally {
      draft = null;
      saving = false;
    }
  }
  // «Not today»: the questions of this part are put away (the morning ones until the evening round, the evening ones for the day)
  function notToday() {
    if (!m || !data) return;
    const rounds = roundsOf(configOf(data.cfg).rounds);
    const until = m.part === 'evening' ? null : eveningEve(now, rounds);
    let sn = data.snooze ?? {};
    for (const x of m.items) {
      if (x.done) continue;
      sn = { ...sn, [x.q.id]: until ?? skipToday({}, x.q.id, now)[x.q.id] };
    }
    saveSnooze(sn);
  }
  const partName = $derived(m?.part === 'evening' ? t('Evening question|moment') : t('Morning question|moment'));
</script>

{#if m && (cur || done.length)}
  <section class="fm surf" aria-label={partName} data-moment={m.part} data-moment-state={cur ? 'open' : 'done'}>
    {#if cur}
      <div class="top">
        <small class="part">{partName}</small>
        {#if !changing}<button type="button" class="not" onclick={notToday} data-moment-not>{t('Not today|moment')}</button>{/if}
      </div>
      <b class="q" id="fm-q">{askText(cur.q, today, data.cfg)}</b>
      <AnswerInput q={cur.q} bind:value={draft} id="fm-in" label={askText(cur.q, today, data.cfg)} quick last={yesterday(cur.q.id)} onanswer={() => queueMicrotask(commit)} />
    {/if}
    {#if done.length}
      <ul class="dn" data-moment-done>
        {#each done as x (x.q.id)}
          <li><Check size={16} strokeWidth={2.5} aria-hidden="true" /><span class="num">{lineOf(x)}</span><button type="button" class="ch" onclick={() => (changing = x.q.id)} data-moment-change>{t('Change|moment')}</button></li>
        {/each}
      </ul>
    {/if}
    {#if wait}
      <a class="wait" href="#/me/insights" data-moment-wait><Hourglass size={16} aria-hidden="true" /><span>{tn(wait.left, 'Still {n} day until {a} against {b}', 'Still {n} days until {a} against {b}', { a: waitName(wait.x), b: waitName(wait.y) })}</span><ChevronRight size={16} aria-hidden="true" /></a>
    {/if}
    {#if !cur}
      <p class="thx" data-moment-thanks>{t('Thanks, enough for now.')}</p>
      <button type="button" class="more" onclick={() => h.askRound()} data-moment-more>{t('More questions|moment')}<ChevronRight size={16} aria-hidden="true" /></button>
    {/if}
  </section>
{/if}

<style>
  .fm {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 12px 0 4px;
    padding: 12px 14px;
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
  .not,
  .ch,
  .more {
    min-height: 44px;
    padding: 0 6px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }
  .more {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    text-decoration: none;
    color: var(--ink);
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
    min-height: 44px;
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
  }
  .dn li span {
    flex: 1;
  }
  .wait {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
    text-decoration: none;
  }
  .wait span {
    flex: 1;
  }
  .thx {
    margin: 0;
    color: var(--ink);
    font: 600 var(--fs-sub) / 1.35 var(--font-body);
  }
</style>
