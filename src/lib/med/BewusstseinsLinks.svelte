<script>
  /**
   * «BewusstseinsSchule» links (Noah 21.12.2026): a calm list of the areas of robinkaiser.eu that open in a new tab. Nothing is loaded from
   * the site. One quiet «Hide» switches every place off (with Undo); `restore` shows the way back (More › Links on the meditation page).
   * Rules and the list: src/lib/bewusstseinsschule.js.
   */
  import { liveQuery } from 'dexie';
  import { ExternalLink, Flower2 } from '@lucide/svelte';
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import { t } from '../i18n.svelte.js';
  import Section from '../ui/Section.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { BS_KEY, BS_NAME, BS_HOME, areasOf, bsOffOf } from '../bewusstseinsschule.js';

  // section: a title; the list then stands in its own section with a card (Hören › Exercises), and nothing is drawn when it is hidden
  // row: one single row to the start page of the school (the meditation page); otherwise the list of the areas in `ids`
  let { ids = [], restore = false, note = true, row = false, section = '' } = $props();

  const q = liveQuery(() => db.settings.bulkGet([BS_KEY]));
  const loaded = $derived(Array.isArray($q));
  const off = $derived(bsOffOf($q?.[0]?.value));
  const rows = $derived(areasOf(ids));

  async function hide() {
    await putSetting(db, BS_KEY, { off: true });
    offerDone(t('«{name}» hidden. You can show it again under Meditation › More › Links.', { name: BS_NAME }), () => putSetting(db, BS_KEY, null));
  }
  const show = () => putSetting(db, BS_KEY, null);
</script>

{#snippet list()}
  <div class="bs" data-bs-links>
    <ul class="lst">
      {#each rows as r (r.id)}
        <li>
          <a class="la" href={r.url} target="_blank" rel="noopener noreferrer" data-bs={r.id}>
            <span class="ri" aria-hidden="true"><Flower2 size={20} /></span>
            <span class="rt"><b>{r.name}</b><small>{t(r.note)}</small></span>
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        </li>
      {/each}
    </ul>
    {#if note}
      <p class="quiet">
        {t('From the {name} of Robin Kaiser. It opens robinkaiser.eu in a new tab; the app loads nothing from it. Every video there has an audio version that goes on with a locked screen.', { name: BS_NAME })}
        <button type="button" class="lk" onclick={hide} data-bs-hide>{t('Hide')}</button>
      </p>
    {/if}
  </div>
{/snippet}

{#if row && loaded && !off}
  <a class="surf one" href={BS_HOME} target="_blank" rel="noopener noreferrer" data-bs-row>
    <span class="ri" aria-hidden="true"><Flower2 size={20} /></span>
    <span class="rt"><b>{BS_NAME}</b><small>{t('Guided meditations and talks by Robin Kaiser')}</small></span>
    <ExternalLink size={16} aria-hidden="true" />
  </a>
{:else if row}
  <!-- off or still loading: nothing on the meditation page -->
{:else if loaded && !off}
  {#if section}
    <Section title={section}><div class="card cardin" data-bs-section>{@render list()}</div></Section>
  {:else}
    {@render list()}
  {/if}
{:else if loaded && restore}
  <button type="button" class="lk" onclick={show} data-bs-show>{t('Show the {name} again', { name: BS_NAME })}</button>
{/if}

<style>
  .bs {
    display: grid;
    gap: 8px;
  }
  .cardin {
    padding: 4px var(--sp-3) var(--sp-3);
  }
  .one {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: var(--row-m);
    padding: 10px 18px;
    color: var(--ink);
    text-decoration: none;
  }
  .lst {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .lst li {
    border-top: 1px solid var(--line);
  }
  .lst li:first-child {
    border-top: 0;
  }
  .la {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    min-height: var(--row-m);
    color: var(--ink);
    text-decoration: none;
  }
  .ri {
    flex: none;
    display: grid;
    place-items: center;
    color: var(--accent);
  }
  .rt {
    flex: 1;
    min-width: 0;
    line-height: 1.3;
  }
  .rt b {
    display: block;
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .rt small {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .quiet {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .lk {
    position: relative;
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .lk::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    width: 100%;
    height: var(--tap);
    transform: translateY(-50%);
  }
</style>
