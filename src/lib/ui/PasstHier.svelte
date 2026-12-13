<script>
  import KlappZeile from './KlappZeile.svelte';
  /**
   * «Wegweiser statt Katalog» PR 2: the row «Fits here» at the end of a section (src/lib/passthier.js). Only a suggestion:
   * a function marked «Not for me» (Me › Calmer) stays out.
   */
  import { liveQuery } from 'dexie';
  import { t } from '../i18n.svelte.js';
  import { db } from '../db.js';
  import { goFeature } from '../know/featureRun.js';
  import { NOT_KEY, notForMeOf } from '../ruhig/weniger.js';
  import { passtHier, TOOL_PLACES } from '../passthier.js';

  // only: show just these functions of the place (the trip page shows time zones and phrases only for a trip abroad)
  let { place = '', fold = false, only = null } = $props();
  const notQ = liveQuery(async () => notForMeOf((await db.settings.get(NOT_KEY))?.value));
  const items = $derived($notQ ? passtHier(place, $notQ).filter((f) => !only || only.includes(f.id)) : []);
  // «Werkzeuge hier»: a row of tools says so (Noah «2b» 13.12.2026, Vorschlag 8)
  const label = $derived(TOOL_PLACES.has(place) ? t('Tools here') : t('Fits here'));
  const hid = $derived(`ph-${place}`);
</script>

{#if items.length && fold}
  <!-- Diese Woche aufräumen (23.11.2026): on request of a page the row is one closed line -->
  <details class="phf" data-passt-fold={place}>
    <KlappZeile>{TOOL_PLACES.has(place) ? t('Tools here · {n}', { n: items.length }) : t('Fits here · {n}', { n: items.length })}</KlappZeile>
    <nav class="ph" aria-labelledby={hid} data-passt-hier={place}>
      <h3 id={hid} class="vh">{label}</h3>
      <ul>
        {#each items as f (f.id)}
          <li><button type="button" class="chip" onclick={() => goFeature(f, {})} data-passt-item={f.id}>{t(f.title)}</button></li>
        {/each}
      </ul>
    </nav>
  </details>
{:else if items.length}
  <nav class="ph" aria-labelledby={hid} data-passt-hier={place}>
    <h3 id={hid}>{label}</h3>
    <ul>
      {#each items as f (f.id)}
        <li><button type="button" class="chip" onclick={() => goFeature(f, {})} data-passt-item={f.id}>{t(f.title)}</button></li>
      {/each}
    </ul>
  </nav>
{/if}

<style>
  .phf {
    margin: 12px 0 0;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: var(--paper);
  }
  /* the heading is for readers of the screen; the closed line above says it to the eye */
  .vh {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .phf > .ph {
    margin: 0;
    padding: 0 14px 12px;
  }
  .ph {
    margin: 12px 0 0;
  }
  h3 {
    margin: 0 0 6px;
    font: 600 var(--fs-small)/1.3 var(--font-body);
    color: var(--ink-2);
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .chip:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
</style>
