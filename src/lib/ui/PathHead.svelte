<script>
  /**
   * SN3/SN5 «Seiten neu» (Noah 13.10.2026 «ich gebe alle bild mockups frei»): the head of a page as in the
   * mockups: a quiet path back («‹ Touren › Vorlagen»), the title, one quiet line, and the page's buttons
   * (`children`: at most one main button) right of the title on a computer, under it on a phone.
   * crumbs: [{ label, href }], every step before the page; the first gets the «‹». The last step of the
   * path is the page itself (`here`, else the title). `title` may be replaced by the snippet `heading`
   * (e.g. an inline rename field); `extra` is a snippet under the quiet line (a pill, a status).
   */
  import { t } from '../i18n.svelte.js';
  import { helpHere } from '../pageinfo/here.svelte.js';
  import { fitSteps } from '../nav/wege.svelte.js'; // «Wege»: the path starts with the place and tab of the map of the app
  import { backOriginOf } from '../nav/herkunft.svelte.js';
  import PfadZeile from '../nav/PfadZeile.svelte'; // the one path line of the app (Test «App aus einem Guss» F1)

  let { crumbs = [], here = '', title, sub = '', heading = null, extra = null, children = null } = $props();
  // the path shows the fixed place; where you came from stands apart in front of it (zurueck.js, Noah «1a 2a 3a 4a» 07.12.2026)
  const steps = $derived(crumbs.length ? fitSteps(helpHere.route, crumbs, here || title) : []);
  const origin = $derived(backOriginOf(steps));
</script>

<header class="phead">
  <PfadZeile {steps} back={origin} here={here || title} cls="pcrumbs" label={t('Path')} />
  <div class="prow">
    <div class="pleft">
      {#if heading}{@render heading()}{:else}<h1 class="title ptitle" tabindex="-1" data-page-title>{title}</h1>{/if}
      {#if sub}<p class="psub">{sub}</p>{/if}
      {@render extra?.()}
    </div>
    {#if children}<div class="pacts">{@render children()}</div>{/if}
  </div>
</header>

<style>
  .phead {
    margin: 0 0 var(--sp-5);
    min-width: 0;
  }
  .prow {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--sp-3) var(--sp-4);
  }
  .pleft {
    flex: 1 1 320px;
    min-width: 0;
  }
  .ptitle {
    margin: 0;
    overflow-wrap: break-word;
  }
  .psub {
    margin: 4px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-body);
    overflow-wrap: break-word;
  }
  .pacts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2);
  }
  @media (max-width: 719px) {
    .prow {
      flex-direction: column;
      /* Gesamttest 20.10.2026 C4: one column, one line; with wrap a long title would size the line, not the screen */
      flex-wrap: nowrap;
      align-items: stretch;
    }
    .pleft {
      flex: none;
    }
  }
  @media print {
    .pacts {
      display: none;
    }
  }
</style>
