<script>
  /**
   * v0.105.0 Design-Refresh P8 «Aktiv»: the path above the title of an Aktiv page, «‹ Aktiv › Ziele»:
   * the places above as links, the page itself last (not a link); drawn by PfadZeile with the one rule of wege.js (Test «App aus einem Guss»
   * F1: three steps at most, no word twice, a tab or a chip has no path). path: [{ href, label }], here: this page's name.
   */
  import { t } from '../../i18n.svelte.js';
  import { helpHere } from '../../pageinfo/here.svelte.js';
  import PfadZeile from '../../nav/PfadZeile.svelte'; // the one path line of the app (Test «App aus einem Guss» F1)
  import { fitSteps } from '../../nav/wege.svelte.js'; // «Wege»: the path starts with the place and tab of the map of the app

  let { path = [], here = '', back = null } = $props(); // back: { href, label } = «‹ Back to Heute», the page you came from (UI-Prüfung A2)
  // the page is named once: a last step with its name goes («Ideen › Ideen», impeccable F-10)
  const shown = $derived(fitSteps(helpHere.route, path, here));
</script>

<PfadZeile steps={shown} here={here} cls="crumb" label={t('Where you are')} {back} />
