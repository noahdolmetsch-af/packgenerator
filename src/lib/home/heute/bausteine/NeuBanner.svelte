<script module>
  // «Banner Was ist neu» (Noah 23.11.2026 «1-5a»): ONE narrow line under the chips after an update, «since your last visit»
  export const slot = 'gruss';
  export const order = 30;
  export const show = (h) => h.ready && !h.editing && h.bannerEntries.length > 0;
</script>

<script>
  import NewsBanner from '../../../know/NewsBanner.svelte';
  import { BEFORE } from '../../../whatsnew.js';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<NewsBanner entries={h.bannerEntries} from={h.newsFrom ?? BEFORE} onclose={h.closeBanner} />
