<script>
  /**
   * «Alles finden 2» (Noah 22.10.2026 «1a», new proposal): pages that stood far down a long page (Rückblick › Heatmap,
   * Neuland …; Verschleiss › Velo verpacken …) as one row of chips right under the title. The rows further down stay.
   * links: [{ href, label, key }] (labels already translated); label: the row's name for screen readers.
   * «Touren sichtbar» / «Alltag sichtbar» (Noah 24.10.2026 «1a 2b 3a»): a chip can also do something on the page:
   * { onclick } runs it, { jump: 'css selector' } scrolls to that part of the page. A jump chip shows only while its
   * part is on the page (some parts come only in some situations).
   * { jump, card } (Auswerten › Woche, 01.12.2026): the part sits in a folded card (CardFold, id `card`); the chip is always there, a tap opens the
   * card, waits until the part is drawn and then jumps.
   */
  import { setCardOpen } from './CardFold.svelte';
  // sticky: on a computer the row stays at the top while the page scrolls (Auswerten › Woche, Noah 05.12.2026 «4b»)
  let { links = [], label = '', sticky = false } = $props();

  let present = $state(new Set());
  const jumps = $derived(links.filter((l) => l.jump && !l.card).map((l) => l.jump));
  $effect(() => {
    if (!jumps.length) return;
    const look = () => (present = new Set(jumps.filter((s) => document.querySelector(s))));
    look();
    let raf = 0;
    const obs = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(look);
    });
    obs.observe(document.querySelector('main') ?? document.body, { childList: true, subtree: true });
    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
    };
  });
  const shown = $derived(links.filter((l) => !l.jump || l.card || present.has(l.jump)));

  /** The part of a folded card: open the card, wait (up to 2 s) until the part is drawn. */
  async function appear(sel, card) {
    if (document.querySelector(sel)) return;
    for (const c of [card].flat()) await setCardOpen(c, true);
    for (let i = 0; i < 120 && !document.querySelector(sel); i++) await new Promise((r) => requestAnimationFrame(r));
  }
  async function jump(sel, card) {
    if (card) await appear(sel, card);
    const el = document.querySelector(sel);
    if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true; // a fold opens, so what the chip names is visible
    for (let d = el.parentElement?.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true; // also the folds around it
    el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    const focusable = el.matches('button, a, input, textarea, select, [tabindex]') ? el : (el.tagName === 'DETAILS' ? el.querySelector(':scope > summary') : el.querySelector('h2, h3, button, a'));
    if (focusable && !focusable.matches('button, a, input, textarea, select')) focusable.setAttribute('tabindex', '-1');
    focusable?.focus({ preventScroll: true });
  }
</script>

{#if shown.length}
  <nav class="ql" class:sticky aria-label={label} data-quick-links>
    {#each shown as l (l.key ?? l.href ?? l.jump)}
      {#if l.jump}<button type="button" onclick={() => jump(l.jump, l.card)} data-quick={l.key}>{l.label}</button>
      {:else if l.onclick}<button type="button" onclick={l.onclick} data-quick={l.key}>{l.label}</button>
      {:else}<a href={l.href} data-quick={l.key}>{l.label}</a>{/if}
    {/each}
  </nav>
{/if}

<style>
  .ql {
    display: flex;
    gap: 6px;
    margin: 0 0 12px;
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 2px;
  }
  /* a computer keeps the row in view; a phone keeps it in the flow (the bottom bar and the top bar already take room) */
  @media (min-width: 900px) and (min-height: 501px) {
    .ql.sticky {
      position: sticky;
      top: 0;
      z-index: 5;
      padding: 8px 0;
      background: var(--tint, var(--ground));
      border-bottom: 1px solid var(--line);
    }
  }
  .ql a,
  .ql button {
    flex: none;
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: 99px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
    font-weight: 500;
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
  }
  .ql a:hover,
  .ql button:hover {
    border-color: var(--ink-3);
  }
</style>
