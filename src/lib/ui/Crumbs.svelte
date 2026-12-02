<script>
  /**
   * P3b «Bedienregeln», I2a (Noah 15.10.2026 «2a»): the path back is the full path everywhere
   * («‹ Ich › Darstellung»), the same look as VeloHead and PathHead; for pages that had only «‹ Ich»
   * or «← Vorlagen». crumbs: [{ label, href }], every step before the page; here: the page itself.
   */
  import { t } from '../i18n.svelte.js';
  import { helpHere } from '../pageinfo/here.svelte.js';
  import { fitSteps } from '../nav/wege.svelte.js'; // «Wege»: the path starts with the place and tab of the map of the app
  import { backCrumbsOf } from '../nav/herkunft.svelte.js';
  import PfadZeile from '../nav/PfadZeile.svelte'; // the one path line of the app (Test «App aus einem Guss» F1)

  let { crumbs = [], here = '' } = $props();
  // Durchklick-Fund 3: a one-step path names where you came from (zurueck.js)
  const steps = $derived(backCrumbsOf(fitSteps(helpHere.route, crumbs, here)));
</script>

<PfadZeile {steps} {here} cls="crumbs back" label={t('Path')} />
