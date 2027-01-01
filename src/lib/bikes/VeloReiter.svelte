<script>
  /**
   * «Eine Velo-Seite pro Velo» (Navigationstest 13.12.2026, Vorschlag 4, Noah «2b» 13.12.2026 14:41, `docs/decisions/velo-eine-seite.md`):
   * one strip with the five views of ONE bike, on each of them: Pflege · Verschleiss · Setup · Werkstatt · Mappe.
   * Every view keeps its own address (nothing moves, old links stay); the strip only joins them, so «Canyon Lux» is one place
   * with five tabs and not six separate pages. The bike stays chosen when you switch (`bikeId` goes into every address).
   * view: 'care' | 'wear' | 'rig' | 'shop' | 'mappe' (the lit one); bikeId: the chosen bike (without one the strip is not shown).
   */
  import Seg from '../ui/Seg.svelte';
  import { t } from '../i18n.svelte.js';
  import { bikesHash } from '../bikes.js';

  let { view = 'care', bikeId = null } = $props();
  const TO = $derived({
    care: bikesHash({ tab: 'care', bike: bikeId, open: true }),
    wear: bikesHash({ tab: 'care', view: 'wear', bike: bikeId }),
    rig: bikesHash({ tab: 'rig', bike: bikeId }),
    shop: bikesHash({ tab: 'shop', bike: bikeId }),
    mappe: bikesHash({ tab: 'setup', bike: bikeId, sheet: 'all' }),
  });
  const options = $derived([
    { key: 'care', name: t('Care|tab') },
    { key: 'wear', name: t('Wear|page') },
    { key: 'rig', name: t('Setup') },
    { key: 'shop', name: t('Workshop|tab') },
    { key: 'mappe', name: t('Folder|sheets') },
  ]);
</script>

{#if bikeId}
  <div class="vr" data-velo-reiter={view}>
    <Seg small {options} value={view} label={t('Views of this bike')} onchange={(k) => (location.hash = TO[k])} />
  </div>
{/if}

<style>
  .vr {
    margin: 0 0 12px;
    min-width: 0;
    max-width: 100%;
  }
  @media print {
    .vr {
      display: none;
    }
  }
</style>
