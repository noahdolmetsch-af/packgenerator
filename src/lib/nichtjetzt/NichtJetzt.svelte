<script>
  /**
   * «Nicht jetzt» (Noah 01.12.2026, Vereinfachung 1): the one button that puts a card on Heute away. A tap opens three
   * choices in the same line (no popup, so nothing is cut off): «Heute nicht», «Diese Woche nicht», «Nicht mehr zeigen».
   * A note with «Rückgängig» follows (8 s). Brought back under Ich › Eigene Werte › Weggelegt.
   */
  import { t } from '../i18n.svelte.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { putAway, setBack } from './nichtjetzt.svelte.js';
  import { NJ_CARDS } from './nichtjetzt.js';

  let { id, today, onaway = null } = $props();
  let open = $state(false);

  const say = (level, name) =>
    level === 'today'
      ? t('«{name}» is away for today.', { name })
      : level === 'week'
        ? t('«{name}» is away until Sunday.', { name })
        : t('«{name}» is not shown again. Bring it back under Own values.', { name });

  function choose(level) {
    open = false;
    const name = t(NJ_CARDS[id]);
    const before = putAway(id, level, today);
    onaway?.(level);
    offerDone(say(level, name), () => setBack(id, before));
  }
</script>

{#if open}
  <span class="nj" role="group" aria-label={t('Not now|nj')} data-nj-menu={id}>
    <button type="button" class="btn btn-link" onclick={() => choose('today')} data-nj-today>{t('Not today|nj')}</button>
    <button type="button" class="btn btn-link" onclick={() => choose('week')} data-nj-week>{t('Not this week|nj')}</button>
    <button type="button" class="btn btn-link" onclick={() => choose('never')} data-nj-never>{t('Never show again|nj')}</button>
  </span>
{:else}
  <button type="button" class="btn btn-link" aria-expanded="false" onclick={() => (open = true)} data-nj={id}>{t('Not now|nj')}</button>
{/if}

<style>
  .nj {
    display: flex;
    flex: 1 1 100%;
    flex-wrap: wrap;
    gap: 0 4px;
    min-width: 0;
  }
</style>
