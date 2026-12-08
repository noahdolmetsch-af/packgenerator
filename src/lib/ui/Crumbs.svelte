<script>
  /**
   * P3b «Bedienregeln», I2a (Noah 15.10.2026 «2a»): the path back is the full path everywhere
   * («‹ Ich › Darstellung»), the same look as VeloHead and PathHead; for pages that had only «‹ Ich»
   * or «← Vorlagen». crumbs: [{ label, href }], every step before the page; here: the page itself.
   */
  import { t } from '../i18n.svelte.js';
  import { helpHere } from '../pageinfo/here.svelte.js';
  import { fitSteps } from '../nav/wege.svelte.js'; // «Wege»: the path starts with the place and tab of the map of the app
  import { backOriginOf } from '../nav/herkunft.svelte.js';
  import PfadZeile from '../nav/PfadZeile.svelte'; // the one path line of the app (Test «App aus einem Guss» F1)

  let { crumbs = [], here = '' } = $props();
  // the path shows the fixed place; where you came from stands apart in front of it (zurueck.js, Noah «1a 2a 3a 4a» 07.12.2026)
  const steps = $derived(fitSteps(helpHere.route, crumbs, here));
  const origin = $derived(backOriginOf(steps));
</script>

<PfadZeile {steps} back={origin} {here} cls="crumbs back" label={t('Path')} />
