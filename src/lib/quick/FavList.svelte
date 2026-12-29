<script>
  /**
   * «Favoriten verlässlich» (Noah «1a 2a 3a 4a 5a» 06.12.2026, `docs/decisions/favoriten-verlaesslich.md`): the list of favourites, ONE list in the order
   * Heute shows it (a new favourite first). The groups are only a label and a filter: the chips «All 16 · Before the trip 15 …» show only groups that hold
   * favourites; «Order groups» opens the care of the groups (rename, delete with the question where the favourites go, order, new; app rule «Gruppen überall»).
   * The quiet line under a name is your own note, else the place in the app («Training › Ziele»).
   * Used by the page «Favoriten» (`editing`: name, note, group, unpin, order) and the window «All» of Heute (`windowMode`: the star takes one out, arrows order).
   * «Favoriten besser sichtbar» (Noah «1-5a» 13.12.2026): on the page the chips are the AREAS of the app (sicht.js: Touren, Woche …) with the icon of the place, your own
   * groups stand behind one chip «Groups ▾»; every row wears the icon of its area; the quiet line is your note, else a live line («In 5 days», «Chain in 80 km»), else the place.
   * The owner holds the record and saves: this list only asks it to change (`change(next, text)`), `go(pin)` opens a favourite.
   */
  import { Star, ChevronRight, ChevronDown, Plus, ListOrdered } from '@lucide/svelte';
  import PlaceIcon from '../nav/PlaceIcon.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import GroupActions from '../ui/GroupActions.svelte';
  import GroupDeleteSheet from '../ui/GroupDeleteSheet.svelte';
  import ShowMore from '../ui/ShowMore.svelte';
  import SortArrows from '../ui/SortArrows.svelte';
  import SortGrip from '../ui/SortGrip.svelte';
  import { sortable } from '../ui/sortable.js';
  import { groupChips, pinsFor, pinsIn, groupLabel, pinLabel, removePin, editPin, movePin, moveFlat, addGroup, renameGroup, deleteGroup, moveGroup } from './quicklinks.js';
  import { pinPlace } from './place.js';
  import { areaOf, areaChips, pinsInArea, phoneRows, shownNames, PHONE_FREE } from './sicht.js';
  import { liveLine } from './favlive.js';
  import { FEATURE } from '../features.js';
  import { t, tn, num } from '../i18n.svelte.js';

  let { s, change, go, editing = false, windowMode = false, live = null } = $props();

  let filter = $state(null); // null = all; else the id of a group ('' = without a group)
  let area = $state(null); // null = all; else the key of an area (sicht.js areaOf); on the page the chips are the areas, the groups stand behind «Groups ▾»
  let groupsOpen = $state(false);
  let manage = $state(false);
  let open = $state(null); // the favourite whose name and note are being changed
  let deleting = $state(null);
  let newOpen = $state(false);
  let groupText = $state('');
  let phone = $state(false); // «Favoriten aufräumen» (Noah 29.12.2026, F2): on a phone a long list shows its first rows, the rest is one tap away
  let showAll = $state(false);
  $effect(() => {
    const mq = matchMedia('(max-width: 700px)');
    phone = mq.matches;
    const on = (e) => (phone = e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  });

  const chips = $derived(groupChips(s));
  const showChips = $derived(chips.some((c) => c.id !== ''));
  // a filter whose group has no favourite any more shows all of them
  const cur = $derived(filter != null && chips.some((c) => c.id === filter) ? filter : null);
  const aChips = $derived(areaChips(s, t));
  const curArea = $derived(!windowMode && cur == null && area != null && aChips.some((c) => c.key === area) ? area : null);
  const showAreas = $derived(!windowMode && aChips.length > 1);
  const ps = $derived(curArea != null ? pinsInArea(s, curArea) : pinsFor(s, cur));
  const cap = $derived(!windowMode && !editing && phone ? phoneRows(ps.length, showAll) : ps.length);
  const rows = $derived(ps.slice(0, cap));
  // «Favoriten aufräumen» (F3): two favourites with the same name get a short word behind it («Training · List»)
  const names = $derived(shownNames(s.pins, (p) => pinLabel(p, t), (p) => pinPlace(p, t), t, { viaPlace: true }));
  const nm = (p) => names.get(p.id) ?? pinLabel(p, t);
  // «Order groups» (F2) stands in the row of the chips of the groups it is about; only when no favourite is in a group (no such row) it stands under the list
  const atChips = $derived(showChips && (windowMode || !showAreas || groupsOpen || cur != null));
  const second = (p) => p.note || liveLine(p, live, t, num) || pinPlace(p, t);
  const gName = (g) => groupLabel(g, t);
  const chipName = (c) => (c.id === '' ? t('Without a group|quick') : gName(s.groups.find((g) => g.id === c.id)));

  // a favourite goes with Undo (the owner saves, the note and its Undo are here)
  function unpin(p) {
    const before = $state.snapshot(s);
    change(removePin(s, p.id));
    offerDone(t('«{name}» unpinned.', { name: pinLabel(p, t) }), () => change(before));
  }
  const edit = (p) => (open = p.id); // «Change» and «Move …» open the form under the row: name, note and group
  const move = (a, b) => change(curArea != null ? moveFlat(s, s.pins.indexOf(ps[a]), s.pins.indexOf(ps[b])) : cur == null ? moveFlat(s, a, b) : movePin(s, cur, a, b));
  const regroup = (p, gid) => change(editPin(s, p.id, { group: gid }));
  const moveG = (a, b) => change(moveGroup(s, a, b));
  const rename = (g, v) => change(renameGroup(s, g.id, v), v.trim() ? t('Group renamed to «{name}».', { name: v.trim() }) : null);
  const removeGroup = (g, to) => change(deleteGroup(s, g.id, to ?? ''), t('Group «{name}» deleted. The pins are still there.', { name: gName(g) }));
  function newGroup(e) {
    e.preventDefault();
    if (!groupText.trim()) return;
    change(addGroup(s, groupText));
    groupText = '';
    newOpen = false;
  }
  function saveText(p, e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    change(editPin(s, p.id, { name: String(fd.get('name') ?? ''), note: String(fd.get('note') ?? '') }), t('Pin saved.'));
    open = null;
  }
</script>

<div class="fl" data-fav-list>
  {#if showAreas}
    <div class="fl-chips" role="group" aria-label={t('Show favourites of an area')} data-fav-areas>
      <button type="button" class="fl-chip" aria-pressed={curArea == null && cur == null} data-fav-chip-all onclick={() => ((area = null), (filter = null))}>{t('All|fav')} <span>{s.pins.length}</span></button>
      {#each aChips as c (c.key)}
        <button type="button" class="fl-chip" aria-pressed={curArea === c.key} data-fav-area={c.key} onclick={() => ((area = c.key), (filter = null))}><PlaceIcon place={c.icon} size={16} />{t(c.label)} <span>{c.count}</span></button>
      {/each}
      {#if showChips}
        <button type="button" class="fl-chip" aria-expanded={groupsOpen} aria-pressed={cur != null} data-fav-groups-toggle onclick={() => ((groupsOpen = !groupsOpen), (manage = manage && groupsOpen))}>{t('Groups|fav')}<ChevronDown size={16} aria-hidden="true" /></button>
      {/if}
    </div>
  {/if}
  {#if atChips}
    <div class="fl-chips" role="group" aria-label={t('Show favourites of a group')} data-fav-chips>
      {#if !windowMode && showAreas}<span class="fl-lbl">{t('Your groups')}</span>{@render manageChip()}{/if}
      {#if windowMode || !showAreas}
        <button type="button" class="fl-chip" aria-pressed={cur == null} data-fav-chip-all onclick={() => (filter = null)}>{t('All|fav')} <span>{s.pins.length}</span></button>
      {/if}
      {#each chips as c (c.id)}
        <button type="button" class="fl-chip" aria-pressed={cur === c.id} data-fav-chip={c.id || 'none'} onclick={() => ((filter = c.id), (area = null))}>{chipName(c)} <span>{c.count}</span></button>
      {/each}
      {#if windowMode || !showAreas}{@render manageChip()}{/if}
    </div>
    {#if manage}{@render managePanel()}{/if}
  {/if}

  {#if ps.length}
    <ul class="card ich-list fl-list" class:fl-cols={!windowMode} use:sortable={{ onmove: move, off: !editing, row: ':scope > li.fl-row' }}>
      {#each rows as p, i (p.id)}
        {@const f = FEATURE[p.feature]}
        <li data-sort-id={p.id} data-quick-pin={p.feature || null} data-quick-view={p.feature ? null : p.href} data-fav-row={p.feature || p.href} class="fl-row">
          {#if editing}<SortGrip name={pinLabel(p, t)} onstep={(d) => move(i, i + d)} />{/if}
          {#if windowMode}
            <button type="button" class="fl-star" aria-label={t('Unpin «{name}»', { name: pinLabel(p, t) })} onclick={() => unpin(p)}><Star size={20} fill="currentColor" aria-hidden="true" /></button>
            <button type="button" class="fl-go" onclick={() => go(p)}>
              <span class="fl-m"><b>{nm(p)}</b><small data-quick-note={p.note ? '' : null}>{p.note || pinPlace(p, t)}</small></span>
            </button>
            <SortArrows name={pinLabel(p, t)} {i} n={ps.length} onstep={(d) => move(i, i + d)} />
          {:else}
            <!-- «Jedes Ding hat ein ⋯» (Noah 06.12.2026): a favourite changes, moves to another group and is taken out with the one menu of the app -->
            <ItemMenu name={pinLabel(p, t)} verbs={{ rename: () => edit(p), move: () => edit(p), remove: () => unpin(p) }}>
              <button type="button" class="fl-go" onclick={() => go(p)}>
                {#if !editing}<span class="fl-star" aria-hidden="true"><Star size={20} fill="currentColor" /></span>{/if}
                <span class="fl-ic" aria-hidden="true" data-fav-icon={areaOf(p).key}><PlaceIcon place={areaOf(p).icon} size={20} /></span>
                <span class="fl-m"><b>{nm(p)}</b><small data-quick-note={p.note ? '' : null}>{second(p)}</small></span>
              </button>
            </ItemMenu>
            {#if editing}<SortArrows name={pinLabel(p, t)} {i} n={ps.length} onstep={(d) => move(i, i + d)} />{/if}
          {/if}
        </li>
        {#if !windowMode && open === p.id}
          <li class="fl-edit">
            <form class="fl-form" onsubmit={(e) => saveText(p, e)} data-quick-edit>
              <label class="tool-field"><span>{t('Name')}</span><input class="tool-input" name="name" value={p.name} placeholder={f ? t(f.title) : p.title} maxlength="60" autocomplete="off" /></label>
              <label class="tool-field"><span>{t('Note')}</span><input class="tool-input" name="note" value={p.note} placeholder={t('e.g. before every ski tour')} maxlength="120" autocomplete="off" /></label>
              <label class="tool-field"><span>{t('Group')}</span>
                <select class="tool-input" value={p.group} onchange={(e) => regroup(p, e.currentTarget.value)}>
                  <option value="">{t('Without a group|quick')}</option>
                  {#each s.groups as x (x.id)}<option value={x.id}>{gName(x)}</option>{/each}
                </select>
              </label>
              <div class="tool-row"><button type="submit" class="btn hi">{t('Save')}</button><button type="button" class="btn" onclick={() => (open = null)}>{t('Discard')}</button></div>
              <p class="tool-muted">{t('An empty name brings back the name of the function.')}</p>
            </form>
          </li>
        {/if}
      {/each}
    </ul>
  {/if}

  {#if cap < ps.length}
    <ShowMore n={ps.length - cap} text={t('Show all {n}', { n: ps.length })} onclick={() => (showAll = true)} data-fav-showall />
  {:else if phone && showAll && ps.length > PHONE_FREE && !editing}
    <ShowMore n={0} text={t('Show fewer')} onclick={() => (showAll = false)} data-fav-showfewer />
  {/if}

  {#if !showChips}
    <div class="fl-more">
      <button type="button" class="btn btn-link" aria-expanded={manage} data-fav-manage onclick={() => (manage = !manage)}><ListOrdered size={16} aria-hidden="true" />{t('Order groups')}</button>
    </div>
    {#if manage}{@render managePanel()}{/if}
  {/if}
</div>

{#snippet manageChip()}
  <button type="button" class="fl-chip fl-act" aria-expanded={manage} data-fav-manage onclick={() => (manage = !manage)}><ListOrdered size={16} aria-hidden="true" />{t('Order groups')}</button>
{/snippet}

{#snippet managePanel()}
    <section class="fl-groups" aria-label={t('Groups of the favourites')} data-fav-groups>
      <p class="tool-muted">{t('A group is only a label: it does not change the order. Rename it, put it in order or delete it; the favourites stay.')}</p>
      <ul class="fl-glist">
        {#each s.groups as g, i (g.id)}
          <li data-quick-group={g.id}>
            <GroupActions name={gName(g)} count={pinsIn(s, g.id).length} renameExplain={t('only the name changes')} deleteExplain={t('the pins stay')} deleteAsk="" allowEmpty={!!g.std} onrename={(v) => rename(g, v)} ondelete={() => (deleting = g)}>
              <b>{gName(g)}</b> <small>{tn(pinsIn(s, g.id).length, '{n} pin', '{n} pins')}</small>
            </GroupActions>
            {#if s.groups.length > 1}<SortArrows name={gName(g)} {i} n={s.groups.length} onstep={(d) => moveG(i, i + d)} />{/if}
          </li>
        {/each}
      </ul>
      {#if newOpen}
        <form class="tool-row fl-newg" onsubmit={newGroup}>
          <label class="tool-field fl-gname"><span>{t('Name of the new group')}</span><input class="tool-input" bind:value={groupText} autocomplete="off" maxlength="60" /></label>
          <button type="submit" class="btn hi" disabled={!groupText.trim()}>{t('Add')}</button>
          <button type="button" class="btn btn-link" onclick={() => (newOpen = false)}>{t('Cancel')}</button>
        </form>
      {:else}
        <button type="button" class="btn" data-fav-newgroup onclick={() => (newOpen = true)}><Plus size={16} aria-hidden="true" />{t('New group')}</button>
      {/if}
    </section>
{/snippet}

{#if deleting}
  {@const g = deleting}
  <GroupDeleteSheet
    title={t('Delete group «{name}»?', { name: gName(g) })}
    count={pinsIn(s, g.id).length}
    what={(n) => tn(n, '{n} pin', '{n} pins')}
    none={t('Without a group|quick')}
    noneHint={t('The pins stay and show under «Without a group». No pin is deleted.')}
    targets={s.groups.filter((x) => x.id !== g.id).map((x) => ({ id: x.id, name: gName(x) }))}
    onconfirm={(to) => removeGroup(g, to)}
    onclose={() => (deleting = null)}
  />
{/if}

<style>
  .fl {
    display: grid;
    gap: var(--sp-3);
    min-width: 0;
  }
  .fl-chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  /* «Handy-Dichte» (Noah «1-5a» 06.12.2026): on a phone the filter chips stand in ONE row that scrolls sideways, instead of wrapping into
     rows that end at half the width (the Handy-Dichte-Wächter counts those as half-empty); on a computer they wrap as before */
  @media (max-width: 700px) {
    .fl-chips {
      flex-wrap: nowrap;
      overflow-x: auto;
      scroll-snap-type: x proximity;
      scrollbar-width: none;
      margin-inline: calc(-1 * var(--sp-1));
      padding-inline: var(--sp-1);
    }
    .fl-chips::-webkit-scrollbar {
      display: none;
    }
    .fl-chip {
      flex: none;
      scroll-snap-align: start;
    }
  }
  .fl-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .fl-chip span {
    color: var(--ink-3);
  }
  /* «Favoriten aufräumen» (Noah 29.12.2026, F6): the row of the groups says what it is, and «Order groups» is its last chip */
  .fl-lbl {
    display: inline-flex;
    align-items: center;
    flex: none;
    min-height: var(--tap);
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .fl-act {
    flex: none;
    border-style: dashed;
    color: var(--ink-2);
  }
  .fl-chip :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .fl-chip[aria-pressed='true'] :global(svg) {
    color: inherit;
  }
  .fl-ic {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .fl-go .fl-ic :global(svg) {
    color: inherit;
  }
  .fl-chip[aria-pressed='true'] {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--paper);
  }
  .fl-chip[aria-pressed='true'] span {
    color: inherit;
    opacity: 0.8;
  }
  .fl-list {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* «Spalten nach Breite» (Noah 01.12.2026 «3a»): on a wide page the short rows stand in as many columns as fit */
  .fl-cols {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr));
    column-gap: var(--sp-4);
    padding-block: 0;
  }
  /* «Favoriten aufräumen» (Noah 29.12.2026, F5): in columns every row has its line UNDER it (the last one lies on the edge of the card), not on top of
     «every row after the first», which also drew a line above the first row of the second and third column */
  .fl-cols > :global(li) {
    border-top: 0;
    border-bottom: 1px solid var(--line);
    margin-bottom: -1px;
  }
  .fl-row {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    padding: 0 var(--sp-2) 0 var(--sp-2);
    min-width: 0;
  }
  .fl-star {
    flex: none;
    display: grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 0;
    background: none;
    color: var(--hi);
  }
  button.fl-star {
    cursor: pointer;
  }
  .fl-row :global(.im) {
    flex: 1 1 auto;
  }
  .fl-go {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    flex: 1 1 auto;
    min-width: 0;
    min-height: var(--row-m);
    padding: 6px 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .fl-go :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .fl-m {
    display: grid;
    flex: 1 1 auto;
    min-width: 0;
    padding-inline-end: var(--sp-1);
  }
  .fl-m b,
  .fl-m small {
    overflow-wrap: break-word;
  }
  .fl-m small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fl-edit {
    padding: var(--sp-2) var(--sp-3) var(--sp-3);
  }
  .fl-edit {
    grid-column: 1 / -1;
  }
  .fl-form {
    display: grid;
    gap: var(--sp-2);
  }
  .fl-more {
    display: flex;
  }
  .fl-groups {
    display: grid;
    justify-items: start;
    gap: var(--sp-2);
    max-width: var(--w-text);
  }
  .fl-glist {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--sp-1);
    width: 100%;
  }
  .fl-glist > li {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .fl-gname {
    flex: 1 1 220px;
  }
</style>
