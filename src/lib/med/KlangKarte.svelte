<script>
  /**
   * «Klang und Audio» (Impeccable Meditation 29.12.2026, Noah «alle befunde bauen», F1): the three extras of the meditation page
   * (playlist, BewusstseinsSchule, own audios) in ONE card with three parts instead of three cards, each part keeps its own
   * content and its own empty line. Before: three cards one under the other, two of them often empty.
   */
  import PlaylistCard from './PlaylistCard.svelte';
  import BewusstseinsLinks from './BewusstseinsLinks.svelte';
  import AudioCard from './AudioCard.svelte';
  import { t } from '../i18n.svelte.js';

  let { data, actId = 'meditation', minutes = 20, today, done = false } = $props();
</script>

<section class="surf pad klang" aria-labelledby="m-klang" data-klang-card>
  <h2 id="m-klang" class="h2">{t('Sound and audio')}</h2>
  <PlaylistCard {data} {actId} {minutes} {today} {done} flat />
  <BewusstseinsLinks ids={['meditationen', 'soul']} card flat timer={{ data, actId, minutes }} />
  <AudioCard {data} {actId} {minutes} flat />
</section>

<style>
  .klang {
    padding: 16px 18px;
    min-width: 0;
  }
  .h2 {
    margin: 0 0 4px;
    font: 600 var(--fs-card)/1.2 var(--font-brand);
  }
  /* the parts: one hairline between them */
  .klang :global(.flat) {
    min-width: 0;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--line);
  }
  .klang :global(.flat .h2) {
    font-size: var(--fs-label); /* a small caption (under 16 px), the card title is the only big one */
  }
</style>
