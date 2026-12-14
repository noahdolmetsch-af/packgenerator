<script>
  /**
   * v0.94.0 «Kachel-Wand» (mockups A, B, Noah 1a 2a): the tiles of Today on a grid, 8 columns on a
   * computer and 4 on a phone; a tile takes 1 (small), 2 (wide), a large block or a whole row.
   * The last field is always «+» (Add a tile).
   *
   * A long press on a tile opens the window «Arrange Today» (onedit(id); with `menu` a right click does too, and Heute with its own order answers with the short menu of the part, heute/TeilMenu.svelte; the old customise mode with its handles and sizes is gone, Noah 14.12.2026 «1-5a»).
   *
   * tiles: [{ id, size }]; body: snippet (tile) → the tile's content; onedit(); onadd.
   * A tile may hold another one (Im Flow + Balance, 0.155.0): its inner `data-tile` is the one a long press picks.
   *
   * «Heute ruhiger» (Noah 26.10.2026 «1a 2a 3a 4a 5a», mockup H3): the tiles stand in areas with a
   * heading (sections.js; sections = false: without headings), every small tile in one calm list «Schnell öffnen»,
   * and a card is only as tall as its content (no tile stretched by its neighbour any more).
   * «Neuer Schwung» Aufklappen (Noah 26.10.2026 «2a», 27.10.2026: alle Bereiche starten offen, gemerkt): on a phone
   * a tap on an area's heading folds it to one line with its tiles' names; the device remembers which areas are
   * folded (localStorage, homeFold.js). A computer always shows every area open.
   */
  import { ChevronDown, Plus } from '@lucide/svelte';
  import { TILE } from './tiles.js';
  import { sectionsOf, fillers, NONE } from './sections.js';
  import { runsOf } from './quick.js';
  import { t } from '../i18n.svelte.js';
  import { phone } from '../media.svelte.js';
  import { readFolded, writeFolded, toggleFold, readMoreOpen, writeMoreOpen } from './homeFold.js';

  // `noAdd` and `run` (Noah 14.12.2026 «1-5a», own order of Heute): Teile.svelte draws one wall for every run of tiles between two blocks; only the list «Heute anpassen» adds tiles
  // there (no «Add a tile» line under each run), and a card that would leave the rest of its row empty stretches to the end of it, as inside an area
  let { tiles = [], body, sections = true, areas = null, onedit, onadd, noAdd = false, run = false, menu = false } = $props();

  // Aufklappen: the areas folded on this phone (all open at the start)
  /** The areas under «More» (Heute aufräumen, 23.11.2026): closed until the person opens them; the device remembers it. */
  const MORE = ['body', 'away', 'quick', 'discover'];
  let moreOpen = $state(readMoreOpen());
  const toggleMore = () => {
    moreOpen = !moreOpen;
    writeMoreOpen(moreOpen);
  };
  let folded = $state(readFolded());
  const fold = (key) => {
    folded = toggleFold(folded, key);
    writeFolded(folded);
  };
  const isFolded = (key) => phone.matches && folded.includes(key);

  const name = (id) => t(TILE[id]?.label ?? id);
  const shown = $derived(tiles);
  // «Neuer Schwung» Teil 2: the tiles appear in the order they stand on the page (in areas: area by area)
  const seen = $derived(sections ? sectionsOf(shown, areas).flatMap((g) => g.tiles) : shown);

  /* a long press on a tile opens edit mode; the tap that follows is swallowed.
     v0.127.0 «Tages-Check» 2 (mockup T3 «Eine Kachel lange drücken, um ihre Grösse zu ändern»): after
     500 ms, with a finger, a pen or the mouse, and the tile pressed shows its sizes at once. Moving
     more than 10 px (scrolling) or letting go earlier is an ordinary tap. */
  let holdTimer = null;
  let hold = null;
  let swallow = 0;
  function holdDown(e, id) {
    if (e.button) return;
    hold = { x: e.clientX, y: e.clientY };
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      hold = null;
      swallow = Date.now();
      try {
        navigator.vibrate?.(12);
      } catch {
        /* no vibration */
      }
      onedit?.(id);
    }, 500);
  }
  function holdMove(e) {
    if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 10) (clearTimeout(holdTimer), (hold = null));
  }
  const holdStop = () => (clearTimeout(holdTimer), (hold = null));
  function holdClick(e) {
    if (Date.now() - swallow < 900) {
      e.preventDefault();
      e.stopPropagation();
    }
  }
  $effect(() => () => clearTimeout(holdTimer));
</script>

{#snippet tileEl(x, cls = '', fill = undefined, i = 0, fill4 = undefined)}
  <div class="ti {x.size} {cls}" style:--fill={fill} style:--fill4={fill4} style:--i={i} data-tile={x.id} data-size={x.size} role="listitem" onpointerdowncapture={(e) => holdDown(e, x.id)} oncontextmenu={menu ? (e) => (e.preventDefault(), onedit?.(x.id)) : undefined} onpointermovecapture={holdMove} onpointerupcapture={holdStop} onpointercancelcapture={holdStop} onclickcapture={holdClick}>
    <!-- «Heute lädt nicht» (19.10.2026): an error in one tile stays in that tile; the rest of Heute works -->
    <div class="body"><svelte:boundary onerror={(e) => console.error(`Tile ${x.id}:`, e)}>{@render body(x)}{#snippet failed(_, reset)}<p class="tile-err" data-tile-error={x.id}>{t('This tile could not load.')} <button type="button" class="link" onclick={reset}>{t('Try again')}</button></p>{/snippet}</svelte:boundary></div>
  </div>
{/snippet}
{#snippet quickS(list, head = true)}
  <!-- «Heute ruhiger» 1a: every small tile in one calm list; a long press on a row customises it, as on a tile -->
  <div class="ti long quick" style:--i={seen.indexOf(list[0])} data-quick role="listitem">
    <div class="qcard">
      {#if head && !sections}<h2 class="qh">{t('Open quickly')}</h2>{/if}
      <div class="qgrid" role="list" aria-label={t('Open quickly')}>
        {#each list as x (x.id)}{@render tileEl(x, 'qi')}{/each}
      </div>
    </div>
  </div>
{/snippet}

{#snippet areaS(g)}
  {@const title = g.own ?? t(g.name)}
  <div class="ti long sech" class:folded={isFolded(g.key)} data-home-sec={g.key} role="listitem">
    {#if phone.matches}
      <h2><button type="button" class="sec-t" aria-expanded={!isFolded(g.key)} onclick={() => fold(g.key)} data-sec-toggle={g.key}><span>{title}</span><ChevronDown class="sec-chev" size={20} aria-hidden="true" /></button></h2>
    {:else}<h2>{title}</h2>{/if}
    {#if isFolded(g.key)}<p class="sec-sum" data-sec-sum>{g.tiles.map((x) => name(x.id)).join(' · ')}</p>{:else if g.sub && !g.own}<p>{t(g.sub)}</p>{/if}
  </div>
  {#if isFolded(g.key)}{:else if g.tiles.every((x) => x.size === 's')}{@render quickS(g.tiles)}
  {:else if g.key === 'discover' && !g.tiles.some((x) => x.size === 's')}
    <!-- 4a: «Neu», «Schon probiert?» and the tip side by side -->
    <div class="ti long disc" role="listitem"><div class="dgrid" role="list">{#each g.tiles as x (x.id)}{@render tileEl(x, 'di', undefined, seen.indexOf(x))}{/each}</div></div>
  {:else}
    <!-- a hidden «Open quickly» sends its small tiles elsewhere: they stay one calm list at the end of that area -->
    {@const big = g.tiles.filter((x) => x.size !== 's')}{@const small = g.tiles.filter((x) => x.size === 's')}{@const fill = fillers(big)}{@const fill4 = fillers(big, 4)}
    {#each big as x (x.id)}{@render tileEl(x, `${fill.has(x.id) ? 'fill' : ''} ${fill4.has(x.id) ? 'fill4' : ''}`, fill.get(x.id), seen.indexOf(x), fill4.get(x.id))}{/each}
    {#if small.length}{@render quickS(small)}{/if}
  {/if}
{/snippet}

  <div class="wall" class:secs={sections} class:run role="list" aria-label={t('Your start page')}>
    {#if sections}
      {@const secs = sectionsOf(shown, areas)}
      {#each secs.filter((g) => !MORE.includes(g.key) && g.key !== NONE) as g (g.key)}{@render areaS(g)}{/each}
      {#if secs.some((g) => MORE.includes(g.key))}
        <!-- Heute aufräumen (23.11.2026, Noah «ja»): what is not for right now stands under one closed line «More» (body values, on the road, quick links, discover) -->
        {@const rest = secs.filter((g) => MORE.includes(g.key))}
        <div class="ti long sech" class:folded={!moreOpen} data-home-more role="listitem">
          <h2><button type="button" class="sec-t" aria-expanded={moreOpen} onclick={toggleMore} data-more-toggle><span>{t('More|home')}</span><ChevronDown class="sec-chev" size={20} aria-hidden="true" /></button></h2>
          {#if !moreOpen}<p class="sec-sum" data-more-sum>{rest.map((g) => g.own ?? t(g.name)).join(' · ')}</p>{/if}
        </div>
        {#if moreOpen}{#each rest as g (g.key)}{@render areaS(g)}{/each}{/if}
      {/if}
      {#each secs.filter((g) => g.key === NONE) as g (g.key)}{@render areaS(g)}{/each}
    {:else}
      {#each runsOf(shown) as r, i (r.key === 'quick' ? 'quick' : `${i}`)}
        {#if r.key === 'quick'}{@render quickS(r.tiles)}{:else}{@const f8 = run ? fillers(r.tiles) : new Map()}{@const f4 = run ? fillers(r.tiles, 4) : new Map()}{#each r.tiles as x (x.id)}{@render tileEl(x, `${f8.has(x.id) ? 'fill' : ''} ${f4.has(x.id) ? 'fill4' : ''}`, f8.get(x.id), seen.indexOf(x), f4.get(x.id))}{/each}{/if}
      {/each}
    {/if}
    {#if sections && phone.matches && folded.length}
      <!-- Noah 27.10.2026 «ja»: one tap opens every folded area again -->
      <div class="ti long unfold" role="listitem"><button type="button" class="unfold-b" onclick={() => ((folded = []), writeFolded(folded))} data-unfold-all><ChevronDown size={20} aria-hidden="true" />{t('Open all areas')}</button></div>
    {/if}
    {#if !noAdd}
      <div class="ti long plusw quiet" role="listitem">
        <button type="button" class="plus" onclick={onadd} aria-haspopup="dialog"><Plus size={20} aria-hidden="true" /><span>{t('Add a tile')}</span></button>
      </div>
    {/if}
  </div>

<style>
  .tile-err {
    margin: 0;
    padding: var(--sp-3);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .wall {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: minmax(84px, auto);
    grid-auto-flow: row dense;
    gap: 8px;
  }
  /* a very narrow phone (320 px): 3 columns, so a word like «Kleiderschrank» fits on a small tile */
  @media (max-width: 359px) {
    .wall {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (min-width: 720px) {
    .wall {
      grid-template-columns: repeat(8, minmax(0, 1fr));
      grid-auto-rows: minmax(104px, auto);
      gap: 12px;
    }
  }
  .ti {
    position: relative;
    min-width: 0;
    grid-column: span 1;
  }
  .ti.w {
    grid-column: span 2;
  }
  .ti.l,
  .ti.long {
    grid-column: 1 / -1;
  }
  @media (min-width: 720px) {
    .ti.l {
      grid-column: span 4;
    }
  }
  /* «Heute ruhiger» H1: a card as tall as its content; before, a small tile beside a long card grew to its height */
  .wall {
    align-items: start;
    grid-auto-rows: auto;
  }
  .wall .body > :global(*) {
    height: auto;
  }
  /* 3a: inside an area the cards keep their order (no filling up from the next area); a card that would leave its
     row half empty stretches to the end of it (span set per card: «auto / -1» would put it in the last column only) */
  .wall.secs,
  .wall.run {
    grid-auto-flow: row;
  }
  @media (min-width: 720px) {
    .wall.secs > .ti.fill,
    .wall.run > .ti.fill {
      grid-column: span var(--fill, 1);
    }
  }
  /* the same on the phone (4 columns): a half-width card alone in its row stretches to the row's end */
  @media (max-width: 719.98px) {
    .wall.secs > .ti.fill4,
    .wall.run > .ti.fill4 {
      grid-column: span var(--fill4, 1);
    }
  }
  /* 3a: the heading of an area */
  .sech {
    margin: 20px 2px 0;
  }
  .sech:first-child {
    margin-top: 4px;
  }
  .sech h2 {
    margin: 0;
    font: 600 var(--fs-card) / 1.25 var(--font-body);
    color: var(--ink);
  }
  .sech p {
    margin: 2px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  /* Aufklappen (phone): the heading is the button; folded, one quiet line with the tiles' names */
  .sec-t {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    min-height: var(--tap);
    margin: -6px 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .sec-t :global(.sec-chev) {
    flex: none;
    color: var(--ink-3);
    transition: rotate 200ms ease-out;
  }
  .sech.folded .sec-t :global(.sec-chev) {
    rotate: -90deg;
  }
  .unfold-b {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 4px;
    border: 0;
    background: none;
    color: var(--accent);
    font: 500 var(--fs-small) var(--font-body);
    text-decoration: underline;
    cursor: pointer;
  }
  .sec-sum {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  @media (prefers-reduced-motion: reduce) {
    .sec-t :global(.sec-chev) {
      transition: none;
    }
  }
  /* 1a: the small tiles as one calm list, two columns on a phone, four on a computer */
  .qcard {
    padding: 8px 14px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .qh {
    margin: 6px 2px 4px;
    font: 600 var(--fs-body) / 1.25 var(--font-body);
    color: var(--ink);
  }
  .qgrid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 12px;
  }
  @media (min-width: 720px) {
    .qgrid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0 20px;
    }
  }
  .qi {
    position: relative;
    min-width: 0;
  }
  .qi :global(.st) {
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    min-height: var(--tap-m);
    height: auto;
    padding: 4px 2px;
    border: 0;
    border-radius: 10px;
    background: none;
    box-shadow: none;
    font-size: var(--fs-small);
  }
  .qi :global(.st:hover) {
    background: var(--paper-2);
    transform: none;
  }
  .qi :global(.st .ic) {
    flex: none;
  }
  .qi :global(.st .lb) {
    display: -webkit-box;
    flex: 1;
    min-width: 0;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    line-height: 1.2;
    text-align: left;
    font-weight: 600;
  }
  .qi :global(.st .lb > span) {
    display: inline;
  }
  .qi :global(.st .su),
  .qi :global(.st .op) {
    display: none;
  }
  .qi :global(.st .bd),
  .qi :global(.st .nw) {
    position: static;
    flex: none;
  }
  /* 4a: «Neu», «Schon probiert?» and the tip side by side, as tall as the tallest */
  .dgrid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }
  @media (min-width: 720px) {
    .dgrid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }
  }
  .di {
    min-width: 0;
  }
  .dgrid > .ti,
  .qgrid > .ti {
    grid-column: auto;
  }
  .wall .dgrid .di .body > :global(*) {
    height: 100%;
  }
  /* «Add a tile» outside edit mode: one quiet line at the end, no big dashed square */
  .plusw.quiet .plus {
    flex-direction: row;
    min-height: var(--tap);
    height: auto;
    border: 0;
    color: var(--ink-2);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .body {
    height: 100%;
    min-width: 0;
  }
  /* the content of a large tile fills it (cards keep their own frame) */
  .body > :global(*) {
    height: 100%;
    box-sizing: border-box;
  }
  .body > :global(* + *) {
    height: auto;
  }
  .plus {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    width: 100%;
    height: 100%;
    min-height: 84px;
    padding: 6px;
    border: 2px dashed var(--line-strong);
    border-radius: 14px;
    background: transparent;
    color: var(--ink-2);
    font: 600 var(--fs-small)/1.2 var(--font-body);
    text-align: center;
    cursor: pointer;
  }
  .plus:hover {
    color: var(--ink);
    border-color: var(--ink-3);
  }
</style>
