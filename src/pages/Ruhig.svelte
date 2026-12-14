<script>
  /**
   * Paket C «Ruhig und persönlich» (Noah 24.10.2026, 996 Ideen «1b 2a 3b 4b 5a»: the whole package):
   * Ich › Ruhig und persönlich (#/me/ruhig). Since the Navigationstest 13.12.2026 (Vorschlag 5) the ten parts are rows of this ONE page
   * (lib/ruhig/Hub.svelte); the old addresses #/me/ruhig/<key> open the page with that row open (lib/ruhig/subs.js).
   * Everything is a suggestion: nothing is switched on by itself, everything can be changed and deleted.
   */
  import Crumbs from '../lib/ui/Crumbs.svelte';
  import PageHead from '../lib/ui/PageHead.svelte';
  import { t } from '../lib/i18n.svelte.js';
  import { subKeyOf } from '../lib/ruhig/subs.js';
  import Hub from '../lib/ruhig/Hub.svelte';
  import '../lib/ruhig/ruhig.css';

  let { hash = '' } = $props();
  const key = $derived(subKeyOf(hash));
</script>

<div class="rh-page" data-ruhig={key || 'hub'}>
  <Crumbs crumbs={[{ label: t('Me|place'), href: '#/me' }]} here={t('Calm and personal')} />
  <PageHead title={t('Calm and personal')} text={t('Small things that make the app quieter and more your own. Nothing here is switched on by itself.')} />
  <Hub {hash} />
</div>

<style>
  .rh-page {
    max-width: 760px;
  }
</style>
