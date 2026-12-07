<script>
  /**
   * «Navigation verbessern» 5 (Noah «1-5a» 07.12.2026, docs/decisions/ich-chips-oben.md): on a long page (Heute, Velos, a tour) a small
   * button «Sections ▾» appears as soon as you have scrolled a screen and a half. It opens a window with the parts of the page; a tap
   * goes to one, «Back to top» goes up. Nothing stands on top of the page when you arrive, so no new line above the content (Content first).
   * The button is fixed under the top bar, right (out of the page's flow, so it never pushes the page and never meets the bottom bars).
   * sections: [{ key, label, sel }] (labels already translated; `sel` a CSS selector, a part that is not on the page is left out);
   * onpick(section): optional, a page that has its own way to jump (the tour page) runs it instead of the plain scroll.
   */
  import { tick } from 'svelte';
  import { ChevronDown, ChevronRight, ArrowUp, X } from '@lucide/svelte';
  import { backClose } from './backclose.js';
  import { t } from '../i18n.svelte.js';

  let { sections = [], onpick = null } = $props();

  /** The button appears after this many screens of scrolling. */
  const AFTER = 1.5;
  let show = $state(false);
  let open = $state(false);
  let here = $state([]);
  let dialog = $state();
  let top = $state(60);

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const look = () => (here = sections.filter((s) => !s.sel || document.querySelector(s.sel)));

  $effect(() => {
    const on = () => {
      show = window.scrollY > AFTER * window.innerHeight;
      if (show) top = (document.querySelector('header.top')?.getBoundingClientRect().bottom ?? 52) + 8;
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
  });
  $effect(() => {
    if (open && dialog && !dialog.open) dialog.showModal();
  });

  function openList() {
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

{#if show && sections.length > 1}
  <div class="ab-host" style:--ab-top="{top}px" data-abschnitte-host>
    <button type="button" class="ab-btn" onclick={openList} aria-haspopup="dialog" data-abschnitte>{t('Sections|jump')}<ChevronDown size={16} aria-hidden="true" /></button>
  </div>
{/if}

{#if open}
  <dialog class="sheet from-below ab-sheet" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => (open = false)} aria-labelledby="ab-h" data-abschnitte-sheet>
    <div class="vd-head">
      <h2 id="ab-h">{t('Sections|jump')}</h2>
      <button type="button" class="ib" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>
    <ul class="ab-list">
      {#each here as s (s.key)}
        <li><button type="button" data-abschnitt={s.key} onclick={() => pick(s)}>{s.label}<ChevronRight size={16} aria-hidden="true" /></button></li>
      {/each}
    </ul>
    <div class="vd-foot">
      <button type="button" class="up" data-abschnitt="top" onclick={toTop}><ArrowUp size={16} aria-hidden="true" />{t('Back to top')}</button>
    </div>
  </dialog>
{/if}

<style>
  /* fixed under the top bar, out of the flow of the page (it takes no room and moves nothing) */
  .ab-host {
    position: fixed;
    top: var(--ab-top, 60px);
    right: max(12px, env(safe-area-inset-right));
    z-index: 4;
  }
  @media (min-width: 900px) {
    .ab-host {
      right: 24px;
    }
  }
  .ab-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap-m);
    padding: 0 14px;
    border: 0;
    border-radius: 999px;
    background: var(--ink);
    color: var(--paper);
    font: 600 var(--fs-small) var(--font-body);
    box-shadow: var(--shadow-2);
    cursor: pointer;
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
  @media print {
    .ab-host {
      display: none;
    }
  }
</style>
