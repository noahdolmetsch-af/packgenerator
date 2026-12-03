<script>
  import BikeChips from '../bikes/BikeChips.svelte';
  /**
   * Paket VG: the head of its pages (path back to the bike and to «Verschleiss», title, one line) and the
   * bikes as chips when there are several. view: the page's address part (bikes.js), so a chip keeps the page.
   */
  import { t } from '../i18n.svelte.js';
  import { bikesHash } from '../bikes.js';
  import VeloHead from '../bikes/VeloHead.svelte';

  let { bikes = [], bike = null, view, title, sub = '' } = $props();
</script>

<VeloHead
  crumbs={[{ label: t('Bike'), href: bikesHash({ tab: 'setup', bike: bike?.id ?? null }) }, { label: t('Care|tab'), href: bikesHash({ tab: 'care', bike: bike?.id ?? null, open: !!bike }) }, { label: t('Wear|page'), href: bikesHash({ tab: 'care', view: 'wear', bike: bike?.id ?? null }) }]}
  {title}
  {sub}
/>
{#if bikes.length > 1 && bike}
  <BikeChips {bikes} current={bike.id} label={t('Choose a bike')} hrefOf={(b) => bikesHash({ tab: 'care', view, bike: b.id })} />
{/if}

<style>
  /* a long bike name breaks inside its chip instead of making the page wider than the screen */
</style>
