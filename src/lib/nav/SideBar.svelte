<script>
  /**
   * v0.76.0 «Fünf Orte» 1 (Noah 10.10.2026, O1.1a): on a computer the places live in a sidebar on the
   * left, each with its pages (nav.js PLACE_TABS).
   * v0.98.0 Design-Refresh R2 (G4/G5 A★, Noah 11.10 23:10): the sidebar is light: the logo with its
   * mark, «+ Neu», the search, the five places with plain icons (the chosen one on a soft row, its pages
   * under it with a line), and «Ich» as a card at the bottom.
   * «Ganze App neu denken» Schritt 10 (Noah 18.11.2026): seven places and «Ich»; Ausrüstung is the tab «Sets» of Material,
   * Quick Links stands under Heute, Inspiration is a tab of Touren (nav.js SIDE_PLACES, sidePlaceOf).
   */
  import { menuSide, shownTabs, tabOf, placeHref, sidePlaceOf, subOf, ONE_LEVEL, SIDE_RARE, openTrip } from '../nav.js';
  import { tourSide } from '../trip/tourside.svelte.js'; // «Tour in der Seitenleiste» (Noah «1-5a» 07.12.2026)
  import { tabHref } from '../tabs.js';
  import { STEP_BAR } from '../stepbar.js';
  import { anp, placeLabel, tabLabel } from '../anpassen.svelte.js'; // «Anpassen» 2a + 3a: your menu, tabs and names
  import { t, tn } from '../i18n.svelte.js';
  import LogoMark from '../logo/LogoMark.svelte'; // «Jahreszeit» (Idee 30)
  import Search from './Search.svelte';
  import MeButton from './MeButton.svelte';
  import PlaceIcon from './PlaceIcon.svelte';
  import FavSide from '../quick/FavSide.svelte'; // «Favoriten besser sichtbar» (Noah «1a» 13.12.2026)
  import { dots as dotsNow } from './punkte.svelte.js'; // «Ruhige Punkte an allen Orten» (Noah 23.11.2026 «4a»)
  import { Plus, ChevronDown, ChevronLeft } from '@lucide/svelte';
  import { countClick, readHint, writeHint, keysOf } from './keyhint.js'; // Einzelidee 31: one shortcut at a time

  let { place = null, hash = '#/', due = 0, inbox = 0, onnew, shownew = true } = $props();
  const sidePlaces = $derived((void anp.v, menuSide()));
  const dots = $derived(dotsNow());
  const dotOf = (key) => (key === 'week' ? dots.week : key === 'trips' ? dots.trips : null);
  const dotTip = (key, d) => (key === 'week' ? tn(d.n, 'Plan: {n} tick open today', 'Plan: {n} ticks open today') : tn(d.n, 'Tours: {n} tour to pack soon', 'Tours: {n} tours to pack soon'));
  // «Ganze App neu denken» Schritt 10: the row that is lit for the page (Ausrüstung → Material, Quick Links → Heute)
  const lit = $derived(sidePlaceOf(place));
  const QUICK_TAB = { key: 'quick', label: 'Quick Links|place', href: '#/quick' };
  // Einzelidee 31 «Tastenkürzel nach und nach»: after a few mouse clicks on the same place, its shortcut once
  let hint = $state(null); // { key, name }
  let moreOpen = $state({}); // «Mehr (n)» in the sidebar: which place shows its rare tabs
  // UI-Test T11 (G4-11): the list of places scrolls above «Ich». A soft edge says there is more, and the
  // place of the page scrolls into view, so «Material» is never hidden behind the open «Velos»
  let placesEl = $state(null);
  let more = $state({ up: false, down: false });
  // «Favoriten besser sichtbar» (Noah «1a» 13.12.2026): the favourites under the places take the room that is left. The room is measured against the NATURAL height
  // of the list of places (its <ul>): the box itself stretches to fill the bar, so its own scrollHeight never shows free room (the rows only went away and never came back,
  // Noah 18.12.2026 «favoriten menü spinnt»). The count is worked out in one step from the free room and the rows shown now, so it settles and never flickers.
  let favRows = $state(4);
  const FAV_MAX = 6;
  const btnRoom = (el) => {
    const b = el.parentElement?.querySelector('.moredn');
    return b ? b.offsetHeight + 6 : 0;
  };
  const edges = () => {
    const el = placesEl;
    if (!el) return;
    // «Show more places» takes room from the list itself: the list only counts as cut off when it would still be cut off WITHOUT the button
    // (else the button, once shown, keeps itself alive by the few pixels it takes: Noah 18.12.2026)
    more = { up: el.scrollTop > 2, down: el.scrollTop + el.clientHeight + btnRoom(el) < el.scrollHeight - 2 };
    settle();
  };
  // the count of favourites is measured once the bar stopped changing: a page change builds the tabs in steps, and every step would show another count.
  // It is measured again every 120 ms and applied when two measures in a row agree (at most 8 times).
  let settling = 0;
  $effect(() => () => clearTimeout(settling));
  const measure = () => {
    const el = placesEl;
    if (!el) return null;
    const list = el.firstElementChild;
    const natural = list ? list.offsetHeight : el.scrollHeight;
    const rows = el.parentElement?.querySelectorAll('[data-side-fav]') ?? [];
    const rowH = rows[0]?.offsetHeight || 32;
    // the button «Show more places» appears while the list overflows and takes room too: it goes when the list fits, so its room counts as free
    const free = el.clientHeight - natural + rows.length * rowH + btnRoom(el);
    return Math.max(0, Math.min(FAV_MAX, Math.floor((free - 2) / rowH)));
  };
  const settle = () => {
    clearTimeout(settling);
    let last = null;
    let n = 0;
    const step = () => {
      const target = measure();
      if (target === null) return;
      if (target === last || ++n >= 8) {
        if (target !== favRows) favRows = target;
        return;
      }
      last = target;
      settling = setTimeout(step, 120);
    };
    settling = setTimeout(step, 120);
  };
  $effect(() => {
    void place, hash;
    const el = placesEl;
    if (!el) return;
    queueMicrotask(() => {
      const cur = el.querySelector('.tabs [aria-current="page"], .tabs [aria-current="step"]') ?? el.querySelector('.pl.on');
      if (cur && typeof cur.scrollIntoView === 'function') cur.scrollIntoView({ block: 'nearest' });
      edges();
    });
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(edges) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  });
  function clicked(e, key, name) {
    if (!e.detail) return; // a keyboard «Enter» has detail 0: only mouse clicks count
    const r = countClick(readHint(), key);
    writeHint(r.state);
    if (r.hint) hint = { key: r.hint, name };
  }
  function noTips() {
    writeHint({ ...readHint(), off: true });
    hint = null;
  }
</script>

<aside class="side" aria-label={t('Places')}>
  <div class="in">
    <a class="logo" href="#/" aria-label={t('Pack Generator, start page')}><span class="mark" aria-hidden="true"><LogoMark /></span><span>Pack Generator</span></a>
    {#if shownew}
      <button type="button" class="newbtn" onclick={(e) => (clicked(e, 'new', t('New')), onnew?.(e))} aria-haspopup="dialog" aria-keyshortcuts="n">
        <Plus size={20} strokeWidth={2.5} aria-hidden="true" /><span>{t('New')}</span><kbd aria-hidden="true">N</kbd>
      </button>
    {/if}
    <div class="srow">
      <Search short />
    </div>
    <nav class="places" class:more-up={more.up} class:more-down={more.down} aria-label={t('Sections')} bind:this={placesEl} onscroll={edges}>
      <ul>
        {#each sidePlaces as p (p.key)}
          {@const on = lit === p.key}
          {@const d = dotOf(p.key)}
          <!-- Schritt 10 (Z1): Quick Links is no row of its own; under Heute it is one line, while you are on Heute or in Quick Links -->
          {@const tabs = p.key === 'today' ? (on ? [QUICK_TAB] : []) : (void anp.v, shownTabs(p.key, place === p.key ? hash : ''))}
          {@const tab = on ? (p.key === 'today' ? (place === 'quick' ? QUICK_TAB.key : null) : tabOf(p.key, hash)) : null}
          <li class="pl" class:on data-place={p.key}>
            <!-- the place of the page: «page» when none of its pages is lit (a trip), else «true» -->
            <a class="pa" href={(void anp.v, placeHref(p, lit, hash))} title={d ? dotTip(p.key, d) : undefined} onclick={(e) => p.letter && clicked(e, p.letter, placeLabel(p))} aria-current={on ? (tab && (tabs.length > 1 || p.key === 'today') ? 'true' : 'page') : undefined}>
              <span class="pi"><PlaceIcon place={p.key} size={20} /></span>
              <span class="pn">{placeLabel(p)}</span>
              {#if d}<span class="cnt due num" data-place-dot={p.key}><span class="sr">, {dotTip(p.key, d)}</span><span class="dotm" aria-hidden="true"></span></span>{/if}
            </a>
            {#if on && p.key === 'trips' && tourSide.id}
              <!-- «Tour in der Seitenleiste» (Noah «1-5a» 07.12.2026): inside a tour the sidebar shows «‹ Alle Touren», the tour and its steps, not the pages of Touren; the step you are on is aria-current="step" (a step, not the current place: nav.spec «Today opens the trip it shows» counts only places as «page») -->
              <ul class="tabs tourside" data-side-tour>
                <li><a class="back" href="#/trips" data-side-tour-back><ChevronLeft size={14} aria-hidden="true" />{t('All trips')}</a></li>
                <li><a class="cur tourname" href={tabHref('plan', { id: tourSide.id })} onclick={() => openTrip(tourSide.id)} aria-current="true" data-side-tour-name>{tourSide.title}</a>
                  <ul class="subs" data-side-steps>
                    {#each tourSide.steps as k (k)}
                      <li><a class="subnow" class:cur={tourSide.tab === k} href={tabHref(k, { id: tourSide.id })} onclick={() => openTrip(tourSide.id)} aria-current={tourSide.tab === k ? 'step' : undefined} data-side-step={k}>{t(STEP_BAR[k])}</a></li>
                    {/each}
                  </ul>
                </li>
              </ul>
            {:else if on && p.key !== 'today' && tabs.length > 1 && tabs.length}
              <!-- «Mehr (n)» (Noah «1-5a» 07.12.2026): the rare tabs of a place stand behind one row; the lit tab is never hidden -->
              {@const rare = SIDE_RARE[p.key] ?? []}
              {@const rareTabs = tabs.filter((x) => rare.includes(x.key))}
              {@const rareLit = !!tab && rare.includes(tab)}
              {@const open = !!moreOpen[p.key] || rareLit}
              {@const listed = rareTabs.length && !open ? tabs.filter((x) => !rare.includes(x.key)) : tabs}
              <ul class="tabs">
                {#each listed as x (x.key)}
                  <!-- «Navigation schlank» (Noah 24.11.2026 «was ja»): the page under the lit tab (a chip, e.g. «Mein Tag» under «Woche») is named in the sidebar too, so the row never says «Woche» while you are on «Mein Tag» -->
                  {@const sub = tab === x.key && x.subs?.length > 1 ? subOf(p.key, hash) : null}
                  {@const subName = sub && tabLabel(p.key, sub).trim() !== tabLabel(p.key, x).trim() ? tabLabel(p.key, sub) : ''}
                  <!-- «Eine Ebene» (Noah 06.12.2026): in Auswerten all pages of the lit tab stand nested here, the chips on top are gone on a computer -->
                  {@const nested = ONE_LEVEL.has(p.key) && tab === x.key && x.chips !== false && x.subs?.length > 1}
                  {#if nested}
                    <!-- the first page has the tab's own address: the tab row stands for it, so no second «Woche» under «Woche» (also since «Menü klarer»,
                         Noah «1-5a» 07.12.2026, named «Diese Woche» in the chip: the row says «Woche», the list under it holds the other pages) -->
                    {@const dupe = (s) => s.href === x.href}
                    {@const onFirst = !sub || dupe(sub)}
                    <li><a href={x.href} class:parent={!onFirst} class:cur={onFirst} aria-current={onFirst ? 'page' : 'true'} data-sub={x.subs.find(dupe)?.key}>{tabLabel(p.key, x)}</a>
                      <ul class="subs" data-side-subs={x.key}>
                        {#each x.subs.filter((s) => !dupe(s)) as s (s.key)}
                          <li><a class="subnow" class:cur={sub?.key === s.key} href={s.href} aria-current={sub?.key === s.key ? 'page' : undefined} data-side-sub data-sub={s.key}>{tabLabel(p.key, s)}</a></li>
                        {/each}
                      </ul>
                    </li>
                  {:else}
                  <li><a href={x.href} class:cur={tab === x.key && !subName} class:parent={!!subName} aria-current={tab === x.key ? (subName ? 'true' : 'page') : undefined}>{tabLabel(p.key, x)}</a>{#if subName}<a class="subnow cur" href={sub.href} aria-current="page" data-side-sub>{subName}</a>{/if}</li>
                  {/if}
                {/each}
                {#if rareTabs.length && !rareLit}
                  <li><button type="button" class="moretabs" aria-expanded={open} onclick={() => (moreOpen = { ...moreOpen, [p.key]: !open })} data-side-more>{open ? t('Fewer') : t('More ({n})', { n: rareTabs.length })}</button></li>
                {/if}
              </ul>
            {/if}
          </li>
        {/each}
      </ul>
    </nav>
    <!-- Durchklick 08.11.2026 (Fund 2): the soft edge alone was easy to miss; a visible «More places» says the list goes on.
         UI-Test Training 17.11.2026 (Fund 10): its own row under the list, so it no longer covers the last place on a laptop -->
    {#if more.down}
      <button type="button" class="moredn" onclick={() => placesEl?.scrollBy({ top: Math.max(120, placesEl.clientHeight * 0.7), behavior: 'smooth' })} data-menu-more>
        <ChevronDown size={16} aria-hidden="true" /><span>{t('Show more places')}</span>
      </button>
    {/if}
    <FavSide current={place === 'quick'} rows={favRows} />
    {#if hint}
      <div class="khint" role="status" data-key-hint={hint.key}>
        <p>{t('Faster with the keyboard:')} {#each keysOf(hint.key) as k, i (i)}{#if i}{' '}{t('then|keys')}{' '}{/if}<kbd>{k}</kbd>{/each} {t('opens {name}.', { name: hint.name })} {t('«?» shows all shortcuts.')}</p>
        <div class="kh-b">
          <button type="button" class="btn sm" onclick={() => (hint = null)}>{t('OK')}</button>
          <button type="button" class="btn sm btn-link" onclick={noTips}>{t('No more shortcut tips')}</button>
        </div>
      </div>
    {/if}
    <MeButton {inbox} current={place === 'me'} card />
  </div>
</aside>

<style>
  .side {
    border-right: 1px solid var(--line);
    background: var(--paper);
    color: var(--ink);
  }
  .in {
    position: sticky;
    top: 0;
    /* v0.101.0: above the tiles of the page, so the search results open over them */
    z-index: 6;
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    height: 100vh;
    padding: var(--sp-4) var(--sp-3) var(--sp-3);
    box-sizing: border-box;
  }
  .logo {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: var(--tap);
    padding: 0 6px;
    color: var(--ink);
    font: 600 var(--fs-body) / 1 var(--font-brand);
    text-decoration: none;
  }
  .mark {
    position: relative; /* the season drawing of «PG» (Idee 30) sits in its corner */
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 9px;
    background: var(--brand);
    color: var(--brand-ink);
    font: 700 var(--fs-small) / 1 var(--font-brand);
    letter-spacing: 0.02em;
  }
  .srow :global(.search) {
    width: 100%;
  }
  .srow :global(.search .field) {
    width: 100%;
  }
  .newbtn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--sp-2);
    width: 100%;
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 0;
    border-radius: 10px;
    background: var(--hi);
    color: var(--hi-ink);
    font: 600 var(--fs-body) var(--font-body);
    cursor: pointer;
  }
  .newbtn:hover {
    background: var(--hi-hover);
  }
  kbd {
    padding: 0 5px;
    border: 1px solid currentColor;
    border-radius: 4px;
    font: 500 var(--fs-tiny) / 1.4 var(--font-body);
    opacity: 0.7;
  }
  .khint {
    margin-top: auto;
    padding: 10px 12px;
    border: 1px solid var(--line-strong);
    border-radius: 12px;
    background: var(--accent-soft, var(--paper));
    font-size: var(--fs-small);
  }
  .khint p {
    margin: 0 0 6px;
  }
  .kh-b {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .places {
    flex: 1;
    min-height: 0;
    margin: var(--sp-1) calc(-1 * var(--sp-3)) 0;
    padding: 0 var(--sp-3);
    overflow-y: auto;
  }
  /* a soft edge where the list goes on */
  .places.more-down {
    mask-image: linear-gradient(to bottom, var(--ink) calc(100% - 28px), transparent);
  }
  .places.more-up {
    mask-image: linear-gradient(to top, var(--ink) calc(100% - 28px), transparent);
  }
  .places.more-up.more-down {
    mask-image: linear-gradient(to bottom, transparent, var(--ink) 28px, var(--ink) calc(100% - 28px), transparent);
  }
  .moredn {
    flex: none;
    display: flex;
    align-items: center;
    gap: 4px;
    margin: -4px auto 0;
    padding: 4px 12px 4px 8px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink-2);
    font: 600 var(--fs-small, 13px) var(--font-body);
    cursor: pointer;
  }
  .moredn:hover {
    background: var(--paper-2);
    color: var(--ink);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .pl {
    margin-bottom: 2px;
  }
  .pa {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border-radius: 10px;
    color: var(--ink-2);
    font: 500 var(--fs-body) var(--font-body);
    text-decoration: none;
  }
  .pa:hover {
    background: var(--paper-2);
    color: var(--ink);
  }
  .pi {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
  }
  .pn {
    flex: 1;
  }
  .on > .pa {
    background: var(--paper-2);
    color: var(--ink);
    font-weight: 600;
  }
  .cnt {
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    border-radius: 10px;
    background: var(--hi-soft);
    color: var(--ink);
    font: 600 var(--fs-tiny) / 1.67 var(--font-body);
    text-align: center;
  }
  /* «Ruhige Punkte» (Noah 23.11.2026 «4a»): Touren gets a small dot instead of a number */
  .cnt .dotm {
    display: inline-block;
    width: 8px;
    height: 8px;
    margin: 6px 3px;
    vertical-align: top;
    border-radius: 50%;
    background: var(--hi);
  }
  .tabs {
    margin: 2px 0 6px 44px;
    border-left: 1px solid var(--line);
  }
  .tabs a {
    display: flex;
    align-items: center;
    min-height: 36px;
    padding: 0 var(--sp-3);
    color: var(--ink-3);
    font: 400 var(--fs-small) var(--font-body);
    text-decoration: none;
  }
  .tabs a:hover {
    color: var(--ink);
  }
  .tabs .moretabs {
    display: flex;
    align-items: center;
    width: 100%;
    min-height: 36px;
    padding: 0 var(--sp-3);
    border: 0;
    background: none;
    color: var(--hi, var(--ink-2));
    font: 500 var(--fs-small) var(--font-body);
    text-align: left;
    cursor: pointer;
  }
  .tabs .moretabs:hover {
    color: var(--ink);
  }
  .tabs a.parent {
    min-height: 32px;
    color: var(--ink-2);
  }
  .tabs a.subnow {
    padding-left: var(--sp-5, 20px);
    min-height: 32px;
    overflow-wrap: break-word;
  }
  .tabs .subs {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tabs a.back {
    gap: 2px;
    margin-left: -6px;
    color: var(--ink-2);
  }
  .tabs a.tourname {
    overflow-wrap: break-word;
  }
  .tabs a.cur {
    margin-left: -1px;
    box-shadow: inset 2px 0 0 var(--ink);
    color: var(--ink);
    font-weight: 600;
  }
</style>
