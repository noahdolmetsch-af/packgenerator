<script>
  import KlappZeile from '../lib/ui/KlappZeile.svelte';
  /**
   * «Quick Links» (Noah 28.10.2026 «1a 2a 3a 4a 5a»): your shortcuts to the functions of the app, its own
   * place in the bar (#/quick). Step 1: 20 suggestions to start, «Edit» to rename, note, regroup, order (arrows and drag)
   * and unpin with Undo, «Add a pin» from all functions. «Favoriten verlässlich» (Noah «1a 2a 3a 4a 5a» 06.12.2026): ONE list for the phone and the
   * computer, a new favourite first, groups only as filter chips (FavList), the place of a page as quiet line, one quiet suggestion under the list.
   * A tap on a pin goes to its function (goFeature: the page, the action, the spot). Model: lib/quick/quicklinks.js, record: lib/quick/store.js.
   */
  import { Plus, Pencil, Check, Search as SearchIcon, X, Play } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { db } from '../lib/db.js';
  import { FEATURES, FEATURE_GROUPS } from '../lib/features.js';
  import { MARK_KEYS } from '../lib/quick/pinmarks.js';
  import { USAGE_KEYS, cleanUsage, suggestions, stalePins, pathOf, pinsAt } from '../lib/quick/usage.js';
  import FavList from '../lib/quick/FavList.svelte';
  import FavTop from '../lib/quick/FavTop.svelte';
  import FavOrte from '../lib/quick/FavOrte.svelte';
  import FavTeile from '../lib/quick/FavTeile.svelte';
  import { starsQuery } from '../lib/orte/starstore.js';
  import { topPins, showTop, shownNames } from '../lib/quick/sicht.js';
  import { pinPlace } from '../lib/quick/place.js';
  import FavSection from '../lib/quick/FavSection.svelte';
  import LinkRow from '../lib/ui/LinkRow.svelte';
  import { readFavLive } from '../lib/quick/livectx.js';
  import { openPin } from '../lib/quick/open.js';
  import { wegText } from '../lib/nav/seiten.js';
  import { readQuick, saveQuick, shareQuick } from '../lib/quick/store.js';
  import { localDay } from '../lib/localday.js';
  import { startTour } from '../lib/tour/run.js';
  import { deviceKind, cleanQuick, groupLabel, pinLabel, isPinned, addView, addPin, removePin, findForPin } from '../lib/quick/quicklinks.js';
  import { t } from '../lib/i18n.svelte.js';
  import '../lib/ich/ich.css';
  import '../lib/tools/tools.css';

  const kind = deviceKind();
  const USED = USAGE_KEYS[kind];
  const today = localDay();

  let s = $state(cleanQuick(null));
  let editing = $state(false);
  let adding = $state(false);
  let addTo = $state('');
  let q = $state('');
  let marksOn = $state(true); // step 2: the small pin on every card in the app
  let u = $state(cleanUsage(null)); // step 4: what this device opened lately
  let live = $state(null); // «Favoriten besser sichtbar» (Noah «4a» 13.12.2026): the live line of a favourite tour, packing page or bike

  $effect(() => {
    shareQuick(); // once: the lists of the phone and the computer of earlier versions become the one list
    const sub = liveQuery(async () => [await readQuick(), ...(await db.settings.bulkGet([MARK_KEYS.on, USED]))]).subscribe({
      next: ([mine, marks, used]) => {
        u = cleanUsage(used?.value);
        marksOn = marks?.value !== false;
        s = mine;
      },
      error: () => {},
    });
    return () => sub.unsubscribe();
  });
  $effect(() => {
    const sub = liveQuery(() => readFavLive(today)).subscribe({ next: (v) => (live = v), error: () => {} });
    return () => sub.unsubscribe();
  });
  const top = $derived(topPins(s, u, today));
  // «Favoriten aufräumen» (Noah «alle Befunde lösen» 29.12.2026): the tiles only stand there when they say more than the first rows of the list (F1);
  // favourites with the same name get a short word behind it (F3)
  const withTiles = $derived(showTop(s, top));
  const names = $derived(shownNames(s.pins, (p) => pinLabel(p, t), (p) => pinPlace(p, t), t));
  const starQ = starsQuery(); // «Orte» (Noah 13.12.2026): the places with a star of the route book, read only
  const stars = $derived($starQ ?? null);

  // step 4 (Noah «6a 7a», «20»): recently opened, one quiet suggestion under the list (Noah «4a» 06.12.2026: at most one, never two cards on top)
  const recent = $derived(u.recent.slice(0, 5));
  // F4: a page you open often that also stands in «Opened lately» is offered there, on its own row (its «Pin» button leads and the row says «Opened often»),
  // not a second time in a line above it
  const pending = $derived(suggestions(u, s, today)[0] ?? null);
  const pendingInRecent = $derived(!!pending && recent.some((r) => pathOf(r.href) === pathOf(pending.href)));
  const suggest = $derived(pending && !pendingInRecent ? pending : null);
  const isOften = (r) => !!pending && pathOf(r.href) === pathOf(pending.href);
  // the quiet line of a page says where it is; a page that is its own place («Me» in «Me») needs no line
  const recentLine = (r) => {
    const w = wegText(r.href, t, r.href.includes('?') ? t('View with its filter') : t('Page|quick'));
    return [w.trim().toLocaleLowerCase() === String(r.title).trim().toLocaleLowerCase() ? '' : w, isOften(r) ? t('Opened often') : ''].filter(Boolean).join(' · ');
  };
  const stale = $derived(s.pins.find((p) => p.id === stalePins(u, s, today)[0]) ?? null);
  const saveUsage = (next) => db.settings.put({ key: USED, value: JSON.parse(JSON.stringify(next)) });
  const pinView = (r) => change(addView(s, r.href, r.title, '', today), t('«{name}» pinned.', { name: r.title }));
  const noThanks = (r) => saveUsage({ ...u, no: { ...u.no, [pathOf(r.href)]: today } });
  const keep = (p) => saveUsage({ ...u, keep: { ...u.keep, [p.id]: today } });
  const gName = (g) => groupLabel(g, t);
  const isFav = (href) => pinsAt(s, href).length > 0; // the same check as the star: a page counts as a favourite however it was pinned
  const hits = $derived(findForPin(FEATURES, q, t).slice(0, 40));

  const save = saveQuick;
  async function change(next, text) {
    const before = $state.snapshot(s);
    s = next;
    await save(next);
    if (text) offerDone(text, () => save(before));
  }

  // step 3 (Noah «5a»): go to the spot and light it up; a view opens with its filter (Noah «18a»)
  const go = (p) => openPin(p);
  const pin = (f) => change(addPin(s, f.id, addTo), t('«{name}» pinned.', { name: t(f.title) }));
  const unpin = (p) => change(removePin(s, p.id), t('«{name}» unpinned.', { name: pinLabel(p, t) }));
  function setMarks(v) {
    db.settings.put({ key: MARK_KEYS.on, value: v });
    offerDone(v ? t('Pins on the cards are on.') : t('Pins on the cards are off.'), () => db.settings.put({ key: MARK_KEYS.on, value: !v }));
  }
</script>

<div class="ich-page ql-page" data-quick={kind}>
  <VeloHead title={t('Quick Links|place')} sub={t('Your shortcuts. Pin the functions you use most; a tap takes you straight there.')}>
    <button type="button" class="btn" aria-expanded={adding} onclick={() => ((adding = !adding), (q = ''), (addTo = ''))}><Plus size={16} aria-hidden="true" />{t('Add a pin')}</button>
    <button type="button" class="btn" data-quick-editbtn aria-pressed={editing} onclick={() => ((editing = !editing))}>
      {#if editing}<Check size={16} aria-hidden="true" />{t('Done')}{:else}<Pencil size={16} aria-hidden="true" />{t('Edit|quick')}{/if}
    </button>
  </VeloHead>

  {#if adding}
    <section class="tool-card ql-add" data-quick-add aria-labelledby="ql-add-h">
      <div class="ql-addh">
        <h2 id="ql-add-h" class="ql-h2">{t('Add a pin')}</h2>
        <button type="button" class="btn btn-link" data-quick-add-close onclick={() => (adding = false)}><X size={16} aria-hidden="true" />{t('Close')}</button>
      </div>
      <div class="tool-row">
        <label class="tool-field ql-q"><span>{t('Search the functions')}</span>
          <span class="ql-qin"><SearchIcon size={16} aria-hidden="true" /><input class="tool-input" type="search" bind:value={q} autocomplete="off" placeholder={t('e.g. chain, weather, packing')} /></span>
        </label>
        <label class="tool-field"><span>{t('Into the group')}</span>
          <select class="tool-input" bind:value={addTo}>
            <option value="">{t('Without a group|quick')}</option>
            {#each s.groups as g (g.id)}<option value={g.id}>{gName(g)}</option>{/each}
          </select>
        </label>
      </div>
      {#snippet row(f)}
        {@const on = isPinned(s, f.id)}
        <li data-quick-fn={f.id}>
          <span class="ql-m"><b>{t(f.title)}</b><small>{t(f.text)}</small></span>
          {#if on}<span class="ql-on"><Check size={16} aria-hidden="true" />{t('Pinned|quick')}</span>
          {:else}<button type="button" class="btn sm" aria-label={t('Pin «{name}»', { name: t(f.title) })} onclick={() => pin(f)}><Plus size={16} aria-hidden="true" />{t('Pin|quick')}</button>{/if}
        </li>
      {/snippet}
      {#if q.trim()}
        {#if hits.length}<ul class="tool-list ql-fns">{#each hits as f (f.id)}{@render row(f)}{/each}</ul>
        {:else}<p class="tool-muted">{t('No function found. Try another word.')}</p>{/if}
      {:else}
        {#each FEATURE_GROUPS as fg (fg.key)}
          {@const fs = FEATURES.filter((f) => f.group === fg.key)}
          <details class="ql-fold"><KlappZeile>{t(fg.label)} <span class="ql-n">{fs.length}</span></KlappZeile>
            <ul class="tool-list ql-fns">{#each fs as f (f.id)}{@render row(f)}{/each}</ul>
          </details>
        {/each}
      {/if}
    </section>
  {/if}

  {#if !s.pins.length && !adding}
    <div class="tool-card ql-empty" data-quick-empty>
      <p><b>{t('No pins yet.')}</b> {t('Tap «Add a pin» and choose what you use most.')}</p>
    </div>
  {/if}

  {#if !editing && withTiles}<FavTop top={top.top} byUse={top.byUse} {live} {go} nameOf={(p) => names.get(p.id) ?? pinLabel(p, t)} />{/if}
  <FavList {s} change={change} {go} {editing} {live} />
  {#if !editing}<FavTeile /><FavOrte value={stars} />{/if}

  <!-- «Favoriten verlässlich» (Noah «4a» 06.12.2026): at most ONE quiet suggestion, under the list: a page you open often, else a pin not opened for 30 days -->
  {#if suggest}
    <p class="ql-quiet" role="status" data-quick-suggest={suggest.href}>
      <span>{t('You often open «{name}». Pin it here?', { name: suggest.title })}</span>
      <button type="button" class="btn sm hi" onclick={() => pinView(suggest)}><Plus size={16} aria-hidden="true" />{t('Pin|quick')}</button>
      <button type="button" class="btn sm" onclick={() => noThanks(suggest)}>{t('No, thanks')}</button>
    </p>
  {:else if stale && !editing && !pending}
    <p class="ql-quiet" role="status" data-quick-stale={stale.id}>
      <span>{t('You have not opened «{name}» for 30 days. Unpin it?', { name: pinLabel(stale, t) })}</span>
      <button type="button" class="btn sm" onclick={() => unpin(stale)}>{t('Unpin|quick')}</button>
      <button type="button" class="btn sm" onclick={() => keep(stale)}>{t('Keep|quick')}</button>
    </p>
  {/if}

  <div class="ql-foot">
    <label class="ql-marks" data-quick-marks>
      <span><b>{t('Pins on the cards')}</b><small>{t('A small pin at the top right of every card of a function in the app. A tap pins it here.')}</small></span>
      <input class="ql-switch" type="checkbox" role="switch" checked={marksOn} onchange={(e) => setMarks(e.currentTarget.checked)} />
    </label>
    <LinkRow>
      <button type="button" class="btn btn-link" data-quick-tour onclick={() => startTour('quick')}><Play size={16} aria-hidden="true" />{t('Tour of Quick Links')}</button>
      <a class="btn btn-link" href="#/features">{t('All {n} functions of the app', { n: FEATURES.length })} ›</a>
    </LinkRow>
  </div>

  {#if recent.length && !editing}
    <FavSection id="ql-recent-h" title={t('Opened lately')} hint={t('On this device. A pin keeps one for good.')} data-quick-recent>
      <ul class="card ich-list ql-list ql-cols">
        {#each recent as r (r.href)}
          <li class="ql-row" data-quick-suggest={isOften(r) ? pathOf(r.href) : null}>
            <a class="ql-a" href={r.href}><span class="ql-m"><b>{r.title}</b>{#if recentLine(r)}<small>{recentLine(r)}</small>{/if}</span></a>
            {#if isFav(r.href)}<span class="ql-on"><Check size={16} aria-hidden="true" />{t('Pinned|quick')}</span>
            {:else}<button type="button" class="btn sm" class:hi={isOften(r)} aria-label={t('Pin «{name}»', { name: r.title })} onclick={() => pinView(r)}><Plus size={16} aria-hidden="true" />{t('Pin|quick')}</button>{/if}
          </li>
        {/each}
      </ul>
    </FavSection>
  {/if}
</div>

<style>
  /* «Dichte» (Noah 01.12.2026 «3a»): one list of favourites, as wide as running text */
  .ql-page > :not(:global(.fl)):not(:global(.fsec)):not(:global(.ft)):not(.ql-add) {
    max-width: var(--w-text);
  }
  /* «Favoriten aufräumen» (Noah 29.12.2026, F5): every section and the window «New favourite» are as wide as the list */
  .ql-addh {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .ql-addh .ql-h2 {
    margin: 0;
  }
  .ql-h2 {
    margin: 0 0 var(--sp-2);
    font-size: var(--fs-sub);
  }
  .ql-add {
    margin-bottom: var(--sp-4);
  }
  .ql-q {
    flex: 1 1 260px;
  }
  .ql-qin {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .ql-fold {
    border-top: 1px solid var(--line);
    padding: 6px 0;
  }
  .ql-n {
    color: var(--ink-3);
    font-weight: 400;
  }
  .ql-fns > li {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .ql-on {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--ok);
    font-size: var(--fs-small);
    font-weight: 600;
    white-space: nowrap;
  }
  .ql-list {
    margin: 0;
    list-style: none;
  }
  .ql-cols {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr));
    column-gap: var(--sp-4);
    padding-block: 0;
  }
  .ql-cols > :global(li) {
    border-top: 0;
    border-bottom: 1px solid var(--line);
    margin-bottom: -1px;
  }
  .ql-row {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    padding: 0 var(--sp-2) 0 0;
    min-width: 0;
  }
  .ql-a {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    flex: 1 1 auto;
    min-width: 0;
    min-height: var(--row-m);
    padding: 6px var(--sp-3);
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
  }
  .ql-a :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .ql-m {
    display: grid;
    flex: 1 1 auto;
    min-width: 0;
  }
  .ql-m b,
  .ql-m small,
  .ql-m small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ql-foot {
    display: grid;
    justify-items: start;
    gap: var(--sp-2);
    margin: var(--sp-4) 0;
  }
  .ql-quiet {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2);
    margin: var(--sp-3) 0 0;
    color: var(--ink-2);
  }
  .ql-quiet span {
    flex: 1 1 100%;
  }
  .ql-marks {
    justify-self: start;
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    min-height: var(--tap);
    max-width: var(--w-text);
    cursor: pointer;
  }
  /* «Favoriten aufräumen» (Noah 29.12.2026, F4): the switch of the app (green when on), not the grey-blue box of the browser; the whole line is the tap area */
  .ql-switch {
    flex: none;
    appearance: none;
    width: 52px;
    height: 30px;
    margin: 0;
    border-radius: var(--r-btn);
    background: var(--line-strong);
    position: relative;
    cursor: pointer;
  }
  .ql-switch::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--paper);
    transition: transform 0.15s;
  }
  .ql-switch:checked {
    background: var(--accent);
  }
  .ql-switch:checked::after {
    transform: translateX(22px);
  }
  .ql-switch:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: 2px;
  }
  .ql-marks span {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .ql-marks small {
    color: var(--ink-3);
  }
</style>
