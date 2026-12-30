<script>
  /**
   * «Favoriten» in the top bar of a phone (Noah «1a» 13.12.2026, `docs/decisions/favoriten-sichtbar.md`): a star next to the search opens a sheet with the six favourites you
   * open most (sicht.js `topPins`) and «All n ›» to the page. The record is read when the sheet opens, not at the start of the app. On a computer the sidebar (FavSide) does this.
   */
  import { Star, X } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import PlaceIcon from '../nav/PlaceIcon.svelte';
  import { backClose } from '../ui/backclose.js';
  import { db } from '../db.js';
  import { readQuick } from './store.js';
  import { USAGE_KEYS, cleanUsage } from './usage.js';
  import { deviceKind, pinLabel } from './quicklinks.js';
  import { topPins, areaOf, shownNames } from './sicht.js';
  import { pinPlace } from './place.js';
  import { openPin } from './open.js';
  import { localDay } from '../localday.js';
  import { t } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  /** here: the page «Favoriten» itself is open (Noah «alle Befunde lösen» 29.12.2026, F7): the star shows «you are here» and a tap brings you to the top, it does not open the same six again */
  let { here = false } = $props();
  const USED = USAGE_KEYS[deviceKind()];
  let open = $state(false);
  let dialog = $state();
  let s = $state({ groups: [], pins: [] });
  let u = $state(cleanUsage(null));
  const top = $derived(topPins(s, u, localDay()));
  const names = $derived(shownNames(s.pins, (p) => pinLabel(p, t), (p) => pinPlace(p, t), t));

  $effect(() => {
    if (!open) return;
    const sub = liveQuery(async () => [await readQuick(), (await db.settings.get(USED))?.value]).subscribe({
      next: ([mine, used]) => {
        s = mine;
        u = cleanUsage(used);
      },
      error: () => {},
    });
    return () => sub.unsubscribe();
  });
  $effect(() => {
    if (open && dialog && !dialog.open) dialog.showModal();
  });
  function pick(p) {
    dialog.close();
    openPin(p);
  }
</script>

{#if here}
  <button type="button" class="fvb here" aria-label={t('Favourites|quick')} aria-current="page" onclick={() => window.scrollTo({ top: 0 })} data-fav-open data-fav-here><Star size={24} fill="currentColor" aria-hidden="true" /></button>
{:else}
  <button type="button" class="fvb" aria-label={t('Favourites|quick')} aria-haspopup="dialog" onclick={() => (open = true)} data-fav-open><Star size={24} aria-hidden="true" /></button>
{/if}

{#if open}
  <dialog class="sheet vdlg from-below fav-sheet" bind:this={dialog} use:backClose onclose={() => (open = false)} aria-labelledby="fav-sheet-h" data-fav-sheet>
    <div class="vd-head">
      <div class="vd-t">
        <h2 id="fav-sheet-h">{t('Favourites|quick')}</h2>
        <p class="vd-sub">{top.byUse ? t('The ones you open most.') : t('The ones you pinned last.')}</p>
      </div>
      <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>
    {#if top.top.length}
      <ul class="fv-list">
        {#each top.top as { pin } (pin.id)}
          <li>
            <button type="button" class="fv-row" onclick={() => pick(pin)} data-fav-sheet-row={pin.feature || pin.href}>
              <span class="fv-ic" aria-hidden="true"><PlaceIcon place={areaOf(pin).icon} size={20} /></span>
              <span class="fv-m"><b>{names.get(pin.id) ?? pinLabel(pin, t)}</b><small>{pin.note || pinPlace(pin, t)}</small></span>
            </button>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="fv-empty">{t('No favourites yet. A tap on the star of a page puts it here.')}</p>
    {/if}
    <div class="vd-foot">
      <a class="btn hi" href="#/quick" onclick={() => dialog.close()} data-fav-all-link>{t('All favourites')}{s.pins.length ? ` (${s.pins.length})` : ''} ›</a>
    </div>
  </dialog>
{/if}

<style>
  .fvb {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--ink);
    cursor: pointer;
  }
  .fvb.here {
    color: var(--hi);
  }
  /* a very narrow phone (330 px) has no room for a sixth round button in the top bar: Favoriten stays in the menu there */
  @media (max-width: 349px) {
    .fvb {
      display: none;
    }
  }
  /* the same when the app is bigger («Grösse», zoom 130 %): the top bar is narrow, the screen is not (tests/e2e/live.spec.js, zoom 130 %) */
  @container (max-width: 330px) {
    .fvb {
      display: none;
    }
  }
  .fv-list {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .fv-row {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    width: 100%;
    min-height: var(--row-m);
    padding: 6px 0;
    border: 0;
    border-bottom: 1px solid var(--line);
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .fv-ic {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .fv-m {
    display: grid;
    min-width: 0;
  }
  .fv-m small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fv-empty {
    color: var(--ink-2);
  }
</style>
