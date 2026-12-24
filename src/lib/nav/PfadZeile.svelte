<script>
  /**
   * «Pfad-Baustein» (Noah «1-5a» 01.12.2026, Test «App aus einem Guss», F1): the one line that says «Wo bin ich» above the title, drawn by one
   * component for every head (PathHead, Crumbs, VeloHead, Crumb of Aktiv, PathLine). The rule lives in wege.js (fitSteps, pfadRegel):
   * at most three steps with the page itself, no word twice, the first step is the place of the sidebar, a tab or a chip has no path.
   * This component only draws: «‹» in front leads one step up, the steps are links, the page itself is the last word (no link).
   * steps: [{ label, href }] (every step before the page, already fitted), here: the page's own name or '', cls: the class the heads
   * always had (pcrumbs, crumbs, crumb, pathline: tests and styles know them), label: the aria-label of the line,
   * back: { href, label } = «‹ Back to Heute» (Aktiv: the page you came from).
   * On a phone the line stays ONE line (a long step shortens with «…»), so the title starts higher (F3). The step just before the
   * page itself (often a long trip name) gives way first: the place at the front and the page's own word stay whole (impeccable Touren 24.12.2026).
   */
  import { ChevronLeft, ChevronRight } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { helpHere } from '../pageinfo/here.svelte.js';
  import { verbindungOf, ohneWeg } from './verbindung.js';
  import { verbunden, pfadZeigt } from './verbindung.svelte.js';

  let { steps = [], here = '', cls = '', label = '', back = null, ...rest } = $props();
  // «Wo bin ich, wie hängt es zusammen?» (Noah «1-5a» 07.12.2026): on a Touren page the right half of the line says what it goes with
  const route = $derived(helpHere.route || (typeof location !== 'undefined' ? location.hash : ''));
  const related = $derived(steps.length || back ? ohneWeg(verbindungOf(route), [...steps, ...(back ? [back] : [])]) : []);
  const drawn = $derived(steps.length > 0 || !!back);
  $effect(() => {
    if (!drawn) return;
    pfadZeigt.hash = route;
    return () => {
      if (pfadZeigt.hash === route) pfadZeigt.hash = '';
    };
  });
  $effect(() => {
    if (!related.length) return;
    verbunden.hash = route;
    return () => {
      if (verbunden.hash === route) verbunden.hash = '';
    };
  });
</script>

{#if steps.length || back}
  <nav class="pz {cls}" aria-label={label || t('Path')} data-pfadzeile {...rest}>
    {#if back}<a class="back" href={back.href} data-crumb-back title={t('Back to {place}', { place: back.label })}><ChevronLeft size={14} aria-hidden="true" /><span>{t('Back to {place}', { place: back.label })}</span></a>{#if steps.length || here}<ChevronRight class="sep psep" size={14} aria-hidden="true" />{/if}{/if}
    {#each steps as c, n (n)}
      <a class:first={n === 0 && !back} class:mid={n > 0 && n === steps.length - 1 && !!here} href={c.href} title={c.label}>{#if n === 0 && !back}<ChevronLeft size={14} aria-hidden="true" />{/if}<span>{c.label}</span></a>{#if here || n < steps.length - 1}<ChevronRight class="sep psep" size={14} aria-hidden="true" />{/if}
    {/each}
    {#if here}<span class="here" aria-current="page" title={here}>{here}</span>{/if}
    {#if related.length}<span class="rel" data-verbindung><span class="rel-t">{t('Goes with|path')}</span>{#each related as r, n (r.href)}{n ? ', ' : ' '}<a href={r.href}>{t(r.label)}</a>{/each}</span>{/if}
  </nav>
{/if}

<style>
  .pz {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 0 2px;
    margin: 0 0 4px;
    min-width: 0;
    font-size: var(--fs-small);
    line-height: 1.3;
    color: var(--ink);
  }
  .pz a {
    position: relative;
    display: inline-flex;
    flex: 0 1 auto;
    align-items: center;
    gap: 2px;
    min-width: 0;
    color: var(--ink-3);
    text-decoration: none;
  }
  .pz a:visited {
    color: var(--ink-3);
  }
  .pz a:hover {
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  /* a long middle step (a trip name) shortens first; «Touren» and the page's own word keep their room (a page title may take 60 %) */
  .pz:has(.mid) a.first,
  .pz:has(.mid) .here {
    flex-shrink: 0;
  }
  .pz:has(.mid) .here {
    max-width: 60%;
  }
  .pz a > span,
  .here {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* the right half: what the page goes with; on a narrow screen it wraps under the path, still inside the one line */
  .pz:has(.rel) {
    flex-wrap: wrap;
  }
  .rel {
    flex: 0 1 auto;
    margin-left: 8px;
    min-width: 0;
    color: var(--ink-3);
  }
  .rel a {
    display: inline;
    color: var(--ink-2);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .back {
    color: var(--ink);
    font-weight: 600;
  }
  /* 44 px tap area around the small words, without moving the layout */
  .pz a::after {
    content: '';
    position: absolute;
    left: -4px;
    right: -4px;
    top: 50%;
    height: 44px;
    min-width: 44px; /* a short word («Ich», «Velo») still has a 44 px wide tap area */
    transform: translateY(-50%);
  }
  .pz :global(.sep) {
    flex: none;
    color: var(--ink-3);
  }
  .here {
    flex: 0 1 auto;
    color: var(--ink);
  }
  @media print {
    .pz {
      display: none;
    }
  }
</style>
