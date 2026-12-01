<script>
  /**
   * «Mehr in Auswerten ›» (until 01.12.2026 «Alle Auswertungen», Noah 27.11.2026 «3a», Paket C of «Haken-Analysen an einem Ort»; renamed because «Alle Auswertungen» now names the card on Auswerten › Heute, Noah 01.12.2026): one quiet line at the end of the
   * old places that show tick figures (Aktiv, Sports year › Ticks and rhythm, Week in review, Form and recovery). It leads to
   * Auswerten › Woche, the one place for the tick analyses. Content first: it always stands below the content, never above.
   */
  import { ChevronRight } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
</script>

<a class="btn btn-link sm alle" href="#/auswerten/woche" data-alle-auswertungen>{t('More in Auswerten')}<ChevronRight size={16} aria-hidden="true" /></a>

<style>
  .alle {
    align-self: flex-start;
  }
</style>
