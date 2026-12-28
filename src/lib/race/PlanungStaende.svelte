<script>
  /**
   * «Rennplanung» (Noah 05.12.2026 «5b», step 6): «Stand merken». The planning of a race saves itself with every change; here you
   * also keep a state under a name (say before you change a lot) and put it back later. Rename and delete are here too,
   * and every put-back and delete offers Undo. ctx = the race page's context, onclose.
   */
  import { X, Trash2 } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { db } from '../db.js';
  import { addTodo, removeTodo } from '../merkendb.js';
  import { putRace } from './store.js';
  import { POINTS, snapsOf, snapCounts, addSnap, renameSnap, removeSnap, restoreSnap, remindPatch, remindDay } from './planung-lib.js';
  import { t, locale } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { ctx, onclose } = $props();
  let dialog;
  $effect(() => {
    dialog.showModal();
  });

  const snaps = $derived(snapsOf(ctx.stored));
  const when = (at) => (at ? new Date(at).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
  const uid = () => `st-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  let name = $state('');

  function keep(e) {
    e?.preventDefault();
    const nm = name; // the change is built later, inside the save: take the words now, before the field is emptied
    const at = new Date().toISOString();
    const id = uid();
    const fallback = t('State from {day}', { day: new Date(at).toLocaleDateString(locale(), { day: 'numeric', month: 'short' }) });
    ctx.save((cur) => ({ ...cur, ...addSnap(cur, nm, id, at, fallback) }));
    name = '';
  }

  async function putBack(snap) {
    const res = restoreSnap(ctx.stored, snap.id);
    if (!res) return;
    const start = ctx.trip.startDate ?? '';
    // the reminders you have now go (their to-dos too), those of the state are made again for the days of this race
    const undoOld = [];
    for (const id of res.drop) undoOld.push(await removeTodo(db, id, { trash: false }));
    const made = [];
    for (const r of res.reminds) {
      const day = r.when === 'day' ? r.day : remindDay(start, r.when);
      const title = POINTS.find((p) => p.key === r.key)?.title ?? r.key;
      const todo = day ? await addTodo(db, { text: t('{title}: {race}', { title: t(title), race: ctx.trip.title }), due: day, remind: { at: '08:00', before: 0 }, area: 'trips', src: `planung:${ctx.trip.id}:${r.key}` }) : null;
      made.push({ key: r.key, when: r.when, day, todoId: todo?.todo?.id ?? null });
    }
    const before = await ctx.save((cur) => {
      const rs = restoreSnap(cur, snap.id);
      if (!rs) return cur;
      let next = { ...cur, ...rs.patch };
      for (const m of made) next = { ...next, ...remindPatch(next, m.key, { when: m.when, day: m.day, todoId: m.todoId }) };
      return next;
    });
    const id = ctx.trip.id;
    const nm = snap.name;
    offerDone(t('Put back «{name}».', { name: nm }), async () => {
      await putRace(id, before);
      for (const m of made) if (m.todoId) await removeTodo(db, m.todoId, { trash: false });
      for (const undo of undoOld.reverse()) await undo();
    });
    dialog?.close();
  }

  async function drop(snap) {
    const id = ctx.trip.id;
    const nm = snap.name;
    const before = await ctx.save((cur) => ({ ...cur, ...removeSnap(cur, snap.id) }));
    offerDone(t('State «{name}» deleted.', { name: nm }), () => putRace(id, before));
  }
</script>

<dialog class="sheet vdlg plsheet" bind:this={dialog} use:backClose={() => dialog?.close()} onclose={() => onclose?.()} aria-labelledby="pst-h" data-planung-snaps>
  <div class="vd-head">
    <div class="vd-t">
      <p class="kick">{ctx.trip.title}</p>
      <h2 id="pst-h">{t('Keep a state')}</h2>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog?.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  <div class="pst-body">
    <p class="muted">{t('The planning saves itself in this race. Here you keep a state under a name, for example before you change a lot, and can put it back later.')}</p>
    <form class="pst-add" onsubmit={keep} data-planung-snap-add>
      <input class="inp" type="text" maxlength="60" placeholder={t('Name of the state')} aria-label={t('Name of the state')} bind:value={name} />
      <button type="submit" class="btn hi">{t('Keep state')}</button>
    </form>
    {#if snaps.length}
      <ul class="pst-list" data-planung-snap-list>
        {#each snaps as s (s.id)}
          {@const c = snapCounts(s)}
          <li data-planung-snap={s.id}>
            <div class="pst-tx">
              <input class="pst-name" type="text" maxlength="60" value={s.name} aria-label={t('Name of the state')} onchange={(e) => { const v = e.currentTarget.value; ctx.save((cur) => ({ ...cur, ...renameSnap(cur, s.id, v) })); }} />
              <small>{when(s.at)} · {t('Ticks {ticks} · Things {things} · Notes {notes} · Reminders {remind}', { ...c })}</small>
            </div>
            <button type="button" class="btn" aria-label={t('Put back «{name}»', { name: s.name })} onclick={() => putBack(s)} data-planung-snap-back>{t('Put back|planung')}</button>
            <button type="button" class="pst-del" aria-label={t('Delete «{name}»', { name: s.name })} onclick={() => drop(s)} data-planung-snap-del><Trash2 size={16} aria-hidden="true" /></button>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="muted" data-planung-snap-none>{t('No state kept yet. Keep the first one when the planning is where you want it.')}</p>
    {/if}
  </div>

  <div class="vd-foot pst-foot">
    <button type="button" class="btn hi" onclick={() => dialog?.close()}>{t('Done')}</button>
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
  .pst-body {
    display: grid;
    gap: 14px;
    grid-template-columns: minmax(0, 1fr);
    min-width: 0;
  }
  .pst-body p {
    margin: 0;
  }
  .muted {
    color: var(--ink-2);
    font-size: var(--fs-label);
  }
  .pst-add {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
  }
  .pst-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    margin: 0;
    padding: 0 12px;
    list-style: none;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
  }
  .pst-list li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 8px;
    padding: 8px 0;
    border-top: 1px solid var(--line);
    min-width: 0;
  }
  .pst-list li:first-child {
    border-top: 0;
  }
  .pst-tx {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .pst-name {
    width: 100%;
    min-width: 0;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: 600 var(--fs-body) / 1.3 var(--font-body);
  }
  .pst-tx small {
    color: var(--ink-3);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .pst-del {
    display: grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 0;
    border-radius: var(--r-ctl);
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .pst-foot {
    display: flex;
    justify-content: flex-end;
  }
  @media (max-width: 420px) {
    .pst-list li {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .pst-tx {
      grid-column: 1 / -1;
    }
  }
</style>
