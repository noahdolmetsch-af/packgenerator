<script>
  /**
   * «Weitere Stimmen» on the tour page (Noah 17.12.2026, Baustein E): quiet links to other places that know the ground around the start.
   * Only links, opened in a new tab; the app sends nothing and reads nothing from them.
   * tour: the open tour (line)
   */
  import { ExternalLink } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import LinkRow from '../ui/LinkRow.svelte';
  import { stimmenOf } from './stimmen.js';

  let { tour } = $props();
  const list = $derived(stimmenOf(tour));
</script>

{#if list.length}
  <section class="vst ich-sec" aria-labelledby="vs-stimmen" data-vs-stimmen>
    <div class="ich-h"><div><h2 id="vs-stimmen">{t('More voices')}</h2><p class="ich-hs">{t('Other places that know the ground around the start. They open in a new tab; the app sends them only the start of the tour, rounded to about one kilometre.')}</p></div></div>
    <LinkRow>
      {#each list as s (s.id)}
        <a class="btn btn-link" href={s.href} target="_blank" rel="noopener noreferrer" title={t(s.sub)} data-vs-stimme={s.id}><ExternalLink size={16} aria-hidden="true" />{t(s.name)}</a>
      {/each}
    </LinkRow>
  </section>
{/if}

<style>
  .vst {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
</style>
