<script>
  /**
   * «Favoriten» (Noah 27.11.2026 «1-5a»): the pin is a star now («Quick Links» step 2, Noah 28.10.2026 «1a 2a»): the small star at the top right of every card,
   * table and tab that is a function of the catalogue. A tap pins it as the first of the favourites (the one list of the phone and the
   * computer, Noah «1a» 06.12.2026), a second tap unpins it; both with Undo. The first note says what the pin does.
   *
   * The pins sit in their own layer above the page, so no page needs its own code: the functions whose home
   * is this page (heimat.js) are found by their title, as tests/e2e/heimat.spec.js does. A pin only sits
   * where it covers nothing to tap (else at the end of the title, else none). Switched off in Quick Links.
   * Step 3 (Noah «18a»): the pin at the page title keeps the view, the page with its filter as it is now.
   */
  import { Star } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { FEATURE } from '../features.js';
  import { deviceKind, isPinned, addPin, isViewPinned, addView, removeView } from './quicklinks.js';
  import { readQuick, saveQuick, shareQuick } from './store.js';
  import { MARK_KEYS, placePin, titleRowPin, rowPin } from './pinmarks.js';
  import { findCards } from './findcard.js';
  import { USAGE_KEYS, cleanUsage, recordVisit, usePin, pinsAt } from './usage.js';
  import { localDay } from '../localday.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { t } from '../i18n.svelte.js';

  let { hash = '' } = $props();

  const USED = USAGE_KEYS[deviceKind()];
  let s = $state(null);
  let on = $state(false);
  let hintSeen = $state(true);
  let found = []; // { id, card, title }: the cards found on the page (plain, not shown)
  let marks = $state([]); // { id, x, y }: the pins in sight
  let layer = $state(null);

  $effect(() => {
    shareQuick(); // once: the lists of the phone and the computer of earlier versions become the one list
    const sub = liveQuery(async () => [await readQuick(), ...(await db.settings.bulkGet([MARK_KEYS.on, MARK_KEYS.hint]))]).subscribe({
      next: ([mine, onRec, hint]) => {
        s = mine;
        on = onRec?.value !== false;
        hintSeen = !!hint?.value;
      },
      error: () => {},
    });
    return () => sub.unsubscribe();
  });

  const TAP = 'button, a, input, select, textarea, summary, label, [role=button], [role=tab], [role=switch], [tabindex]:not([tabindex="-1"])'; // a title that only takes the focus by script (tabindex -1) is nothing to tap

  // step 4 (Noah «6a», «20»): this device remembers the pages it opened and when a pin's page was open
  let counted = null;
  let pending = null;
  async function count(h, title) {
    if (counted === h || !title) return;
    counted = h;
    try {
      const day = localDay();
      const rec = await db.settings.get(USED);
      let u = recordVisit(cleanUsage(rec?.value), h, title, day);
      for (const id of s ? pinsAt(s, h) : []) u = usePin(u, id, day);
      await db.settings.put({ key: USED, value: u });
    } catch {
      /* counting is a help, never in the way */
    }
  }

  /** Look for the cards of this page's functions and its title (after the page changed). */
  function find() {
    const main = document.querySelector('main');
    const h1 = main?.querySelector('h1');
    // the title counts once it stands still (a page that loads later first shows the old one)
    const title = h1?.innerText.trim() ?? '';
    if (title && counted !== hash) {
      if (pending?.hash === hash && pending.title === title) count(hash, title);
      else (pending = { hash, title }), setTimeout(refind, 900);
    }
    // Heute holds the favourites itself (the tile on top): no star on its cards, so none flashes up while it draws (Noah 27.11.2026 «1-5a»)
    if (!main || /^#\/quick(\/|\?|$)/.test(hash) || !hash.replace(/^#\/?/, '')) return (found = []);
    found = findCards(hash, null, { forPin: true }); // not on a bare link or button: it is a chip, no card (Noah 27.11.2026)
    // Test «App aus einem Guss» F11: a function whose card is the page itself (its title is the page title, or its card holds it) is starred at the title, like a view
    let headTaken = false; // one star at the page title: the first function that is the page itself
    for (const f of found) if (h1 && !headTaken && (f.title === h1 || f.card === h1 || f.card.contains(h1))) (f.head = h1), (headTaken = true);
    // Impeccable Packen (Noah 02.01.2027 «alles a»): a page with a star of its own in the head (FavStar) gets no second star from a function that only is the page
    // («Vorlesen» on the day of packing: two stars side by side on a phone, one of them «Vorlesen als Favorit merken»)
    if (h1 && main.querySelector('[data-fav-star]')) found = found.filter((f) => !f.head);
    // the page itself, with its filter (not on Today, which is always one tap away)
    // a page with a star of its own in the head (the packing page, a tour: FavStar.svelte) gets no second one at the title
    if (h1 && hash.replace(/^#\/?/, '') && !main.querySelector('[data-fav-star]') && !found.some((f) => f.head || f.title === h1 || f.card === h1)) found.push({ id: `view:${hash}`, view: hash, viewTitle: h1.innerText.trim(), card: h1, title: h1 });
  }

  /** Does any text of this element (its own text nodes, not its children's) lie under a box in the viewport? */
  function textUnder(el, x0, y0, x1, y1) {
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.nodeValue.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const q of range.getClientRects()) {
        if (q.width > 1 && Math.min(q.right, x1) - Math.max(q.left, x0) > 2 && Math.min(q.bottom, y1) - Math.max(q.top, y0) > 2) return true;
      }
    }
    return false;
  }

  /**
   * Is a box (page coordinates) free of things to tap, of text and of bars on top? (UX test 08.11.2026,
   * finding D1: a pin lay on the last crumb of the breadcrumb and on «+ Setup photo».) The box is 44 px, the
   * dot in its middle 30 px: first five points of the box (the bars and windows on top, things to tap), then
   * a grid over the dot, where neither a thing to tap nor a letter may lie.
   */
  function free(b) {
    return boxFree(b) && dotFree(b);
  }

  /** The five points of the 44 px box: no bar or window on top, nothing to tap. */
  function boxFree(b) {
    const view = (px, py) => [px - scrollX, py - scrollY];
    for (const [px, py] of [
      [b.x + b.w / 2, b.y + b.h / 2],
      [b.x + 4, b.y + 4],
      [b.x + b.w - 4, b.y + 4],
      [b.x + 4, b.y + b.h - 4],
      [b.x + b.w - 4, b.y + b.h - 4],
    ]) {
      const [x, y] = view(px, py);
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false;
      const top = document.elementsFromPoint(x, y).find((e) => !layer?.contains(e));
      if (!top) continue;
      if (!top.closest('main')) return false; // a bar or a window on top
      if (top.closest(TAP)) return false;
    }
    return true;
  }

  /** The 30 px dot in the box: no thing to tap and no letter under it (the dot alone is what the eye sees). */
  function dotFree(b, dot = (b.w * 30) / 44) {
    const view = (px, py) => [px - scrollX, py - scrollY];
    const inset = (b.w - dot) / 2;
    const [x0, y0] = view(b.x + inset, b.y + inset);
    const x1 = x0 + b.w - 2 * inset;
    const y1 = y0 + b.h - 2 * inset;
    const seen = new Set();
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        const x = Math.min(innerWidth - 1, Math.max(0, x0 + ((x1 - x0) * i) / 4));
        const y = Math.min(innerHeight - 1, Math.max(0, y0 + ((y1 - y0) * j) / 4));
        const e = document.elementsFromPoint(x, y).find((q) => !layer?.contains(q));
        if (!e || seen.has(e) || !e.closest('main')) continue;
        seen.add(e);
        if (e.closest(TAP) || textUnder(e, x0, y0, x1, y1)) return false;
      }
    }
    return true;
  }

  /** Place the pins of the cards in sight. */
  function place() {
    if (!on || !s) return (marks = []);
    const w = document.documentElement.clientWidth;
    // «Grösse» zooms the whole app (html zoom): the boxes are in screen pixels, the layer in zoomed ones
    const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    const next = [];
    for (const found1 of found) {
      // a function that is the page itself is placed at the page title (head), like a view
      const f = found1.head ? { ...found1, card: found1.head, title: found1.head } : found1;
      if (!f.card.isConnected) continue;
      const r = f.card.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      const tr = f.title.getBoundingClientRect();
      const doc = (q) => ({ top: q.top + scrollY, right: q.right + scrollX, height: q.height });
      // the text lines of the title: the pin must not cover them
      const range = document.createRange();
      range.selectNodeContents(f.title);
      const rects = [...range.getClientRects()];
      // a page title (view pin) also keeps the line of text under it free
      const sub = f.card === f.title ? f.title.nextElementSibling : null;
      if (sub && /^(P|DIV)$/.test(sub.tagName) && sub.innerText?.trim()) (range.selectNodeContents(sub), rects.push(...range.getClientRects()));
      // the path line above the title («‹ Ort › Seite») keeps its words free too (they are links to tap)
      if (f.card === f.title) for (const w1 of document.querySelectorAll('main nav[data-pfadzeile] a > span, main nav[data-pfadzeile] .here')) (range.selectNodeContents(w1), rects.push(...range.getClientRects()));
      const lines = rects.filter((q) => q.width > 1).map((q) => ({ left: q.left + scrollX, right: q.right + scrollX, top: q.top + scrollY, bottom: q.bottom + scrollY }));
      // Noah «1a» 01.01.2027: on a phone the star of a page stands ON the title row (right behind the words, else at the right end), never in the line under the title
      let at = (f.view || found1.head) && matchMedia('(max-width: 640px)').matches ? rowPin(doc(tr), w, 44 * z, lines, (b) => dotFree({ ...b, w: 44 * z, h: 44 * z }), (b) => dotFree({ ...b, w: 44 * z, h: 44 * z }, (26 - 4) * z)) : null;
      at ??= placePin(doc(r), doc(tr), w, free, 44 * z, lines); // the 44 px pin is 44 * z screen pixels wide while zoomed
      // Test «App aus einem Guss» F11: the star of a page always has its place, at the right end of the title row
      if (!at && (f.view || found1.head)) at = titleRowPin(
          doc(tr),
          w,
          44 * z,
          lines,
          (b) => dotFree({ ...b, w: 44 * z, h: 44 * z }),
          // the dot is 26 px on a phone (30 px otherwise): a pixel or two of its edge on the tap area of a link is no cover (the test counts more than 2 px)
          (b) => dotFree({ ...b, w: 44 * z, h: 44 * z }, ((matchMedia('(max-width: 640px)').matches ? 26 : 30) - 4) * z),
        );
      if (at) next.push({ id: f.id, view: f.view, viewTitle: f.viewTitle, x: at.x / z, y: at.y / z });
    }
    marks = next;
  }

  let findTimer = null;
  let frame = 0;
  const later = () => {
    if (!frame) frame = requestAnimationFrame(() => ((frame = 0), place()));
  };
  // Tempo (Noah 02.11.2026): the layer sits in page coordinates and scrolls with the page, so while the finger
  // moves nothing needs measuring. place() (boxes + elementsFromPoint) runs once the scroll has stood still.
  let scrollTimer = null;
  const afterScroll = () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(later, 140);
  };
  // at most every 300 ms, also while the page keeps changing (a clock, a timer)
  const refind = () => {
    if (!findTimer) findTimer = setTimeout(() => ((findTimer = null), find(), place()), 300);
  };

  $effect(() => {
    void hash;
    void on;
    refind();
    const main = document.querySelector('main');
    const mo = main ? new MutationObserver(refind) : null;
    mo?.observe(main, { childList: true, subtree: true }); // no characterData: a ticking clock must not start a new search
    const ro = main ? new ResizeObserver(later) : null;
    ro?.observe(main);
    addEventListener('scroll', afterScroll, { passive: true, capture: true });
    addEventListener('resize', later);
    return () => {
      mo?.disconnect();
      ro?.disconnect();
      clearTimeout(findTimer);
      clearTimeout(scrollTimer);
      findTimer = null;
      removeEventListener('scroll', afterScroll, { capture: true });
      removeEventListener('resize', later);
    };
  });

  /** What the pin says when the pointer rests on it: what it does, for this page or this card (UX test 08.11.2026, 2b-13). */
  function tip(m, pinned) {
    if (m.view) return pinned ? t('This page is in your Quick Links. A tap takes it out.') : t('Pin this page to Quick Links, with its filter');
    const name = t(FEATURE[m.id].title);
    return pinned ? t('«{name}» is in your Quick Links. A tap takes it out.', { name }) : t('Pin «{name}» to Quick Links', { name });
  }

  const save = saveQuick;
  // «Favoriten besser sichtbar» (Noah «5a» 13.12.2026): the note that a favourite was made leads to the page with all of them
  const SEE = { label: t('View|fav'), run: () => (location.hash = '#/quick') };
  async function toggle(m) {
    const before = $state.snapshot(s);
    if (m.view) {
      if (isViewPinned(s, m.view)) {
        await save(removeView(s, m.view));
        offerDone(t('«{name}» unpinned.', { name: m.viewTitle }), () => save(before));
      } else {
        await save(addView(s, m.view, m.viewTitle, '', localDay()));
        offerDone(t('This view of «{name}» is in your Quick Links, with its filter.', { name: m.viewTitle }), () => save(before), undefined, SEE);
      }
      return;
    }
    const id = m.id;
    const name = t(FEATURE[id].title);
    if (isPinned(s, id)) {
      await save({ ...s, pins: s.pins.filter((p) => p.feature !== id) });
      offerDone(t('«{name}» unpinned.', { name }), () => save(before));
    } else {
      await save(addPin(s, id, '', localDay()));
      // the first time the note says what the pin does (Noah «2a»: explain where users could get lost)
      const text = hintSeen ? t('«{name}» is in your Quick Links.', { name }) : t('«{name}» is in your Quick Links. A tap there brings you right back here.', { name });
      offerDone(text, () => save(before), undefined, SEE);
      if (!hintSeen) db.settings.put({ key: MARK_KEYS.hint, value: true });
    }
  }
</script>

{#if marks.length}
  <div class="pm-layer" bind:this={layer} data-pinmarks>
    {#each marks as m (m.id)}
      {@const pinned = m.view ? isViewPinned(s, m.view) : isPinned(s, m.id)}
      <button
        type="button"
        class="pm"
        class:on={pinned}
        style:left="{m.x}px"
        style:top="{m.y}px"
        aria-pressed={pinned}
        aria-label={m.view ? (pinned ? t('This view is pinned in Quick Links') : t('Pin this view to Quick Links')) : pinned ? t('Pinned in Quick Links') : t('Pin to Quick Links')}
        title={tip(m, pinned)}
        data-pinname={m.view ? m.viewTitle : t(FEATURE[m.id].title)}
        data-pinmark={m.view ? null : m.id}
        data-pinview={m.view ?? null}
        onclick={() => toggle(m)}
      ><span class="pm-dot"><Star size={16} fill={pinned ? 'currentColor' : 'none'} aria-hidden="true" /></span></button>
    {/each}
  </div>
{/if}

<style>
  .pm-layer {
    position: absolute;
    left: 0;
    top: 0;
    width: 0;
    height: 0;
    z-index: 4;
  }
  .pm {
    position: absolute;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .pm-dot {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--paper);
    border: 1px solid var(--line);
    color: var(--ink-3);
    box-shadow: var(--shadow-1);
  }
  .pm:hover .pm-dot,
  .pm:focus-visible .pm-dot {
    color: var(--ink);
    border-color: var(--line-strong);
  }
  /* One form (Noah 24.11.2026 «1b»): a pinned pin is no black disc any more but wears the colour of its area, like the + button */
  .pm.on .pm-dot {
    background: var(--hi-soft);
    border-color: var(--hi);
    color: var(--hi);
  }
  /* quieter on a phone: a smaller dot without shadow, the 44 px tap box stays */
  @media (max-width: 640px) {
    .pm-dot {
      width: 26px;
      height: 26px;
      box-shadow: none;
    }
  }
</style>
