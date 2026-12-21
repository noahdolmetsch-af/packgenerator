<script>
  /**
   * «BewusstseinsSchule» links (Noah 21.12.2026): a calm list of the areas of robinkaiser.eu that open in a new tab. Nothing is loaded from
   * the site. One quiet «Hide» switches every place off (with Undo); `restore` shows the way back (More › Links on the meditation page).
   * Rules and the list: src/lib/bewusstseinsschule.js.
   */
  import { liveQuery } from 'dexie';
  import { ExternalLink, Flower2, Play } from '@lucide/svelte';
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import { t } from '../i18n.svelte.js';
  import Section from '../ui/Section.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { beginMed } from '../flow/hobby/medstart.js';
  import { GUIDED_ART } from '../medplaylist.js';
  import { BS_KEY, BS_NAME, areasOf, bsOffOf } from '../bewusstseinsschule.js';

  // section: a title; the list then stands in its own section with a card (Hören › Exercises), and nothing is drawn when it is hidden
  // card: the card under the playlist on the meditation page (Noah 21.12.2026 «b»)
  let { ids = [], restore = false, note = true, card = false, section = '', timer = null } = $props();

  const q = liveQuery(() => db.settings.bulkGet([BS_KEY]));
  const loaded = $derived(Array.isArray($q));
  const off = $derived(bsOffOf($q?.[0]?.value));
  const rows = $derived(areasOf(ids));

  async function hide() {
    await putSetting(db, BS_KEY, { off: true });
    offerDone(t('«{name}» hidden. You can show it again under Meditation › More › Links.', { name: BS_NAME }), () => putSetting(db, BS_KEY, null));
  }
  /** «Start with timer» (Noah 21.12.2026 «b»): the timer runs along as a guided session, the school opens in a new tab (the click opens it, so no blocker stops it). */
  function startWith() {
    if (!timer || !rows[0]) return;
    window.open(rows[0].url, '_blank', 'noopener,noreferrer');
    beginMed(timer.actId, timer.data, { minutes: timer.minutes, bowl: { mode: 'none' }, sound: 'bell', endSound: 'bell', art: GUIDED_ART, name: BS_NAME });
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
        {t('From the {name} of Robin Kaiser. Opens robinkaiser.eu in a new tab; the app loads nothing from it. Every video there has an audio version for a locked screen.', { name: BS_NAME })}
        <button type="button" class="lk" onclick={hide} data-bs-hide>{t('Hide')}</button>
      </p>
    {/if}
  </div>
{/snippet}

{#if loaded && !off}
  {#if card}
    <section class="surf pad" aria-labelledby="m-bs" data-bs-card>
      <h2 id="m-bs" class="h2">{BS_NAME}</h2>
      {@render list()}
      {#if timer}
        <button type="button" class="btn hi go" onclick={startWith} data-bs-start><Play size={20} aria-hidden="true" />{t('Start with timer · {n} min', { n: timer.minutes })}</button>
        <p class="quiet">{t('Counts as a guided meditation; the end bell sounds when the app is open.')}</p>
      {/if}
    </section>
  {:else if section}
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
  .pad {
    padding: 16px 18px;
    min-width: 0;
  }
  .go {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    min-height: var(--tap-m);
    margin-top: 10px;
  }
  .h2 {
    margin: 0 0 6px;
    font: 700 var(--fs-sub)/1.2 var(--font-brand);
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
