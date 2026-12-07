<script>
  /**
   * «Pfad auf jeder Seite» (Noah 28.10.2026 «1a»): a quiet line above the page, «Plan › Week › Title»,
   * built from the place and tab the app already knows (the same names as «Anpassen»), plus the page's own
   * title once it is drawn. Pages that draw their own path (PathHead, Crumbs, VeloHead, a trip band) keep it:
   * this line stays away when `main` holds one. Switch in Ich › Darstellung › Bedienung (ops.path).
   */
  import { t } from '../i18n.svelte.js';
  import { PLACE_TABS, tabOf, ONE_LEVEL } from '../nav.js';
  import { wide } from '../media.svelte.js';
  import InfoDot from './InfoDot.svelte';
  import PfadZeile from './PfadZeile.svelte';
  import { infoOfTab } from './spotinfo.js';
  import { fitSteps } from './wege.svelte.js';

  let { place, hash } = $props();

  // the title the page draws itself (the pages load later, so watch until it is there)
  let title = $state('');
  // a page that draws its own path (PathHead, Crumbs, VeloHead, a trip band) keeps it: no second line
  let own = $state(false);
  $effect(() => {
    void hash;
    title = '';
    own = false;
    const main = document.querySelector('main');
    if (!main) return;
    const read = () => {
      const h = main.querySelector('[data-page-title], h1');
      title = h?.textContent?.trim() ?? '';
      own = [...main.querySelectorAll('nav.pcrumbs, nav.crumbs, nav.crumb, nav[data-pfadzeile]')].some((n) => !n.closest('[data-pathrow]'));
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(main, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  });

  // the «i» of the tab (Schritt 2): where it comes from, what belongs to it
  const tabInfo = $derived(infoOfTab(place, tabOf(place, hash)));
  // Test «App aus einem Guss» F1/F3: the same rule as every head (wege.js): a place, a tab or a chip has no path; a page deeper than that says
  // «Place › Page» (three steps at most, no word twice, also for Ich, which is no place of the sidebar)
  const steps = $derived(fitSteps(hash, [], title));
  const showPath = $derived(!own && !!title && steps.length > 0);
  // the «i» of the tab stands at the end of the chips when there are chips (PlaceTabs.svelte); here only when there is no row of chips
  const tabs = $derived(PLACE_TABS[place] ?? []);
  const curTab = $derived(tabs.find((x) => x.key === tabOf(place, hash)));
  // «Eine Ebene» (Noah 06.12.2026): on a computer the chips of ONE_LEVEL places are gone (the pages stand in the sidebar), so the «i» stands here
  const chipsShown = $derived((curTab?.subs?.length ?? 0) > 1 && curTab?.chips !== false && !(wide.matches && ONE_LEVEL.has(place)));
</script>

{#if showPath || (tabInfo && !chipsShown)}
  <div class="pathrow" data-pathrow>
    {#if showPath}<PfadZeile {steps} here={title} cls="pathline" label={t('Where you are')} data-pathline />{/if}
    {#if tabInfo && !chipsShown}<span class="pi"><InfoDot info={tabInfo} id={`tab.${place}`} /></span>{/if}
  </div>
{/if}

<style>
  .pathrow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: 0 0 var(--sp-2, 8px);
    min-width: 0;
  }
  .pi {
    margin-left: auto;
  }
</style>
