<script>
  /**
   * v0.117.0 «Knöpfe neu» (mockup N2, answer 3a): the «…» button of a row with all its other actions.
   * Every entry has a title (1–2 words) and a one-line explanation. On a computer the list opens under
   * the «…» (kept inside the screen by ui/inview.js); on a phone it opens as a sheet from the bottom.
   *
   *   <MoreActions title="Gabel-Service · MTB Grün" label={t('More for {what}', { what })} actions={[
   *     { name: t('Replace|part'), explain: explain('Replace|part'), icon: ArrowLeftRight, run: () => … },
   *   ]} />
   *
   * title    the list's head line (what the row is about)
   * label    the «…» button's accessible name (also its bubble, ui/explain.js)
   * actions  [{ name, explain?, icon?, run, current?, danger?, sep? }]; `current` marks the row's main action (shaded);
   *          `danger` colours the entry red (Delete), `sep` draws a line above it (Noah 06.12.2026, «Jedes Ding hat ein ⋯»)
   * quiet    no visible «…» button: the list only opens from outside (show(), a long press or a right click, ui/ItemMenu.svelte)
   * sheet    always as a sheet, also on a computer (a card without its own «…» button: the list has no place to hang under; Heute, 14.12.2026)
   * onclose  called once after the list closed (a choice, Escape, a tap next to it)
   * small    a «…» of the old small size (32 px, 44 on touch) for dense rows
   * howto    SN6+ K4 (answer 4a): { title, count, steps } short steps shown open above the actions as text
   *
   * It closes after a choice, on Escape (focus back on «…»), on a tap next to it (ui/away.js, 0.115.0),
   * when the focus leaves it, on the sheet's dark background and on the phone's back key.
   */
  import { tick } from 'svelte';
  import { Ellipsis, BookOpenText } from '@lucide/svelte';
  import { phone } from '../media.svelte.js';
  import { inView } from './inview.js';
  import { backClose } from './backclose.js';
  import { away } from './away.js';

  let { title = '', label = '', actions = [], small = false, howto = null, quiet = false, sheet: asSheet = false, onclose, class: cls = '' } = $props();
  let open = $state(false);
  const sheetMode = $derived(asSheet || phone.matches);
  let wasOpen = false;
  $effect(() => {
    if (open) wasOpen = true;
    else if (wasOpen) {
      wasOpen = false;
      onclose?.();
    }
  });
  let wrap = $state(null);
  let btn = $state(null);
  let sheet = $state(null);
  const uid = `ma${Math.random().toString(36).slice(2, 8)}`;

  async function toggle() {
    open = !open;
    if (!open) return;
    await tick();
    if (sheetMode) sheet?.showModal();
    (sheetMode ? sheet : wrap)?.querySelector('[role="menuitem"]')?.focus();
  }
  /** SK: open the list from outside (a long press on a page tile, SK6). */
  export function show() {
    if (!open) toggle();
  }
  function close(refocus = true) {
    if (!open) return;
    open = false;
    if (sheet?.open) sheet.close();
    if (refocus) btn?.focus();
  }
  function choose(a) {
    close(false);
    a.run?.();
  }
  /** Arrow keys move between the entries, Escape closes (a menu's usual keys). */
  function keys(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...e.currentTarget.querySelectorAll('[role="menuitem"]')];
    const at = items.indexOf(document.activeElement);
    items[(at + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
  }
  /**
   * Escape closes the open desktop list wherever the focus is: it moves into the list a moment after the tap, and a screenshot or a
   * slow device can leave it on the «…» button or on the page (then the keys of the list never hear Escape). The list's own handler
   * stops the key, so this one only hears Escape from everywhere else.
   */
  function escapeAnywhere(e) {
    if (e.key !== 'Escape' || e.defaultPrevented || !open || sheetMode) return;
    close();
  }
  /** A click or tap elsewhere moves the focus out of the list: it closes (desktop list). */
  function left(e) {
    if (sheetMode) return;
    const to = e.relatedTarget;
    if (to && wrap?.contains(to)) return;
    // a click on a blank part of the page gives no new focus target: wait for the click's own focus
    setTimeout(() => {
      if (wrap && !wrap.contains(document.activeElement)) close(false);
    }, 0);
  }
</script>

<svelte:window onkeydown={escapeAnywhere} />

{#snippet items(size)}
  {#each actions as a, n (n)}
    {#if a.sep && n > 0}<hr class="ma-sep" />{/if}
    <button type="button" role="menuitem" class="ma-i" class:cur={a.current} class:danger={a.danger} data-explain="off" data-menu={a.key} onclick={() => choose(a)}>
      {#if a.icon}<a.icon {size} aria-hidden="true" />{:else}<span class="ma-ic" aria-hidden="true"></span>{/if}
      <span class="ma-t"><b>{a.name}</b>{#if a.explain}<small>{a.explain}</small>{/if}</span>
    </button>
  {/each}
{/snippet}

<!-- SN6+ K4 «So geht's»: the steps, open as text (no button), above the actions -->
{#snippet how(size)}
  <section class="ma-how" aria-label={howto.title}>
    <p class="ma-how-h"><BookOpenText {size} aria-hidden="true" /><b>{howto.title}</b>{#if howto.count}<small>{howto.count}</small>{/if}</p>
    <ol>
      {#each howto.steps as s, n (n)}<li>{s}</li>{/each}
    </ol>
  </section>
{/snippet}

<!-- v0.115.0 Menü-Fix: a tap anywhere next to the open list closes it (ui/away.js); the phone sheet closes on its background -->
<span class="ma {cls}" bind:this={wrap} onfocusout={left} use:away={() => open && !sheetMode && close(false)}>
  <button type="button" class="btn dots" class:sm={small} class:quiet bind:this={btn} aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? uid : undefined} onclick={toggle}><Ellipsis size={20} aria-hidden="true" /></button>
  {#if open && !sheetMode}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <!-- SN6+ K4: with steps the list is a group of the steps and the menu (a menu holds only its entries) -->
    <div class="ma-list" id={uid} role={howto ? 'group' : 'menu'} tabindex="-1" aria-label={title || label} use:inView onkeydown={keys}>
      {#if title}<p class="ma-h">{title}</p>{/if}
      {#if howto}
        {@render how(18)}
        <div role="menu" aria-label={title || label}>{@render items(18)}</div>
      {:else}
        {@render items(18)}
      {/if}
    </div>
  {/if}
</span>
{#if open && sheetMode}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
  <dialog data-backdrop="own" class="ma-sheet" class:mid={!phone.matches} id={uid} bind:this={sheet} aria-label={title || label} use:backClose onclose={() => (open = false)} onkeydown={keys} onclick={(e) => e.target === sheet && close()}>
    <span class="ma-grip" aria-hidden="true"></span>
    {#if title}<p class="ma-h">{title}</p>{/if}
    {#if howto}{@render how(20)}{/if}
    <div role="menu" aria-label={title || label}>{@render items(20)}</div>
  </dialog>
{/if}

<style>
  .ma {
    position: relative;
    display: inline-flex;
    flex: none;
  }
  .ma-list {
    position: absolute;
    right: 0;
    top: calc(100% + 6px);
    z-index: 20;
    width: max-content;
    min-width: 260px;
    max-width: min(340px, calc(100vw - 16px));
    padding: 6px;
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: 14px;
    box-shadow: 0 16px 40px var(--shadow);
    text-align: left;
    outline: none;
  }
  .ma-h {
    margin: 0;
    padding: 8px 12px 6px;
    color: var(--ink-3);
    font: 600 var(--fs-tiny)/1.3 var(--font-body);
    overflow-wrap: break-word;
  }
  .ma-i {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    width: 100%;
    min-height: var(--tap);
    padding: 9px 12px;
    border: 0;
    border-radius: 10px;
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .ma-i :global(svg),
  .ma-ic {
    flex: none;
    width: 18px;
    margin-top: 2px;
    color: var(--ink-2);
  }
  .ma-i:hover,
  .ma-i:focus-visible,
  .ma-i.cur {
    background: var(--paper-2);
  }
  .ma-i:focus-visible {
    outline: var(--focus-ring);
    outline-offset: -2px;
  }
  .ma-sep {
    margin: 4px 8px;
    border: 0;
    border-top: 1px solid var(--line);
  }
  .ma-i.danger,
  .ma-i.danger :global(svg),
  .ma-i.danger small {
    color: var(--bad);
  }
  .dots.quiet {
    display: none;
  }
  .ma-t {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .ma-t b {
    font-weight: 600;
    font-size: var(--fs-body);
    line-height: 1.3;
  }
  .ma-t small {
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.35;
    overflow-wrap: break-word;
  }
  /* SN6+ K4: «So geht's», a calm box with the numbered steps */
  .ma-how {
    margin: 2px 6px 6px;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--paper-2);
    color: var(--ink);
  }
  .ma-how-h {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 6px;
  }
  .ma-how-h :global(svg) {
    flex: none;
    color: var(--ink-2);
  }
  .ma-how-h b {
    flex: 1;
    font-weight: 600;
  }
  .ma-how-h small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ma-how ol {
    display: grid;
    gap: 4px;
    margin: 0;
    padding-left: 22px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .ma-how li {
    overflow-wrap: break-word;
  }
  .ma-sheet .ma-how {
    margin: 0 8px 8px;
  }
  /* the phone: a sheet from the bottom over a dark background */
  .ma-sheet {
    position: fixed;
    inset: auto 0 0 0;
    width: 100%;
    max-width: 100%;
    max-height: 85vh;
    max-height: 85dvh;
    margin: 0;
    padding: 12px 10px calc(16px + env(safe-area-inset-bottom));
    box-sizing: border-box;
    border: 0;
    border-radius: 22px 22px 0 0;
    background: var(--paper);
    color: var(--ink);
    box-shadow: 0 -10px 40px var(--shadow);
    overflow-y: auto;
  }
  /* a sheet on a computer (the prop «sheet»): in the middle, not a bar across the whole width */
  .ma-sheet.mid {
    inset: 0;
    width: min(420px, calc(100vw - 32px));
    height: fit-content;
    margin: auto;
    padding-bottom: 12px;
    border-radius: var(--radius-card);
  }
  .ma-sheet.mid .ma-grip {
    display: none;
  }
  .ma-sheet::backdrop {
    background: var(--scrim);
  }
  .ma-grip {
    display: block;
    width: 40px;
    height: 5px;
    margin: 0 auto 8px;
    border-radius: 9px;
    background: var(--line);
  }
  .ma-sheet .ma-h {
    font-size: var(--fs-small);
    padding: 6px 16px 8px;
  }
  .ma-sheet .ma-i {
    padding: 10px 16px;
  }
</style>
