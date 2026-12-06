<script>
  /**
   * v0.101.0 Design-Refresh P2 (H1): the head of a tile card: the icon in a grey square, the name, a
   * number or word at the right and the «neu» sign for the new tiles. id: the heading's id.
   */
  import { t } from '../i18n.svelte.js';
  import InfoDot from '../nav/InfoDot.svelte';
  import { INFO } from '../nav/spotinfo.js';

  // info: a key of spotinfo.js (tile.week …): the small «i» with «Where does this come from?» («Pfad auf jeder Seite» 2)
  let { icon: Icon, title, id, side = '', isnew = false, info = '' } = $props();
</script>

<div class="th">
  <span class="ico" aria-hidden="true"><Icon size={16} /></span>
  <h2 {id}>{title}</h2>
  {#if side}<span class="sd num">{side}</span>{/if}
  {#if isnew}<span class="nw">{t('new|tile')}</span>{/if}
  {#if info && INFO[info]}<InfoDot info={INFO[info]} id={info} />{/if}
</div>

<style>
  /* a narrow tile on a phone: the name moves under the icon or the «neu» sign under the name, a word
     is never broken in the middle */
  .th {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    min-width: 0;
  }
  .ico {
    display: grid;
    flex: none;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: var(--paper-2);
    color: var(--ink-2);
  }
  h2 {
    flex: 1 1 0;
    min-width: min-content;
    margin: 0;
    font: 600 var(--fs-card)/1.3 var(--font-body);
    overflow-wrap: break-word;
  }
  /* 320 px (Noah «1-5a» 05.12.2026, impeccable Heute, Frage 5a): a one-column tile is 88 px wide; «Meilenstein» (101 px at card size) pushed the page 8 px wider.
     The title is a little smaller there; the word still stands whole. */
  @media (max-width: 340px) {
    h2 {
      font-size: var(--fs-small);
    }
  }
  .sd {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .nw {
    padding: 0 8px;
    border-radius: 10px;
    background: var(--hi-soft);
    color: var(--badge-ink);
    font: 600 var(--fs-tiny)/1.6 var(--font-body);
  }
</style>
