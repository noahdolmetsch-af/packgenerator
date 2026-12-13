<script>
  import Lead from '../ui/Lead.svelte';
  import AreaTile from '../ui/AreaTile.svelte'; // «Bereichs-Symbol vor dem Titel» (Noah «1-5a» 13.12.2026)
  /**
   * Design-Refresh P7 «Velo» (V5–V14, Noah 12.10.2026): the head of a bike sub-page as in the mockups:
   * a quiet path back («‹ Velo › Pflege › Gravel Blau»), the page title, one quiet line, and the
   * page's buttons below (children). The last step of the path is the page itself (no link).
   * crumbs: [{ label, href }] — every step before the page; the first one gets the «‹».
   * back: { href, label } — «‹ Back to …» in front of the path, in the same line (a page opened from another one, like the assistant from «Ask your data»).
   * bike: «Bilder in der App» 1b (Noah 20.10.2026): the chosen bike; its photo shows pale behind the head
   * and a quiet button opens its setup photos (HeadPhoto). Left out: the head as before.
   */
  import HeadPhoto from '../bilder/HeadPhoto.svelte';
  import { t } from '../i18n.svelte.js';
  import { helpHere } from '../pageinfo/here.svelte.js';
  import { fitSteps } from '../nav/wege.svelte.js'; // «Wege»: the path starts with the place and tab of the map of the app
  import { backOriginOf } from '../nav/herkunft.svelte.js';
  import PfadZeile from '../nav/PfadZeile.svelte'; // the one path line of the app (Test «App aus einem Guss» F1)

  // tabName: the name for the browser tab when the big title is only one view of a page («Gold» of Kursblick: «Gold · Kursblick»)
  let { crumbs = [], here = '', title, sub = '', children = null, bike = null, tabName = '', back = null, place = '' } = $props();
  // the path shows the fixed place; where you came from stands apart in front of it (zurueck.js, Noah «1a 2a 3a 4a» 07.12.2026)
  const steps = $derived(back ? [] : crumbs.length ? fitSteps(helpHere.route, crumbs, here || title, { bars: false, own: !!bike }) : []);
  const origin = $derived(back ? null : backOriginOf(steps));
</script>

<header class="vhead" class:withpic={!!bike}>
  {#if bike}<HeadPhoto {bike} />{/if}
  <PfadZeile {steps} back={back ?? origin} here={here || title} cls="crumbs" label={t('Path')} />
  <h1 class="title" data-page-title data-tab-name={tabName || undefined}>{#if place}<AreaTile {place} />{/if}{title}</h1>
  {#if sub}<p class="vsub"><Lead text={sub} /></p>{/if}
  {#if children}<div class="vacts">{@render children()}</div>{/if}
</header>

<style>
  .vhead {
    margin: 0 0 20px;
    min-width: 0;
  }
  /* 1b: the texts lie above the pale photo */
  .withpic {
    position: relative;
    isolation: isolate;
  }
  .withpic > :global(:not(img):not(dialog)) {
    position: relative;
    z-index: 1;
  }
  h1 {
    margin: 0;
    overflow-wrap: break-word;
  }
  /* P-1 (Noah 04.12.2026): a long title on a phone leaves the right end of its row free for the star of the page (it lay on the tabs above) */
  @media (max-width: 719px) {
    h1 {
      padding-right: 40px;
      /* Nachtlauf 05.12.2026: at 320 px a long one-word title («Zusammenhänge», «Werkzeugkasten») broke inside the word because of the 40 px; the title gets
         a little smaller on a narrow phone instead (32 px from 372 px on, as before) */
      --fs-page-schmal: min(var(--fs-page), 8.4vw);
      font-size: var(--fs-page-schmal);
    }
  }
  .vsub {
    margin: 6px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-body);
    overflow-wrap: break-word;
  }
  .vacts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 16px;
  }
  @media print {
    .vhead {
      display: none;
    }
  }
</style>
