<script>
  /**
   * «Packen lernt» (Noah 30.11.2026 «1a 2a 3a 4a 5a», Vision 2027 «Packen ist nie mehr eine Ausrede»): the card at the top
   * of the packing list. From the last trips of the same kind it suggests what to leave out (not used 3 times in a
   * row, from 20 g) and what to take along (missing on 2 of the last 3). Nothing changes by itself; every change
   * offers Undo for 8 seconds. It replaces the old «Ballast» fold (the rule is lib/packhints.js ballast()).
   * onleave(ids), onrestore(entries), onkeep(id), onadd(id), onremove(id), onqty(id, qty, manual): the page's own changes (each one is a step of its Undo).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { FORGOT_KEY, hideForgot, forgotKey } from '../checks.js';
  import { lernt } from './lernt.js';
  import { formatWeight } from '../gear.js';
  import { saveFailed } from '../ui/ask.js';
  import { UNDO_MS } from '../ui/undo.js';
  import { t, tn, nameOf } from '../i18n.svelte.js';

  let { trip, trips = [], debriefs = [], items = [], itemsById = {}, fixed = false, onleave, onrestore, onkeep, onadd, onremove, onqty } = $props();

  const prefsQ = liveQuery(() => db.settings.get(FORGOT_KEY));
  const resolve = (r) => items.find((i) => forgotKey(nameOf(i)) === r.key || forgotKey(i.name) === r.key) ?? (r.itemId ? itemsById[r.itemId] ?? null : null);
  const sug = $derived(fixed ? { weg: [], dazu: [], menge: [], total: 0 } : lernt(trip, items, trips, debriefs, { prefs: $prefsQ?.value ?? null, resolve }));
  const label = (id, fallback) => (itemsById[id] ? nameOf(itemsById[id]) : fallback);

  let note = $state(null); // { text, undo } of the change just made
  let timer = null;
  function say(text, undo) {
    clearTimeout(timer);
    note = { text, undo };
    timer = setTimeout(() => (note = null), UNDO_MS);
  }
  $effect(() => () => clearTimeout(timer));

  async function leave(r) {
    const gone = (trip.entries ?? []).filter((e) => e.itemId === r.itemId).map((e) => structuredClone($state.snapshot(e)));
    await onleave([r.itemId]);
    say(r.g == null ? t('{name} left out.', { name: label(r.itemId, r.name) }) : t('{name} left out. {g} lighter.', { name: label(r.itemId, r.name), g: formatWeight(r.g) }), () => onrestore(gone));
  }
  async function take(r) {
    await onadd(r.itemId);
    say(t('{name} is on the list now.', { name: label(r.itemId, r.name) }), () => onremove(r.itemId));
  }
  // «Packen lernt Mengen» (Noah 05.12.2026 «5a»): the suggested amount of food or drink; the user confirms, Undo brings the old one back.
  const mengeOf = (id) => (trip.entries ?? []).find((e) => e.itemId === id);
  async function pack(r) {
    const was = mengeOf(r.itemId);
    const old = { qty: was?.qty ?? r.qty, manual: !!was?.qtyManual };
    await onqty(r.itemId, r.want, true);
    say(t('{name}: {n} on the list now.', { name: label(r.itemId, r.name), n: r.want }), () => onqty(r.itemId, old.qty, old.manual));
  }
  const leaveAmount = (r) => onqty(r.itemId, mengeOf(r.itemId)?.qty ?? r.qty, true);
  async function no(r) {
    try {
      await db.settings.put({ key: FORGOT_KEY, value: hideForgot($prefsQ?.value ?? null, r.key) });
    } catch (err) {
      saveFailed(err);
    }
  }
  function back() {
    const u = note?.undo;
    clearTimeout(timer);
    note = null;
    u?.();
  }
</script>

{#if sug.total || note}
  <section class="tp-card pl" aria-labelledby="pl-h" data-packen-lernt>
    <div class="pl-h">
      <h3 id="pl-h">{t('Packing learns')}</h3>
      {#if sug.total}<i class="tp-badge">{tn(sug.total, '{n} suggestion', '{n} suggestions')}</i>{/if}
    </div>
    {#if sug.total}<p class="pl-sub">{t('From your last trips of this kind')}</p>{/if}
    <ul class="pl-list">
      {#each sug.weg as r (r.itemId)}
        <li data-lernt-weg={r.itemId}>
          <span class="pl-m"><b>{label(r.itemId, r.name)}</b><small>{t('Not used on {trips}.', { trips: r.titles.join(', ') })}</small></span>
          <span class="pl-g">{r.g == null ? t('not weighed') : formatWeight(r.g)}</span>
          <span class="pl-acts">
            <button type="button" class="btn sm" onclick={() => leave(r)} data-lernt-leave>{t('Leave out')}</button>
            <button type="button" class="btn sm" onclick={() => onkeep(r.itemId)} data-lernt-keep>{t('Keep')}</button>
          </span>
        </li>
      {/each}
      {#each sug.dazu as r (r.key)}
        <li data-lernt-dazu={r.itemId}>
          <span class="pl-m"><b>{label(r.itemId, r.name)}</b><small>{t('Missing on {trips}.', { trips: r.titles.join(', ') })}</small></span>
          <span class="pl-acts">
            <button type="button" class="btn sm" onclick={() => take(r)} data-lernt-take>{t('Take along')}</button>
            <button type="button" class="btn sm" onclick={() => no(r)} data-lernt-no>{t('No')}</button>
          </span>
        </li>
      {/each}
      {#each sug.menge as r (r.itemId)}
        <li data-lernt-menge={r.itemId}>
          <span class="pl-m"><b>{label(r.itemId, r.name)} × {r.qty}</b><small>{t('Used about {rate} a day on your last {n} trips.', { rate: r.perDay, n: r.n })}</small></span>
          <span class="pl-acts">
            <button type="button" class="btn sm" onclick={() => pack(r)} data-lernt-pack>{t('Pack {n}', { n: r.want })}</button>
            <button type="button" class="btn sm" onclick={() => leaveAmount(r)} data-lernt-menge-keep>{t('Keep')}</button>
          </span>
        </li>
      {/each}
    </ul>
    {#if note}<p class="pl-note" role="status"><span>{note.text}</span><button type="button" class="btn sm" onclick={back} data-lernt-undo>{t('Undo')}</button></p>{/if}
    {#if sug.total}<p class="pl-foot">{t('Nothing changes without you. Leaving out can be undone.')}</p>{/if}
  </section>
{/if}

<style>
  .pl {
    margin: 0 0 var(--sp-4);
  }
  .pl-h {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .pl-h h3 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .pl-sub,
  .pl-foot {
    margin: 0 0 6px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .pl-foot {
    margin: 8px 0 0;
  }
  .pl-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .pl-list li {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 10px;
    padding: 10px 0;
    border-top: 1px solid var(--line);
  }
  .pl-m {
    flex: 1 1 12em;
    min-width: 0;
    display: flex;
    flex-direction: column;
    overflow-wrap: break-word;
  }
  .pl-m b {
    font-weight: 500;
  }
  .pl-m small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .pl-g {
    color: var(--ink-2);
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .pl-acts {
    flex: 1 0 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .pl-acts .btn,
  .pl-note .btn {
    min-height: var(--tap);
  }
  .pl-note {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
    margin: 8px 0 0;
    padding: 8px 12px;
    border-radius: var(--r-ctl);
    background: var(--ok-soft);
  }
</style>
