<script>
  /**
   * «Was die App über dich weiss» (Datenfluss, Noah 03.12.2026 «1-5a», Schritt 3): Ich › Was die App weiss (#/me/weiss), a page of Auswerten ›
   * Verlauf. What the app has worked out about you, each line with where it comes from and «Stimmt» / «Stimmt nicht».
   */
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import Weiss from '../lib/weiss/Weiss.svelte';
  import { t } from '../lib/i18n.svelte.js';
  import '../lib/ich/ich.css';
  import PasstHier from '../lib/ui/PasstHier.svelte';
</script>

<div class="ich-page wspage">
  <VeloHead crumbs={[{ label: t('Analysis|place'), href: '#/auswerten' }, { label: t('Course|tab'), href: '#/auswerten/verlauf' }]} here={t('What the app knows')} title={t('What the app knows about you')} sub={t('What your data says, in short lines. Say «Fits» or «Does not fit»; your answers stay on this device.')} />
  <Weiss />
  <PasstHier place="weiss" />
</div>

<style>
  .wspage {
    max-width: var(--w-text, 900px);
  }
</style>
