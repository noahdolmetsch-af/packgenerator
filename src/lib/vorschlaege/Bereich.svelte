<script>
  /**
   * «Vorschläge unter einem Dach» (Noah «1-5a» 02.01.2027, Frage 2a, `docs/decisions/vorschlaege-ein-dach.md`): the one row of switches on top of every page
   * of the area «Vorschläge» (Touren › Abenteuer › Vorschläge): Für heute · Mountainbike · Skitouren · Runde · Neues. It replaces the choice «Mountain bike | Ski tours»
   * and the chip «Round for me». Four switches are pages (each keeps its old address); «Runde» opens the window «Round for me» from any of them.
   * active: 'heute' | 'mtb' | 'ski' | 'neu'; onpick(key): the suggestions page keeps its own state for mtb and ski, others just go to the address.
   */
  import { t } from '../i18n.svelte.js';
  import { BEREICH, SPORT_KEY } from './bereich.js';
  import { Trees } from '@lucide/svelte';

  let { active = 'mtb', onpick = null } = $props();
  let roundOpen = $state(false);

  function pick(b) {
    if (b.window) {
      roundOpen = true;
      return;
    }
    if (b.key === 'mtb' || b.key === 'ski') {
      try {
        localStorage.setItem(SPORT_KEY, b.key);
      } catch {
        /* private window: the choice is just not kept */
      }
    }
    if (onpick && (b.key === 'mtb' || b.key === 'ski')) return onpick(b.key);
    if (location.hash !== b.href) location.hash = b.href;
  }
</script>

<div class="bereich" role="group" aria-label={t('Kind of suggestion|vs')} data-vs-bereich data-vs-sport>
  {#each BEREICH as b (b.key)}
    <button
      type="button"
      class="chip"
      aria-pressed={b.window ? undefined : active === b.key}
      aria-haspopup={b.window ? 'dialog' : undefined}
      data-vs-bereich-btn={b.key}
      data-vs-sport-btn={b.key === 'mtb' || b.key === 'ski' ? b.key : undefined}
      data-vs-round={b.window ? '' : undefined}
      onclick={() => pick(b)}
    >{#if b.window}<Trees size={16} aria-hidden="true" />{/if}{t(b.name)}</button>
  {/each}
</div>
{#if roundOpen}{#await import('../ueberraschung/SurpriseSheet.svelte') then m}<m.default mode="round" onclose={() => (roundOpen = false)} />{:catch}{/await}{/if}

<style>
  .bereich { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 var(--sp-4); }
  .chip { display: inline-flex; align-items: center; gap: 6px; min-height: var(--tap); padding: 0 var(--sp-4); border: 1px solid var(--line-strong); border-radius: var(--r-pill); background: var(--card); color: var(--ink); font: inherit; font-weight: 600; cursor: pointer; }
  /* on a phone the chips share the rows, so the second row is not half empty (Noah 06.12.2026, docs/decisions/dichte-touren-velos.md) */
  @media (max-width: 700px) { .chip { flex: 1 1 auto; justify-content: center; } }
  .chip[aria-pressed='true'] { background: var(--brand); color: var(--brand-ink); border-color: var(--brand); }
</style>
