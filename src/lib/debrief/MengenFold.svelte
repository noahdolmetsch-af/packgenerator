<script>
  /**
   * «Packen lernt Mengen» (Noah 05.12.2026 «5a»): under the chips of the debrief, one row per food or drink packed twice
   * or more: «How many did you use?». Optional; a row without an answer says nothing. The answer is saved in
   * debrief.amounts[itemId] and teaches the quantity suggestion in «Packen lernt» (lib/pack/mengen.js).
   * rows: [{ e, item }] of the trip; d: the debrief; onchange(amounts), onunused(itemId): the chip goes back to «used» when a number above 0 is picked.
   */
  import { Minus, Plus } from '@lucide/svelte';
  import { askable } from '../pack/mengen.js';
  import { t, tn, nameOf } from '../i18n.svelte.js';

  let { rows = [], d, onchange, onunused } = $props();
  const list = $derived(rows.filter(({ e, item }) => askable(e, item) && d?.items?.[e.itemId] !== 'broken'));
  const amounts = $derived(d?.amounts ?? {});
  const answered = $derived(list.filter(({ e }) => typeof amounts[e.itemId] === 'number').length);
  // The row shows what the debrief already says: «not used» is 0, no answer shows the amount packed, greyed.
  const value = (e) => (d?.items?.[e.itemId] === 'unused' ? 0 : typeof amounts[e.itemId] === 'number' ? amounts[e.itemId] : e.qty);
  const known = (e) => typeof amounts[e.itemId] === 'number' || d?.items?.[e.itemId] === 'unused';
  function step(e, by) {
    const n = Math.max(0, Math.min(e.qty, value(e) + by));
    onchange({ ...amounts, [e.itemId]: n });
    // going up from «not used» takes the chip back to «used»
    if (d?.items?.[e.itemId] === 'unused' && n > 0) onunused?.(e.itemId);
  }
</script>

{#if list.length}
  <details class="mf" open={answered > 0} data-debrief-menge>
    <summary><span>{t('How much did you use?')}</span>{#if answered}<small class="num">{tn(answered, '{n} answered', '{n} answered')}</small>{/if}</summary>
    <p class="tp-small tp-muted">{t('Only for food and drink. Next time the app suggests how much to pack; you decide.')}</p>
    <ul class="mf-list">
      {#each list as { e, item } (e.itemId)}
        <li data-menge-item={e.itemId}>
          <span class="nm">{nameOf(item)} <small>× {e.qty}</small></span>
          <span class="st" class:open={!known(e)}>
            <button type="button" class="b" onclick={() => step(e, -1)} disabled={value(e) <= 0} aria-label={t('One less used: {name}', { name: nameOf(item) })}><Minus size={16} aria-hidden="true" /></button>
            <output aria-label={t('{name}: {n} of {total} used', { name: nameOf(item), n: value(e), total: e.qty })}>{value(e)}</output>
            <button type="button" class="b" onclick={() => step(e, 1)} aria-label={t('One more used: {name}|menge', { name: nameOf(item) })}><Plus size={16} aria-hidden="true" /></button>
          </span>
        </li>
      {/each}
    </ul>
  </details>
{/if}

<style>
  .mf {
    margin-top: 12px;
    border-top: 1px solid var(--line);
    padding-top: 10px;
  }
  .mf summary {
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    min-height: var(--tap);
    font-weight: 600;
  }
  .mf summary small {
    margin-left: auto;
    font-weight: 400;
    color: var(--ink-2);
  }
  .mf p {
    margin: 4px 0 8px;
  }
  .mf-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .mf-list li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 0;
    border-top: 1px solid var(--line);
  }
  .nm small {
    color: var(--ink-3);
  }
  .st {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .st.open output {
    color: var(--ink-3);
  }
  output {
    min-width: 1.6em;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .b {
    min-width: var(--tap-sq);
    min-height: var(--tap-sq);
    display: inline-grid;
    place-items: center;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
  }
  .b:disabled {
    opacity: 0.4;
    cursor: default;
  }
</style>
