<script>
  /**
   * «Oft gebraucht» (Noah «2a» 13.12.2026, `docs/decisions/favoriten-sichtbar.md`): the six favourites you open most, as tiles above the whole list.
   * What this device counted ranks them (sicht.js `topPins`); with too little counted the heading says «Lately pinned» and the list order is the order.
   * A tile is icon, name and one quiet line (your note, a live line like «In 5 days · 12 of 20 packed», else the area). The list below keeps every favourite.
   */
  import PlaceIcon from '../nav/PlaceIcon.svelte';
  import { areaOf } from './sicht.js';
  import { liveLine } from './favlive.js';
  import { pinLabel } from './quicklinks.js';
  import { t, num } from '../i18n.svelte.js';

  let { top = [], byUse = false, live = null, go, nameOf = (p) => pinLabel(p, t) } = $props();
</script>

{#if top.length}
  <section class="ft" aria-labelledby="ft-h" data-fav-top={byUse ? 'use' : 'new'}>
    <h2 id="ft-h">{byUse ? t('Often used|fav') : t('Lately pinned')}</h2>
    <ul class="ft-row">
      {#each top as { pin } (pin.id)}
        {@const a = areaOf(pin)}
        <li>
          <button type="button" class="ft-tile" onclick={() => go(pin)} data-fav-tile={pin.feature || pin.href}>
            <span class="ft-ic" aria-hidden="true"><PlaceIcon place={a.icon} size={20} /></span>
            <b>{nameOf(pin)}</b>
            <small>{pin.note || liveLine(pin, live, t, num) || t(a.label)}</small>
          </button>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .ft {
    display: grid;
    gap: var(--sp-2);
    min-width: 0;
  }
  .ft h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .ft-row {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(170px, 100%), 1fr));
    gap: var(--sp-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* «Handy-Dichte» (Noah «1-5a» 06.12.2026): on a phone the tiles stand in ONE row that scrolls sideways, not in rows of half-empty space */
  @media (max-width: 700px) {
    .ft-row {
      display: flex;
      overflow-x: auto;
      scroll-snap-type: x proximity;
      scrollbar-width: none;
      margin-inline: calc(-1 * var(--sp-1));
      padding-inline: var(--sp-1);
    }
    .ft-row::-webkit-scrollbar {
      display: none;
    }
    .ft-row li {
      flex: 0 0 156px;
      scroll-snap-align: start;
    }
  }
  .ft-row li {
    display: grid;
  }
  .ft-tile {
    display: grid;
    align-content: start;
    gap: 4px;
    width: 100%;
    min-height: var(--row-m);
    padding: var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--r-card, 14px);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .ft-tile:hover {
    border-color: var(--line-strong);
  }
  .ft-ic {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    margin-bottom: 2px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .ft-tile b {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
    overflow-wrap: break-word;
  }
  .ft-tile small {
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
</style>
