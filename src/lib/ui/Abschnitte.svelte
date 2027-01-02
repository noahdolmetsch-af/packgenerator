<script>
  /**
   * «Navigation verbessern» 5 (Noah «1-5a» 07.12.2026, docs/decisions/ich-chips-oben.md), changed by Noah «d» 08.12.2026 (impeccable-Test Heute,
   * docs/decisions/abschnitte-zeile.md): on a long page (Heute, Velos, a tour) «Sections ▾» is a calm line right under the page's head. It no longer
   * floats: it scrolls away with the content, so it never covers anything (on a phone it hid «Nicht jetzt», «Backup fällig» and «Weiter mit Losfahren»,
   * on a computer the right side). Whoever is further down taps «Heute» (or the page's own place) in the bottom bar and finds it at the top again.
   * It opens a window with the parts of the page; a tap goes to one, «Back to top» goes up.
   * sections: [{ key, label, sel }] (labels already translated; `sel` a CSS selector, a part that is not on the page is left out);
   * inline: the line stands inside a row of the page (Velos: right in the head, in the row of «Material ›») instead of a row of its own, so the page stays as dense as it was.
   * onpick(section): optional, a page that has its own way to jump (the tour page) runs it instead of the plain scroll.
   */
  import { tick } from 'svelte';
  import { ChevronDown, ChevronRight, ArrowUp, X } from '@lucide/svelte';
  import { backClose } from './backclose.js';
  import { t } from '../i18n.svelte.js';

  // hooks: a page whose chips also open this window (the tour page: «All n ›») gives the window and its rows the names its tests know
  let { sections = [], onpick = null, inline = false, hooks = false } = $props();

  let open = $state(false);
  let here = $state([]);
  let dialog = $state();

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const look = () => (here = sections.filter((s) => !s.sel || document.querySelector(s.sel)));

  $effect(() => {
    if (open && dialog && !dialog.open) dialog.showModal();
  });

  /** Opens the window (also called by a chip of the page: `bind:this` and `.openList()`). */
  export function openList() {
    look();
    open = true;
  }
  /** The window closes first and its history entry goes back a moment later (backClose); a scroll before that is taken back by «Zurück an dieselbe Stelle». */
  async function closed() {
    dialog?.close();
    await tick();
    await new Promise((done) => setTimeout(done, 90));
  }
  async function pick(s) {
    await closed();
    if (onpick) return onpick(s);
    const el = document.querySelector(s.sel);
    if (!el) return;
    for (let d = el.parentElement?.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true; // the folds around it open
    el.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
    const h = el.matches('h1, h2, h3, button, a, summary') ? el : (el.querySelector('h2, h3, summary') ?? el);
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
  }
  async function toTop() {
    await closed();
    window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
  }
</script>

{#if sections.length > 1}
  <div class="ab-host" class:inline data-abschnitte-host>
    <button type="button" class="ab-btn" onclick={openList} aria-haspopup="dialog" data-abschnitte>{t('Sections|jump')}<ChevronDown size={16} aria-hidden="true" /></button>
  </div>
{/if}

{#if open}
  <dialog class="sheet from-below ab-sheet" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => (open = false)} aria-labelledby="ab-h" data-abschnitte-sheet data-jump-sheet={hooks ? '' : undefined}>
    <div class="vd-head">
      <h2 id="ab-h">{t('Sections|jump')}</h2>
      <button type="button" class="ib" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>
    <ul class="ab-list">
      {#each here as s (s.key)}
        <li><button type="button" data-abschnitt={s.key} data-jump-all-to={hooks ? s.key : undefined} onclick={() => pick(s)}>{s.label}<ChevronRight size={16} aria-hidden="true" /></button></li>
      {/each}
    </ul>
    <div class="vd-foot">
      <button type="button" class="up" data-abschnitt="top" onclick={toTop}><ArrowUp size={16} aria-hidden="true" />{t('Back to top')}</button>
    </div>
  </dialog>
{/if}

<style>
  /* a calm line in the flow of the page, right under its head; it scrolls away with the content */
  .ab-host {
    display: flex;
    margin: 0 0 var(--sp-2, 8px);
  }
  .ab-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 0 2px;
    border: 0;
    background: transparent;
    color: var(--ink-2);
    font: 500 var(--fs-small) var(--font-body);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  /* a row of its own spans the page like a quiet closed line («Sections» left, the arrow right), so it is no half-empty row (Handy-Dichte) */
  .ab-host:not(.inline) .ab-btn {
    flex: 1;
    justify-content: space-between;
    padding: 0 4px;
    text-decoration: none;
  }
  .ab-btn:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
  .ab-sheet {
    max-width: 420px;
  }
  .vd-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .vd-head h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .ib {
    display: inline-grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--ink);
    cursor: pointer;
  }
  .ab-list {
    display: grid;
    gap: 2px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
  }
  .ab-list button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    min-height: var(--row);
    padding: 0 12px;
    border: 0;
    border-radius: var(--r-ctl);
    background: transparent;
    color: var(--ink);
    font: 500 var(--fs-body) var(--font-body);
    text-align: left;
    cursor: pointer;
  }
  .ab-list button:hover,
  .ab-list button:focus-visible {
    background: var(--paper-2, var(--ground));
  }
  /* «Back to top» is the main button of the window: it stays in the foot while a long list scrolls */
  .up {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    min-height: var(--tap);
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: transparent;
    color: var(--ink);
    font: 600 var(--fs-body) var(--font-body);
    cursor: pointer;
  }
  .up button {
    justify-content: flex-start;
    color: var(--ink-2);
  }
  .ab-host.inline {
    margin: 0 0 0 auto;
  }
  @media print {
    .ab-host {
      display: none;
    }
  }
</style>
