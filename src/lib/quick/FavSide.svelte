<script>
  /**
   * «Favoriten» in the sidebar (Noah «1a» 13.12.2026, `docs/decisions/favoriten-sichtbar.md`): on a computer the favourites you open most are always one click away,
   * under the places, on every page. The heading leads to the page «Favoriten» with all of them. Same record and same ranking as the page (sicht.js `topPins`).
   * The sidebar says how many rows fit (`rows`): the places above keep their room, the favourites take what is left.
   */
  import { Star } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { readQuick } from './store.js';
  import { USAGE_KEYS, cleanUsage } from './usage.js';
  import { deviceKind, pinLabel } from './quicklinks.js';
  import { topPins, shownNames } from './sicht.js';
  import { pinPlace } from './place.js';
  import { openPin } from './open.js';
  import { localDay } from '../localday.js';
  import { t } from '../i18n.svelte.js';

  let { current = false, rows = 6 } = $props();

  const USED = USAGE_KEYS[deviceKind()];
  let s = $state({ groups: [], pins: [] });
  let u = $state(cleanUsage(null));
  $effect(() => {
    const sub = liveQuery(async () => [await readQuick(), (await db.settings.get(USED))?.value]).subscribe({
      next: ([mine, used]) => {
        s = mine;
        u = cleanUsage(used);
      },
      error: () => {},
    });
    return () => sub.unsubscribe();
  });
  const top = $derived(topPins(s, u, localDay()).top.slice(0, rows));
  // «Favoriten aufräumen» (Noah 29.12.2026, F3): two favourites with the same name stand apart by a short word («Training · List»)
  const names = $derived(shownNames(s.pins, (p) => pinLabel(p, t), (p) => pinPlace(p, t), t));
</script>

{#if s.pins.length}
  <section class="fs" aria-labelledby="side-favs-h" data-side-favs>
    <a id="side-favs-h" class="fs-h" href="#/quick" aria-current={current ? 'page' : undefined}><Star size={14} fill="currentColor" aria-hidden="true" />{t('Favourites|quick')} <span class="num">{s.pins.length}</span></a>
    <ul>
      {#each top as { pin } (pin.id)}
        <li><button type="button" class="fs-a" onclick={() => openPin(pin)} data-side-fav={pin.feature || pin.href}>{names.get(pin.id) ?? pinLabel(pin, t)}</button></li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .fs {
    flex: none;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
    padding-top: var(--sp-2);
    border-top: 1px solid var(--line);
  }
  .fs-h {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap-m);
    padding: 0 6px;
    color: var(--ink);
    font: 600 var(--fs-small) var(--font-body);
    text-decoration: none;
  }
  .fs-h[aria-current='page'] {
    color: var(--hi);
  }
  .fs-h span {
    color: var(--ink-3);
    font-weight: 500;
  }
  .fs ul {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .fs-a {
    display: block;
    width: 100%;
    min-height: 30px;
    padding: 4px 6px 4px 26px;
    border: 0;
    border-radius: 8px;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    line-height: 1.25;
    text-align: left;
    cursor: pointer;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .fs-a:hover {
    background: var(--paper-2);
    color: var(--ink);
  }
</style>
