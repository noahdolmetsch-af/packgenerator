<script>
  /**
   * Material einfacher (Noah «1-5a» 20.12.2026, Schritt 3 = V4): the end of Material is one line «More on Gear» with chips
   * instead of five blocks: «Tools here» (box labels, bar code, packing list by photo), the page tiles (Templates, Pack …),
   * «Work on gear» when shoes or cleats wait (the list itself is in Bikes › Workshop) and «All functions». A chip opens its
   * part right under the line; nothing is gone, only folded into the line.
   * view: the view of Material (the page tiles and «All here» are not on the wishlist); mode: weighing or checking.
   */
  import { liveQuery } from 'dexie';
  import { ChevronDown, ChevronUp } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import PasstHier from '../ui/PasstHier.svelte';
  import PageTiles from '../sk/PageTiles.svelte';
  import AllHere from '../ui/AllHere.svelte';
  import { setCardOpen } from '../ui/CardFold.svelte';
  import { CARDS_KEY, openMapOf, cardFolded } from '../ui/kartenzeile.js';
  import { ALL_HERE, allHereKey, arrange } from '../alleshier.js';
  import { passtHier } from '../passthier.js';
  import { NOT_KEY, notForMeOf } from '../ruhig/weniger.js';
  import { isGearWork } from '../care/gearwork.js';
  import { isPrep } from '../care.js';

  let { view = 'all', mode = '', tools: withTools = true } = $props();

  let tools = $state(false);
  const workQ = liveQuery(() => db.maintenance.toArray());
  const work = $derived(($workQ ?? []).filter((x) => !isPrep(x) && isGearWork(x) && (x.status === 'open' || x.status === 'needed')).length);
  const notQ = liveQuery(async () => notForMeOf((await db.settings.get(NOT_KEY))?.value));
  const toolN = $derived(withTools && $notQ ? passtHier('materialtools', $notQ).length + passtHier('material', $notQ).length : 0); // «Menü-Lücken» (Noah «3a» 01.01.2027): the place «material» (list of values, gear import, power budget) opens in the same fold
  // «All here» opens like its card line did (kept per card id); in the tests every card starts open
  const cardsQ = liveQuery(async () => openMapOf((await db.settings.get(CARDS_KEY))?.value));
  const ahOpen = $derived($cardsQ ? !cardFolded($cardsQ, 'ah:gear', !globalThis.__pgCardsOpen) : false);
  const ahQ = liveQuery(() => db.settings.get(allHereKey('gear')));
  const ahN = $derived(arrange('gear', $ahQ?.value ?? null).shown.length);
  const withAll = $derived(!mode && view !== 'wish' && !!ALL_HERE.gear);
</script>

<nav class="mm" aria-label={t('Ways on from Gear')} data-gear-more>
  <span class="mm-h">{t('More on Gear')}</span>
  {#if toolN}
    <button type="button" class="mm-c" aria-expanded={tools} aria-controls="mm-tools" onclick={() => (tools = !tools)} data-gear-more-tools>{t('Tools|more')}{#if tools}<ChevronUp size={16} aria-hidden="true" />{:else}<ChevronDown size={16} aria-hidden="true" />{/if}</button>
  {/if}
  {#if view !== 'wish'}<PageTiles page="gear" line />{/if}
  {#if work && !mode && view === 'all'}
    <a class="mm-c" href="#/bikes?tab=shop" data-gear-work-link>{t('Work on gear')} <span class="num">{work}</span></a>
  {/if}
  {#if withAll && $cardsQ && !ahOpen}
    <!-- the same card id as the old line «All functions of Material», so a tap opens the same card -->
    <button type="button" class="mm-c" onclick={() => setCardOpen('ah:gear', true)} data-card-line="ah:gear">{t('All functions')} <span class="num">{ahN}</span><span class="sr">{t('Open the card')}</span></button>
  {/if}
</nav>
{#if tools && toolN}<div id="mm-tools" class="mm-part"><PasstHier place="materialtools" /><PasstHier place="material" /></div>{/if}
{#if withAll && ahOpen}<div class="mm-part"><AllHere area="gear" /></div>{/if}

<style>
  .mm {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin: var(--sp-6, 24px) 0 0;
    padding: 10px 12px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
  }
  .mm-h {
    margin-right: 4px;
    font-weight: 600;
    font-size: var(--fs-small);
    color: var(--ink);
  }
  .mm-c {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) / 1.25 var(--font-body);
    text-decoration: none;
    cursor: pointer;
  }
  .mm-c:hover {
    background: var(--paper-2);
  }
  .mm-c .num {
    color: var(--ink-3);
  }
  .mm-part :global(.ph),
  .mm-part :global(.allhere) {
    margin-top: 12px;
  }
</style>
