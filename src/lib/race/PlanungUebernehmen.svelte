<script>
  /**
   * «Rennplanung» (Noah 05.12.2026 «4a», step 5): take the planning of another race over into this one. You choose which race
   * and what comes along (lists, notes, ticks, lights, reminders); afterwards «Undo» puts everything back as it was.
   * ctx = the race page's context, onclose.
   */
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { db } from '../db.js';
  import { addTodo, removeTodo } from '../merkendb.js';
  import { putRace } from './store.js';
  import { POINTS, TAKE, takeCounts, takeOverPlan, remindPatch, remindDay } from './planung-lib.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { ctx, onclose } = $props();
  let dialog;
  $effect(() => {
    dialog.showModal();
  });

  // the other races that have something planned
  const others = $derived(
    (ctx.trips ?? [])
      .filter((tr) => tr.id !== ctx.trip.id && ctx.races?.[tr.id])
      .map((tr) => ({ trip: tr, counts: takeCounts(ctx.races[tr.id]) }))
      .filter((o) => Object.values(o.counts).some((n) => n > 0))
      .sort((a, b) => String(b.trip.startDate ?? '').localeCompare(String(a.trip.startDate ?? '')))
  );
  let pickId = $state('');
  const pick = $derived(others.find((o) => o.trip.id === pickId) ?? others[0] ?? null);
  let off = $state({});
  const what = $derived(Object.fromEntries(TAKE.map((x) => [x.k, !!pick && pick.counts[x.k] > 0 && !off[x.k]])));
  const total = $derived(pick ? TAKE.reduce((a, x) => a + (what[x.k] ? pick.counts[x.k] : 0), 0) : 0);
  let busy = $state(false);

  async function take() {
    if (!pick || busy || !total) return;
    busy = true;
    const other = ctx.races[pick.trip.id];
    const choice = { ...what };
    const name = pick.trip.title;
    const start = ctx.trip.startDate ?? '';
    // the reminders become to-dos for the days of this race; those without a day (no start date yet) stay as a wish without a to-do
    const made = [];
    for (const r of takeOverPlan(ctx.stored, other, choice).reminds) {
      const day = remindDay(start, r.when);
      const title = POINTS.find((p) => p.key === r.key)?.title ?? r.key;
      const todo = day ? await addTodo(db, { text: t('{title}: {race}', { title: t(title), race: ctx.trip.title }), due: day, remind: { at: '08:00', before: 0 }, area: 'trips', src: `planung:${ctx.trip.id}:${r.key}` }) : null;
      made.push({ key: r.key, when: r.when, day, todoId: todo?.todo?.id ?? null });
    }
    const before = await ctx.save((cur) => {
      let next = { ...cur, ...takeOverPlan(cur, other, choice).patch };
      for (const m of made) if (!(cur.planung?.remind ?? {})[m.key]) next = { ...next, ...remindPatch(next, m.key, { when: m.when, day: m.day, todoId: m.todoId }) };
      return next;
    });
    const id = ctx.trip.id;
    offerDone(t('Took over from «{name}».', { name }), async () => {
      await putRace(id, before);
      for (const m of made) if (m.todoId) await removeTodo(db, m.todoId, { trash: false });
    });
    busy = false;
    dialog?.close();
  }
</script>

<dialog class="sheet vdlg plsheet" bind:this={dialog} use:backClose={() => dialog?.close()} onclose={() => onclose?.()} aria-labelledby="plu-h" data-planung-take>
  <div class="vd-head">
    <div class="vd-t">
      <p class="kick">{ctx.trip.title}</p>
      <h2 id="plu-h">{t('Take over from another race')}</h2>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog?.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  <div class="plu-body">
    {#if !pick}
      <p class="muted" data-planung-take-none>{t('No other race has a planning yet. Plan one first, then you can take it over here.')}</p>
    {:else}
      <p class="muted">{t('Choose the race and what comes along. What you already have here stays. You can undo it right after.')}</p>
      <label class="plu-lab">
        <span>{t('From which race')}</span>
        <select class="inp" value={pick.trip.id} onchange={(e) => { pickId = e.currentTarget.value; off = {}; }} data-planung-take-from>
          {#each others as o (o.trip.id)}<option value={o.trip.id}>{o.trip.title}</option>{/each}
        </select>
      </label>
      <ul class="plu-list" data-planung-take-list>
        {#each TAKE as x (x.k)}
          {#if pick.counts[x.k] > 0}
            <li>
              <label class="plu-chk">
                <input type="checkbox" checked={what[x.k]} onchange={(e) => { const on = e.currentTarget.checked; off = { ...off, [x.k]: !on }; }} data-planung-take-what={x.k} />
                <span class="plu-tx"><b>{t(x.label)}</b><small>{tn(pick.counts[x.k], '{n} entry to take over', '{n} entries to take over')}</small></span>
              </label>
            </li>
          {/if}
        {/each}
      </ul>
    {/if}
  </div>

  <div class="vd-foot plu-foot">
    <button type="button" class="btn" onclick={() => dialog?.close()}>{t('Cancel')}</button>
    {#if pick}<button type="button" class="btn hi" disabled={!total || busy} onclick={take} data-planung-take-go>{t('Take over {n}', { n: num(total) })}</button>{/if}
  </div>
</dialog>

<style>
  .kick {
    margin: 0;
    font-size: var(--fs-small);
    font-weight: 700;
    color: var(--ink-3);
    overflow-wrap: break-word;
  }
  .plu-body {
    display: grid;
    gap: 14px;
    grid-template-columns: minmax(0, 1fr);
    min-width: 0;
  }
  .plu-body p {
    margin: 0;
  }
  .muted {
    color: var(--ink-2);
    font-size: var(--fs-label);
  }
  .plu-lab {
    display: grid;
    gap: 6px;
    font-size: var(--fs-label);
    font-weight: 600;
  }
  .plu-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    margin: 0;
    padding: 0 12px;
    list-style: none;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
  }
  .plu-list li {
    border-top: 1px solid var(--line);
    min-width: 0;
  }
  .plu-list li:first-child {
    border-top: 0;
  }
  .plu-chk {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 12px;
    min-height: var(--row);
    cursor: pointer;
    min-width: 0;
  }
  .plu-chk input {
    width: 22px;
    height: 22px;
    accent-color: var(--accent);
  }
  .plu-tx {
    display: grid;
    min-width: 0;
  }
  .plu-tx b {
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .plu-tx small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .plu-foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
  }
</style>
