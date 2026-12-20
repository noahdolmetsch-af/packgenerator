<script>
  /**
   * «Kursblick» Hintergrund (Noah «2a» 19.12.2026, Idee 4 «Geschichte auf der langen Linie»): the closed row under a long
   * line that explains its numbered marks: the day, the name, two sentences and the source (geschichte.js).
   * marken: the answer of marken(days).
   */
  import { ExternalLink } from '@lucide/svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { t } from '../i18n.svelte.js';
  import { tagKurz } from './format.js';

  let { marken = [] } = $props();
</script>

{#if marken.length}
  <details class="gs" data-geschichte>
    <KlappZeile>{t('What happened then ({n})', { n: marken.length })}</KlappZeile>
    <ol class="gs-liste">
      {#each marken as m (m.nr)}
        <li data-ereignis={m.tag}>
          <span class="gs-nr num" aria-hidden="true">{m.nr}</span>
          <div class="gs-text">
            <b>{tagKurz(m.tag)} · {t(m.titel)}</b>
            <p>{t(m.text)}</p>
            <a href={m.href} target="_blank" rel="noopener noreferrer">{t('Source: {name}', { name: m.quelle })} <ExternalLink size={14} aria-hidden="true" /></a>
          </div>
        </li>
      {/each}
    </ol>
  </details>
{/if}

<style>
  .gs-liste {
    display: grid;
    gap: var(--sp-3);
    margin: 0;
    padding: var(--sp-2) 0 0;
    list-style: none;
  }
  .gs-liste li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: var(--sp-2);
  }
  .gs-nr {
    min-width: 20px;
    text-align: center;
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-2);
  }
  .gs-text {
    display: grid;
    gap: 2px;
  }
  .gs-text p {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .gs-text a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--fs-small);
  }
</style>
