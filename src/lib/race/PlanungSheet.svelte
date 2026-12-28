<script>
  /**
   * «Rennplanung» (Noah 05.12.2026 «1a 2a 3a 4a 5b», steps 2 to 4): the window of one point of the planning. It holds what the point
   * has of its own: your list of this race (bottles, mounts, hygiene), the lights against the night, a note and a reminder, and
   * leads on to the part of the race where you do the rest. Everything saves by itself in the race (stored.planung).
   * ctx = the race page's context (with `sun`), point = a point of planungOf, onclose.
   */
  import { X, Bell, Trash2, TriangleAlert, Check } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { db } from '../db.js';
  import { addTodo, removeTodo } from '../merkendb.js';
  import { listOf, addToList, changeInList, removeFromList, bottlesOf, lightsOf, lightPatch, notePatch, remindPatch, remindDay, tickPatch, REMINDS, SOURCE_DONE } from './planung-lib.js';
  import { lackedPast, excessPast, lackedByPoint } from './lacked-lib.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { ctx, point, onclose, onmarkdone } = $props();
  let dialog;
  $effect(() => {
    dialog.showModal();
  });

  // every save builds its change from the record as it is in the store at that moment (two quick taps must both count)
  const upd = (build) => ctx.save((cur) => ({ ...cur, ...build(cur) }));
  const key = $derived(point.key);
  const stored = $derived(ctx.stored);
  const rows = $derived(point.list ? listOf(stored, key) : []);
  // what you wrote down as missing at this point after your earlier races (Noah 12.12.2026 «7»)
  const lacked = $derived(lackedByPoint(lackedPast(ctx))[key] ?? []);
  const excess = $derived(lackedByPoint(excessPast(ctx))[key] ?? []);
  const bottles = $derived(key === 'bottles' ? bottlesOf(stored, ctx.route?.km ? Math.round(ctx.route.km) : 0, ctx.pois ?? []) : null);
  const lc = $derived(key === 'lights' ? lightsOf(ctx) : null);
  const note = $derived(stored.planung?.notes?.[key] ?? '');
  const remind = $derived(stored.planung?.remind?.[key] ?? null);
  const names = $derived(point.list ? [...new Set((ctx.items ?? []).map((i) => i.name).filter(Boolean))].sort((a, b) => a.localeCompare(b)).slice(0, 400) : []);
  const uid = () => `pl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const dayOf = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' });

  let text = $state('');
  let litres = $state('');
  function add(e) {
    e?.preventDefault();
    if (!text.trim()) return;
    const id = uid();
    const l = litres;
    const tx = text; // the change is built later, inside the save: take the words now, before the field is emptied
    upd((cur) => addToList(cur, key, tx, id, l) ?? {});
    text = '';
    litres = '';
  }

  // «Erledigt» (Noah «1-5a» 18.12.2026): the main button ticks the point off and closes; before, «Done» only closed the window and the point
  // stayed open, though the window had just said when it is done. The page does the tick and offers Undo (onmarkdone).
  async function markDone() {
    await onmarkdone?.(key);
    dialog?.close();
  }
  const takeBack = () => upd((cur) => tickPatch(cur, key, false));

  let ownDay = $state('');
  /** Set or take back the reminder: a to-do with the day in «Merken» (src tells where it came from). */
  async function setRemind(when) {
    if (remind?.todoId) await removeTodo(db, remind.todoId, { trash: false });
    if (remind?.when === when) return upd((cur) => remindPatch(cur, key, null));
    if (when === 'day') {
      ownDay = remind?.when === 'day' ? remind.day : '';
      return upd((cur) => remindPatch(cur, key, { when: 'day', day: '', todoId: null }));
    }
    await make(when, remindDay(ctx.trip.startDate ?? '', when));
  }
  async function make(when, day) {
    if (!day) return upd((cur) => remindPatch(cur, key, { when, day: '', todoId: null }));
    const made = await addTodo(db, { text: t('{title}: {race}', { title: t(point.title), race: ctx.trip.title }), due: day, remind: { at: '08:00', before: 0 }, area: 'trips', src: `planung:${ctx.trip.id}:${key}` });
    upd((cur) => remindPatch(cur, key, { when, day, todoId: made?.todo?.id ?? null }));
  }
  async function pickOwn(e) {
    ownDay = e.currentTarget.value;
    if (remind?.todoId) await removeTodo(db, remind.todoId, { trash: false });
    await make('day', ownDay);
  }
</script>

<dialog class="sheet vdlg plsheet" bind:this={dialog} use:backClose={() => dialog?.close()} onclose={() => onclose?.()} aria-labelledby="pls-h" data-planung-sheet={key}>
  <div class="vd-head">
    <div class="vd-t">
      <p class="kick">{ctx.trip.title}</p>
      <h2 id="pls-h">{t(point.title)}</h2>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog?.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  <div class="pls-body">
    {#if point.text}<p class="pls-state" data-planung-state>{t(point.text, point.args ? { ...point.args, ...(point.args.kg != null ? { kg: num(point.args.kg) } : {}) } : undefined)}</p>{/if}
    {#if SOURCE_DONE[key]}
      <dl class="pls-def" data-planung-def>
        <div><dt>{t('Source|planung')}</dt><dd data-planung-source>{t(SOURCE_DONE[key].source)}</dd></div>
        <div><dt>{t('Done when|planung')}</dt><dd data-planung-done>{t(SOURCE_DONE[key].done)}{#if point.ticked}{' · '}{t('Your tick counts|planung')}{/if}</dd></div>
      </dl>
    {/if}
    {#if point.seen}<p class="pls-seen" data-planung-seen><span>{t('From your rides')}:</span> {t(point.seen.text, point.seen.args ? { ...point.seen.args, ...(point.seen.args.h != null ? { h: num(point.seen.args.h) } : {}) } : undefined)}</p>{/if}
    {#if lacked.length}
      <div class="pls-seen" data-planung-lacked>
        <span>{t('Missing in earlier races')}:</span>
        <ul class="pls-lack">{#each lacked as r (r.tripId + r.id)}<li>{r.text} <small>{r.title}</small></li>{/each}</ul>
      </div>
    {/if}
    {#if excess.length}
      <div class="pls-seen" data-planung-excess>
        <span>{t('Too much in earlier races')}:</span>
        <ul class="pls-lack">{#each excess as r (r.tripId + r.id)}<li>{r.text} <small>{r.title}</small></li>{/each}</ul>
      </div>
    {/if}

    {#if point.list}
      <p class="muted">{t('Only for this race. Everything saves by itself.')}</p>
      {#if rows.length}
        <ul class="pls-list" data-planung-list>
          {#each rows as r (r.id)}
            <li>
              <label class="pls-chk">
                <input type="checkbox" checked={r.done} onchange={(e) => { const checked = e.currentTarget.checked; upd((cur) => changeInList(cur, key, r.id, { done: checked })); }} />
                <span class="pls-tx"><b>{r.text}</b>{#if r.l}<small>{t('{l} l', { l: num(r.l) })}</small>{/if}</span>
              </label>
              <button type="button" class="pls-del" aria-label={t('Delete «{name}»', { name: r.text })} onclick={() => upd((cur) => removeFromList(cur, key, r.id))}><Trash2 size={16} aria-hidden="true" /></button>
            </li>
          {/each}
        </ul>
      {/if}
      <form class="pls-add" onsubmit={add} data-planung-add>
        <input class="inp" type="text" list="pls-names" placeholder={t('Add a thing|planung')} aria-label={t('Add a thing|planung')} bind:value={text} />
        {#if key === 'bottles'}<input class="inp pls-l" type="number" inputmode="decimal" min="0" step="0.05" placeholder={t('Litres')} aria-label={t('Litres')} bind:value={litres} />{/if}
        <button type="submit" class="btn" disabled={!text.trim()}>{t('Add')}</button>
        <datalist id="pls-names">{#each names as n (n)}<option value={n}></option>{/each}</datalist>
      </form>
      {#if bottles && bottles.litres}
        <p class="pls-sum" data-planung-litres>
          <Check size={14} aria-hidden="true" />
          {t('Together {l} l with you.', { l: num(bottles.litres) })}
          {#if bottles.gapKm}{' '}{t('The longest stretch without water on the route is {km} km.', { km: bottles.gapKm })}{/if}
        </p>
      {/if}
    {/if}

    {#if lc}
      {#if lc.lights.length}
        <p class="muted">{t('Burn and charge times come from your things. Here you only choose what you take on this race.')}</p>
        <ul class="pls-list" data-planung-lights>
          {#each lc.lights as l (l.id)}
            <li>
              <label class="pls-chk">
                <input type="checkbox" checked={l.on} onchange={(e) => { const checked = e.currentTarget.checked; upd((cur) => lightPatch(cur, l.id, checked)); }} />
                <span class="pls-tx"><b>{l.name}</b><small>{t('{h} h on', { h: num(l.runH) })}{#if l.chargeH}{' '}· {t('charges {h} h|planung', { h: num(l.chargeH) })}{/if}</small></span>
              </label>
            </li>
          {/each}
        </ul>
        {#if lc.nightH != null}
          <div class="pls-calc" data-planung-calc>
            <div class="pls-row"><span>{t('Night in the plan')}</span><b>{num(lc.nightH)} h</b></div>
            <div class="pls-bar"><i style:width="100%" class="night"></i></div>
            <div class="pls-row"><span>{t('The lights you take burn')}</span><b>{num(lc.burnH)} h</b></div>
            <div class="pls-bar"><i style:width="{Math.min(100, Math.round((lc.burnH / lc.nightH) * 100))}%" class="burn"></i></div>
          </div>
          {#if lc.missingH > 0}
            <p class="pls-warn" role="status" data-planung-short><TriangleAlert size={16} aria-hidden="true" /> {t('{h} h of the night are not covered. Take another light or charge on the way: power bank, a socket at the hotel or the bakery.', { h: num(lc.missingH) })}</p>
          {:else}
            <p class="pls-sum" data-planung-covered><Check size={14} aria-hidden="true" /> {t('The lights you take cover the longest night.')}</p>
          {/if}
        {:else}
          <p class="muted" data-planung-nonight>{t('The night needs a route and a start day: then the lights are counted against it.')}</p>
        {/if}
      {:else}
        <p class="muted" data-planung-nolights>{t('No light with a burn time on the packing list of this race yet. Add the burn and charge time to a light under Gear.')}</p>
      {/if}
    {/if}

    <label class="pls-lab">
      <span>{t('My note')}</span>
      <textarea class="inp" rows="2" value={note} onchange={(e) => { const value = e.currentTarget.value; upd((cur) => notePatch(cur, key, value)); }} data-planung-note></textarea>
    </label>

    <div class="pls-rem" data-planung-remind>
      <p class="pls-remh"><Bell size={16} aria-hidden="true" /> {t('Remind me|planung')}</p>
      <div class="chips" role="group" aria-label={t('Remind me|planung')}>
        {#each REMINDS as r (r.k)}
          <button type="button" class="chip" class:on={remind?.when === r.k} aria-pressed={remind?.when === r.k} data-planung-when={r.k} onclick={() => setRemind(r.k)}>{t(r.label)}</button>
        {/each}
      </div>
      {#if remind?.when === 'day'}
        <input class="inp" type="date" aria-label={t('Own date')} value={ownDay || remind.day} onchange={pickOwn} data-planung-own />
      {/if}
      {#if remind?.day}
        <p class="pls-sum" data-planung-due><Bell size={14} aria-hidden="true" /> {t('Due on {day}. It stands in your to-dos.', { day: dayOf(remind.day) })}</p>
      {:else if remind && remind.when !== 'day'}
        <p class="muted">{t('This race has no start date yet, so the reminder has no day.')}</p>
      {/if}
    </div>
  </div>

  <div class="vd-foot pls-foot">
    {#if point.go}<a class="btn" href={point.href} data-planung-goto>{t('Open the place')}</a>{/if}
    {#if point.ticked}
      <button type="button" class="btn" onclick={takeBack} data-planung-untick>{t('Take the tick back|planung')}</button>
      <button type="button" class="btn hi" onclick={() => dialog?.close()} data-planung-close>{t('Close')}</button>
    {:else if point.auto}
      <button type="button" class="btn hi" onclick={() => dialog?.close()} data-planung-close>{t('Close')}</button>
    {:else}
      <button type="button" class="btn hi" onclick={markDone} data-planung-markdone>{t('Mark as done|planung')}</button>
    {/if}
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
  .pls-body {
    display: grid;
    gap: 14px;
    grid-template-columns: minmax(0, 1fr);
    min-width: 0;
  }
  .pls-body p {
    margin: 0;
  }
  .muted {
    color: var(--ink-2);
    font-size: var(--fs-label);
  }
  .pls-def { margin: var(--sp-2) 0; display: grid; gap: var(--sp-1); font-size: var(--fs-small); color: var(--ink-3); }
  .pls-def > div { display: flex; flex-wrap: wrap; gap: var(--sp-1); }
  .pls-def dt { font-weight: 600; color: var(--ink-2); }
  .pls-def dt::after { content: ':'; }
  .pls-def dd { margin: 0; }
  .pls-state {
    font-weight: 600;
    color: var(--ink-2);
  }
  .pls-seen {
    color: var(--ink-2);
    font-size: var(--fs-label);
  }
  .pls-lack {
    margin: 2px 0 0;
    padding-left: 18px;
  }
  .pls-lack small {
    color: var(--ink-3);
  }
  .pls-seen span {
    color: var(--ink-3);
    font-weight: 600;
  }
  .pls-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    margin: 0;
    padding: 0 12px;
    list-style: none;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
  }
  .pls-list li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    border-top: 1px solid var(--line);
    min-width: 0;
  }
  .pls-list li:first-child {
    border-top: 0;
  }
  .pls-chk {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 12px;
    min-height: var(--row);
    cursor: pointer;
    min-width: 0;
  }
  .pls-chk input {
    width: 22px;
    height: 22px;
    accent-color: var(--accent);
  }
  .pls-tx {
    display: grid;
    min-width: 0;
  }
  .pls-tx b {
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .pls-tx small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .pls-del {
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
  .pls-add {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
  }
  .pls-add .pls-l {
    grid-column: 1;
  }
  .pls-add .btn {
    grid-row: 1;
    grid-column: 2;
  }
  .pls-sum {
    color: var(--ink-2);
    font-size: var(--fs-label);
    overflow-wrap: break-word;
  }
  .pls-sum :global(svg) {
    display: inline;
    vertical-align: -2px;
    margin-right: 6px;
  }
  .pls-warn {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    padding: 12px 14px;
    border-radius: var(--r-3, 12px);
    background: var(--warn-soft);
    color: var(--ink);
    font-size: var(--fs-label);
    overflow-wrap: break-word;
  }
  .pls-warn :global(svg) {
    flex: none;
    margin-top: 2px;
    color: var(--warn);
  }
  .pls-calc {
    display: grid;
    gap: 6px;
    padding: 12px 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-3, 12px);
  }
  .pls-row {
    display: flex;
    justify-content: space-between;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .pls-row b {
    color: var(--ink);
  }
  .pls-bar {
    height: 10px;
    border-radius: 4px;
    background: var(--paper-2);
    overflow: hidden;
  }
  .pls-bar i {
    display: block;
    height: 10px;
  }
  .pls-bar .night {
    background: var(--ink-3);
  }
  .pls-bar .burn {
    background: var(--accent);
  }
  .pls-lab {
    display: grid;
    gap: 6px;
    font-size: var(--fs-label);
    font-weight: 600;
  }
  .pls-rem {
    display: grid;
    gap: 10px;
    padding: 12px 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-3, 12px);
  }
  .pls-remh {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chip {
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line-strong, var(--line));
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 600 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .chip.on {
    border-color: var(--ink);
    background: var(--ink);
    color: var(--paper);
  }
  .pls-foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
  }
</style>
