<script>
  /**
   * v0.78.0 «Fünf Orte» 2 (Noah 10.10.2026, O2.1a–O2.6a): the pages of a place as tabs on top (at
   * most four; tabs whose function is missing stay hidden). On a phone a swipe sideways on the page
   * opens the next or the previous tab; the line under the tab shows where you are (v0.86.0 «Meditation einfach», Noah
   * «1-5 a»: no more «wischen für den nächsten Tab» hint; the swipe itself stays).
   * The tab opened last is remembered per place (nav.js keepTab / placeHref). An old address that
   * leads here (#/care, #/review …) says so once, in a small note you can close.
   */
  import { PLACES, ALL_PLACES, tabOf, tabStep, shownTabs, phoneTabs, setTabOrder, groupTabs, ONE_LEVEL } from '../nav.js';
  import { isRootPage } from './wege.js';
  import { pfadZeigt } from './verbindung.svelte.js';
  import { anp, placeLabel, tabLabel } from '../anpassen.svelte.js'; // «Anpassen» 2a + 3a: hidden tabs and own names
  import { t } from '../i18n.svelte.js';
  import { phone, wide } from '../media.svelte.js';
  import { X, LayoutGrid, ArrowUpDown, Calendar, Clock, NotebookPen, BookOpen, Inbox, Mail, Compass, ShoppingBasket, Sun, Lightbulb, Link2, Map as MapIcon, Copy, History, Star, Mountain, Wrench, Backpack, Shirt, Boxes, ShoppingCart, Package, Hand, Bike, Store, Ruler, Layers, Flower2, Dumbbell, Route, Target, Trophy, Sparkles, ChartLine, Smile, Heart, Scale, Circle } from '@lucide/svelte';
  import { tabInfo } from './tabinfo.js';
  import InfoDot from './InfoDot.svelte';
  import { ops } from '../bedienung.svelte.js';
  import { infoOfTab } from './spotinfo.js';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import SortGrip from '../ui/SortGrip.svelte';
  import SortArrows from '../ui/SortArrows.svelte';
  import { sortable } from '../ui/sortable.js';
  import { backClose } from '../ui/backclose.js';

  let { place, hash = '#/', moved = null, onclosemoved } = $props();

  let order = $state(0); // counts the changes of the order, so the tabs redraw
  const tabs = $derived((void anp.v, void order, shownTabs(place, hash)));
  const cur = $derived(tabOf(place, hash));
  // Impeccable 20.10.2026 P1 (Noah «alles umsetzen», 1a 2a): on a computer the pages of a place stand only in the
  // sidebar on the left (SideBar.svelte), no second row of tabs on top. On a phone at most four tabs show; the rest
  // and your own order are in «Mehr».
  const split = $derived((void order, void anp.v, phoneTabs(place, hash)));
  const all = $derived((void order, tabs));
  const sections = $derived(groupTabs(place, all) ?? [{ label: '', items: all }]);
  let moreDlg = $state();
  // «Alles finden 2» (Noah 22.10.2026 «1a»): «Mehr» is «Alle n» now: every page of the place as a tile with an
  // icon and one sentence. Sorting is one tap further, behind «Reihenfolge ändern».
  let sorting = $state(false);
  function openMore() {
    sorting = false;
    moreDlg?.showModal();
  }
  const ICON = { calendar: Calendar, clock: Clock, note: NotebookPen, book: BookOpen, inbox: Inbox, mail: Mail, compass: Compass, basket: ShoppingBasket, sun: Sun, lightbulb: Lightbulb, link: Link2, map: MapIcon, copy: Copy, history: History, star: Star, mountain: Mountain, wrench: Wrench, backpack: Backpack, shirt: Shirt, blocks: Boxes, cart: ShoppingCart, box: Package, hand: Hand, bike: Bike, shop: Store, ruler: Ruler, layers: Layers, flower: Flower2, dumbbell: Dumbbell, route: Route, target: Target, trophy: Trophy, sparkles: Sparkles, chart: ChartLine, smile: Smile, heart: Heart, scale: Scale };
  // new proposal «Eingang mit Zahl»: Planen's «Alle n» shows how many notes wait in the Inbox while it is not a tab in view
  const inboxQ = liveQuery(() => db.notes.where('status').equals('open').count());
  const waiting = $derived(place === 'week' ? ($inboxQ ?? 0) : 0);
  // «Ganze App neu denken» Schritt 11: a tab that holds several pages (Planen: Woche, Notizen, Alltag) shows them as chips under the tabs
  const subs = $derived((void order, tabs.find((x) => x.key === cur)?.subs ?? []));
  let subsEl = $state();
  const curSub = $derived(subs.find((x) => x.match(hash || '#/'))?.key ?? null);
  // a page with its own row of parts (Analyse) shows no second row of sister pages above it
  const solo = $derived(!!subs.find((x) => x.key === curSub)?.solo?.(hash || '#/'));
  // «Menü klarer machen» (Noah «1a 2a 3a 4a» 07.12.2026, Punkt 3): a page below a chip has the path line («Woche › Alltag › Freie Zeit › Abend»); the row of chips then drops, one row says where you are, not two
  const below = $derived(!isRootPage(hash || '#/') && pfadZeigt.hash === (hash || '#/'));
  // Impeccable «Ganze App» Paket 1 (Noah 24.11.2026 «1-5a»): on a phone the chips stand in one row you can swipe; the chosen chip is always in view.
  $effect(() => {
    void curSub;
    void subs;
    const box = subsEl;
    if (!box) return;
    const on = box.querySelector('a[aria-current="page"]');
    if (!on || box.scrollWidth <= box.clientWidth + 1) return;
    // only as far as the chosen chip needs to stand fully in view, with a little air at the edge
    const b = box.getBoundingClientRect();
    const r = on.getBoundingClientRect();
    const air = 24;
    if (r.left - air < b.left) box.scrollLeft += r.left - air - b.left;
    else if (r.right + air > b.right) box.scrollLeft += r.right + air - b.right;
  });
  function move(from, to) {
    if (to < 0 || to >= all.length || from === to) return;
    const keys = all.map((x) => x.key);
    const [k] = keys.splice(from, 1);
    keys.splice(to, 0, k);
    setTabOrder(place, keys);
    order++;
  }
  function resetOrder() {
    setTabOrder(place, null);
    order++;
  }
  const placeObj = $derived(ALL_PLACES.find((p) => p.key === place)); // ALL_PLACES: Auswerten and Ausrüstung have no slot of their own but a name
  const placeName = $derived(placeObj ? placeLabel(placeObj) : '');
  const curTab = $derived(tabs.find((x) => x.key === cur));
  const curName = $derived(curTab ? tabLabel(place, curTab) : '');
  // «Navigation schlank» (Noah 24.11.2026 «was ja»): the «i» of the tab stands at the end of the chips, not on a row of its own (PathLine.svelte)
  const tabHelp = $derived(ops.path ? infoOfTab(place, cur) : null);

  /** Bikes: the chosen bike stays chosen in the other tab (#/bikes?tab=care&bike=<id>). */
  function hrefOf(x, h = hash) {
    if (place !== 'bikes' || !x.href.startsWith('#/bikes')) return x.href; // only the pages of Velos know a chosen bike
    const bike = new URLSearchParams(h.split('?')[1] ?? '').get('bike');
    return bike ? `${x.href}${x.href.includes('?') ? '&' : '?'}bike=${encodeURIComponent(bike)}` : x.href;
  }

  // On a computer the pages have widths of their own (880 px, 1040 px …): the tabs line up with the page below.
  let wrap = $state();
  let fit = $state('');
  $effect(() => {
    void hash;
    if (!wrap || !wide.matches) {
      fit = '';
      return;
    }
    const measure = () => {
      const pg = wrap?.nextElementSibling;
      const box = wrap?.parentElement;
      if (!pg || !box) return;
      const a = pg.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(box).paddingLeft) || 0;
      fit = a.width > 0 ? `margin-left:${Math.max(0, a.left - b.left - pad)}px;max-width:${a.width}px` : '';
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap.parentElement);
    const mo = new MutationObserver(measure);
    mo.observe(wrap.parentElement, { childList: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  });

  /** A swipe started on something that scrolls sideways itself (a strip, a table) or on a field is not a tab swipe. */
  function ownSwipe(el) {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      if (n.matches?.('input, textarea, select, [contenteditable="true"], dialog, .noswipe')) return true;
      const ox = getComputedStyle(n).overflowX;
      if ((ox === 'auto' || ox === 'scroll') && n.scrollWidth > n.clientWidth + 1) return true;
    }
    return false;
  }

  $effect(() => {
    if (!phone.matches || tabs.length < 2 || !cur) return;
    const main = document.querySelector('main');
    if (!main) return;
    let start = null;
    const down = (e) => {
      const p = e.touches?.[0];
      start = p && e.touches.length === 1 && !ownSwipe(e.target) ? { x: p.clientX, y: p.clientY, at: Date.now() } : null;
    };
    const up = (e) => {
      const p = e.changedTouches?.[0];
      if (!start || !p) return;
      const dx = p.clientX - start.x;
      const dy = p.clientY - start.y;
      const quick = Date.now() - start.at < 800;
      start = null;
      if (!quick || Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy)) return;
      const next = tabStep(place, location.hash, dx < 0 ? 1 : -1);
      if (!next) return;
      location.hash = hrefOf(next, location.hash);
    };
    main.addEventListener('touchstart', down, { passive: true });
    main.addEventListener('touchend', up, { passive: true });
    return () => {
      main.removeEventListener('touchstart', down);
      main.removeEventListener('touchend', up);
    };
  });
</script>

<div class="ptwrap" bind:this={wrap} style={fit}>
{#if tabs.length > 1 && cur && !wide.matches}
  <nav class="ptabs noswipe" class:many={split.shown.length > 3} class:five={split.shown.length > 4} aria-label={t('Pages of {place}', { place: placeName })}>
    {#each split.shown as x (x.key)}
      <a href={hrefOf(x)} aria-current={cur === x.key ? 'page' : undefined}>{tabLabel(place, x)}</a>
    {/each}
    {#if split.more.length}
      <button type="button" class="pmore" aria-haspopup="dialog" onclick={openMore} aria-label={waiting ? t('All {n} pages, Inbox: {k} to sort', { n: all.length, k: waiting }) : t('All {n} pages', { n: all.length })}><LayoutGrid size={16} aria-hidden="true" />{t('All {n}|tabs', { n: all.length })}{#if waiting}<span class="pdot num" aria-hidden="true">{waiting}</span>{/if}</button>
    {/if}
  </nav>
  {#if split.more.length}
    <dialog class="sheet from-below ptsheet" bind:this={moreDlg} use:backClose aria-labelledby="pt-h">
      <div class="pt-head">
        <h2 id="pt-h">{sorting ? t('Order of the pages in {place}', { place: placeName }) : t('All pages in {place}', { place: placeName })}</h2>
        <button type="button" class="pt-x" aria-label={t('Close')} onclick={() => moreDlg.close()}><X size={20} aria-hidden="true" /></button>
      </div>
      {#if !sorting}
        {#each sections as sec (sec.label)}
        {#if sec.label}<h3 class="pt-group" data-pt-group>{t(sec.label)}</h3>{/if}
        <ul class="pt-grid" data-all-pages={place}>
          {#each sec.items as x (x.key)}
            {@const info = tabInfo(place, x.key)}
            {@const Icon = ICON[info?.[0]] ?? Circle}
            <li>
              <a href={hrefOf(x)} aria-current={cur === x.key ? 'page' : undefined} aria-label={tabLabel(place, x)} aria-describedby={info ? `pt-s-${place}-${x.key}` : undefined} onclick={() => moreDlg.close()} data-page-tile={x.key}>
                <span class="pt-ic"><Icon size={20} aria-hidden="true" /></span>
                <b>{tabLabel(place, x)}{#if x.key === 'inbox' && waiting}<span class="pdot num" aria-hidden="true">{waiting}</span>{/if}</b>
                {#if info}<small id={`pt-s-${place}-${x.key}`}>{t(info[1])}</small>{/if}
              </a>
            </li>
          {/each}
        </ul>
        {/each}
        <p class="pt-foot"><button type="button" class="btn-link btn" onclick={() => (sorting = true)} data-sort-pages><ArrowUpDown size={16} aria-hidden="true" />{t('Change the order')}</button></p>
      {:else}
        <p class="pt-hint">{t('Drag the pages you use often to the top. The first four stand as tabs.')}</p>
        <ul class="pt-list" use:sortable={{ onmove: (from, to) => move(from, to) }}>
          {#each all as x, i (x.key)}
            <li data-sort-id={x.key} class:shown={split.shown.includes(x)}>
              <SortGrip name={tabLabel(place, x)} onstep={(dir) => move(i, i + dir)} />
              <span class="pt-name">{tabLabel(place, x)}</span>
              {#if i < 4}<span class="pt-tab">{t('tab|nav')}</span>{/if}
              <SortArrows name={tabLabel(place, x)} {i} n={all.length} onstep={(dir) => move(i, i + dir)} />
            </li>
          {/each}
        </ul>
        <p class="pt-foot"><button type="button" class="btn-link btn" onclick={resetOrder}>{t('Back to the app\'s order')}</button> <button type="button" class="btn sm" onclick={() => (sorting = false)}>{t('Done|tabs')}</button></p>
      {/if}
    </dialog>
  {/if}
{/if}
<!-- v0.137.0 (Durchklick DK6): no note about an old address; the old address still leads here -->
{#if subs.length > 1 && curTab?.chips !== false && !solo && !below && !(wide.matches && ONE_LEVEL.has(place))}
  <nav class="psubs noswipe" bind:this={subsEl} aria-label={t('Pages of {place}', { place: curName })} data-subtabs={cur}>
    {#each subs as x (x.key)}
      <a href={hrefOf(x)} aria-current={curSub === x.key ? 'page' : undefined} data-sub={x.key}>{tabLabel(place, x)}{#if x.key === 'inbox' && waiting}<span class="pdot num" aria-label={t('{n} to sort', { n: waiting })}>{waiting}</span>{/if}</a>
    {/each}
    {#if tabHelp}<span class="psi"><InfoDot info={tabHelp} id={`tab.${place}`} /></span>{/if}
  </nav>
{/if}
</div>

<style>
  .ptabs {
    display: flex;
    gap: var(--sp-1);
    margin: 0 0 var(--sp-2);
    border-bottom: 1px solid var(--line);
    overflow-x: auto;
    scrollbar-width: none;
  }
  .ptabs a {
    display: inline-flex;
    align-items: center;
    flex: 0 0 auto;
    min-height: var(--tap);
    min-width: 44px; /* Paket T: Aktiv has six tabs; a short label («Ziele») stays a full tap target */
    padding: 0 var(--sp-3);
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    color: var(--ink-2);
    font: 500 var(--fs-body) / 1.2 var(--font-body);
    text-decoration: none;
    white-space: nowrap;
  }
  .psi {
    margin-left: auto;
    align-self: center;
  }
  /* Schritt 11: the pages of a tab as small chips under the tabs */
  .psubs {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin: var(--sp-2) 0 var(--sp-3);
  }
  .psubs a {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-1);
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: 999px;
    color: var(--ink-2);
    font: 500 var(--fs-body) / 1.2 var(--font-body);
    text-decoration: none;
  }
  .psubs a:visited {
    color: var(--ink-2);
  }
  /* «gewählt ist gefüllt» (Noah 23.11.2026 «2a», docs/decisions/umschalter-gewaehlt-gefuellt.md): the chosen page is filled in the place's colour */
  .psubs a[aria-current='page'] {
    border-color: var(--pc);
    background: var(--pc);
    color: var(--pc-ink);
    font-weight: 700;
  }
  .psubs a[aria-current='page']:visited {
    color: var(--pc-ink);
  }
  .psubs a[aria-current='page'] .pdot {
    background: var(--pc-ink);
    color: var(--pc);
  }
  @media (max-width: 719px) {
    /* one row, swipe sideways; the soft edges show that it goes on (Noah 24.11.2026 «1-5a», Rahmen-Chips) */
    .psubs {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
      margin: var(--sp-2) calc(-1 * var(--gut)) var(--sp-3);
      padding: 0 var(--gut);
      scroll-padding: 0 var(--gut);
      -webkit-mask-image: linear-gradient(to right, transparent 0, var(--ink) var(--gut), var(--ink) calc(100% - 28px), transparent 100%);
      mask-image: linear-gradient(to right, transparent 0, var(--ink) var(--gut), var(--ink) calc(100% - 28px), transparent 100%);
    }
    .psubs::-webkit-scrollbar {
      display: none;
    }
    /* «Fahrten» (Noah «3» 12.12.2026): the pages of this tab all start with a path line whose tap area already leaves air, so the title stays within 200 px of the top (Kopf-Wächter) */
    .psubs[data-subtabs='lookback'] {
      margin-bottom: 0;
    }
    .psubs a {
      flex: 0 0 auto;
      white-space: nowrap;
    }
  }
  .ptabs a:visited {
    color: var(--ink-2);
  }
  .ptabs a[aria-current='page'] {
    border-bottom-color: var(--pc);
    color: var(--ink);
    font-weight: 700;
  }
  @media (max-width: 719px) {
    .ptabs {
      margin: calc(-1 * var(--gut)) calc(-1 * var(--gut)) 0;
      padding: 0 var(--sp-2);
      background: var(--paper);
    }
    .ptabs a {
      flex: 1 0 auto;
      justify-content: center;
      padding: 0 var(--sp-2);
    }
  }
  /* UC3 (14.10.2026): Velos has five tabs; on a phone they get the smaller label size so all five stay in view */
  @media (max-width: 719px) {
    .ptabs.many {
      gap: 0;
    }
    .ptabs.many a {
      padding: 0 var(--sp-1);
      font-size: var(--fs-label);
    }
  }
  /* Auswerten (Schritt 12, Noah 21.11.2026 «alle fünf sichtbar»): five tabs side by side, the longest label «Eigenes Diagramm» still fits at 390 px */
  @media (max-width: 719px) {
    .ptabs.five a {
      font-size: var(--fs-tiny);
    }
  }
  /* 320 px: four tabs («Overview · Care · Workshop · Measures») still fit side by side */
  @media (max-width: 380px) {
    .ptabs {
      gap: 0;
      padding: 0 var(--sp-1);
    }
    .ptabs a {
      padding: 0 var(--sp-1);
      font-size: var(--fs-label);
    }
    .ptabs.many a {
      padding: 0 var(--sp-1);
      font-size: var(--fs-tiny);
    }
  }
  .pmore {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex: 0 0 auto;
    min-height: var(--tap);
    min-width: 44px;
    margin-bottom: -1px;
    padding: 0 var(--sp-2);
    border: 0;
    border-bottom: 2px solid transparent;
    background: none;
    color: var(--ink-2);
    font: 500 var(--fs-body) / 1.2 var(--font-body);
    white-space: nowrap;
    cursor: pointer;
  }
  .ptabs.many .pmore {
    font-size: var(--fs-label);
    padding: 0 var(--sp-1);
  }
  .ptsheet {
    width: min(520px, calc(100vw - 24px));
  }
  .pt-group {
    margin: 14px 0 4px;
    font-size: var(--fs-label);
    color: var(--ink-3);
  }
  .pt-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--sp-2);
    margin: var(--sp-3) 0 0;
    padding: 0;
    list-style: none;
  }
  .pt-grid a {
    display: grid;
    gap: 4px;
    align-content: start;
    height: 100%;
    min-height: 96px;
    padding: 12px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
    color: var(--ink);
    text-decoration: none;
  }
  .pt-grid a[aria-current='page'] {
    border-color: var(--pc);
    box-shadow: inset 0 0 0 1px var(--pc);
  }
  .pt-grid b {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: var(--fs-body);
  }
  .pt-grid small {
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.35;
  }
  .pt-ic {
    color: var(--pc-ink, var(--ink-2));
  }
  .pdot {
    display: inline-grid;
    place-items: center;
    min-width: 18px;
    height: 18px;
    margin-left: 4px;
    padding: 0 5px;
    border-radius: 9px;
    background: var(--hi);
    color: var(--hi-ink);
    font-size: var(--fs-tiny);
    font-weight: 700;
  }
  .pt-name {
    flex: 1;
    min-height: var(--tap);
    display: flex;
    align-items: center;
    font-weight: 600;
  }
  .pt-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--sp-3);
  }
  .pt-head h2 {
    margin: 0;
    font-size: var(--fs-section); font-weight: 700;
  }
  .pt-x {
    flex: none;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -6px -6px 0 0;
    border: 0;
    border-radius: 10px;
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .pt-hint {
    margin: var(--sp-1) 0 var(--sp-3);
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .pt-list {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .pt-list li {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--tap-m);
    padding: 0 var(--sp-2);
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
  }
  .pt-tab {
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  .pt-foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
    margin: var(--sp-3) 0 0;
  }
  .pt-foot .btn-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
</style>
