<script>
  import { backClose } from '../ui/backclose.js'; // Regeln der App (14.10.2026): back closes this window first
  /**
   * v0.26.0 (Noah 2a, AP11): assign one or many items: into a building block (or a new one), out
   * of a building block, a default bag, into a template, onto a trip. Opened from "Select" in Gear
   * (kind given) or from "Assign…" in the item dialog (item given: the kind is chosen here, and
   * the line "In: …" shows where the item is now, AP11 "show the existing assignment").
   *
   * Every choice writes in one transaction (gear/assign.js) and gives { text, snap } for Undo.
   * ondone({ text, snap }): the page shows the text with Undo and the dialog closes. Without
   * ondone (the item dialog) the text and Undo show here and the dialog stays open.
   */
  import { keepTyped } from '../ui/keeptyped.js';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { BAGS, BAG, choosable, CATEGORY, namesList } from '../gear.js';
  import { Check, X } from '@lucide/svelte';
  import { DOMAINS, domainName } from '../domains.js';
  import Seg from '../ui/Seg.svelte';
  import { TEMPLATES_KEY } from '../templates.js';
  import { SETS_KEY, allSets, setName } from '../sets.js';
  import { assignSet, assignBag, assignTemplate, assignTrip, assignmentOf, currentTrip, upcomingTrips } from './assign.js';
  import { undoBulk, areaItems, categoryItems } from './bulk.js';
  import { localDay } from '../localday.js';
  import { t, tn, nameOf, locale } from '../i18n.svelte.js';

  let { ids, kind: kind0 = null, item = null, ondone = null, onclose } = $props();

  // Always an object once loaded, so the first choice waits for the own building blocks.
  const setsQ = liveQuery(async () => (await db.settings.get(SETS_KEY)) ?? { value: [] });
  const tplQ = liveQuery(() => db.settings.get(TEMPLATES_KEY));
  const tripsQ = liveQuery(() => db.trips.toArray());
  const itemsQ = liveQuery(() => db.items.bulkGet($state.snapshot(ids)));
  const sets = $derived(allSets($setsQ?.value));
  const templates = $derived([...($tplQ?.value ?? [])].sort((a, b) => a.name.localeCompare(b.name)));
  const today = localDay();
  const chosenTrip = (() => {
    try {
      return localStorage.getItem('pack.currentTrip');
    } catch {
      return null;
    }
  })();
  // Noah 7a: the next planned trip, with a choice when there are several.
  const trips = $derived(upcomingTrips($tripsQ ?? [], today));
  const current = $derived(currentTrip($tripsQ ?? [], chosenTrip, today));
  const picked = $derived(($itemsQ ?? []).filter(Boolean));
  // svelte-ignore state_referenced_locally
  let kind = $state(kind0 ?? 'into');
  let target = $state('');
  let newName = $state('');
  let areaOnly = $state('add'); // v0.43.0: 'add' (also this area) or 'only' (only this area)
  let error = $state('');
  let done = $state.raw(null); // { text, snap } when the dialog stays open
  let busy = $state(false);
  let dialog;

  const KINDS = [
    { key: 'into', label: 'Into a building block' },
    { key: 'out', label: 'Out of a building block' },
    { key: 'bag', label: 'Default bag' },
    { key: 'template', label: 'Into a template' },
    { key: 'trip', label: 'Onto a trip' },
  ];
  // v0.43.0 (Mehrfachauswahl): two more kinds for "Select" in Gear only (the item dialog has its own fields).
  const BULK_KINDS = [
    { key: 'area', label: 'Area' },
    { key: 'category', label: 'Category' },
  ];
  const title = $derived(item ? t('Assign "{name}"', { name: nameOf(item) }) : t([...KINDS, ...BULK_KINDS].find((k) => k.key === kind)?.label ?? ''));
  // Out of a building block: only the blocks one of the items is in.
  const inSets = $derived(sets.filter((s) => picked.some((i) => i.sets?.includes(s.key))));
  const options = $derived(
    kind === 'into' ? sets.map((s) => ({ key: s.key, name: s.name }))
    : kind === 'out' ? inSets.map((s) => ({ key: s.key, name: s.name }))
    : kind === 'bag' ? BAGS.map((b) => ({ key: b.key, name: t(b.name) }))
    : kind === 'template' ? templates.map((x) => ({ key: x.id, name: x.name }))
    : kind === 'area' ? DOMAINS.map((d) => ({ key: d.key, name: t(d.name) }))
    : kind === 'category' ? choosable().map((c) => ({ key: c.key, name: t(c.name) }))
    : trips.map((x) => ({ key: x.id, name: tripLabel(x) })),
  );
  function tripLabel(trip) {
    const date = trip.startDate ? new Date(`${trip.startDate}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' }) : t('No date set');
    return `${trip.title} · ${date}`;
  }
  // A sensible first choice: the current trip, the item's own bag, the newest own building block
  // (none yet: a new one), else the first option.
  $effect(() => {
    void kind;
    if (!$setsQ || !$tripsQ) return;
    if (options.some((o) => o.key === target) || target === '__new') return;
    target = kind === 'trip' && options.some((o) => o.key === current?.id) ? current.id : kind === 'bag' && item?.defaultBag ? item.defaultBag : kind === 'into' ? (sets.filter((x) => !x.builtIn).at(-1)?.key ?? '__new') : (options[0]?.key ?? '');
  });

  // AP11 (Noah 9a): where the item is now.
  const now = $derived.by(() => {
    if (!item) return '';
    const live = picked[0] ?? item;
    const a = assignmentOf(live, templates, current);
    const parts = [
      ...a.sets.map((k) => setName(sets, k)),
      ...a.templates.map((n) => t('Template "{name}"', { name: n })),
      ...(a.trip ? [t('Trip "{name}"', { name: current.title })] : []),
    ];
    return parts.length ? parts.join(' · ') : t('nothing yet');
  });

  $effect(() => {
    dialog.showModal();
  });

  const optionName = (key) => options.find((o) => o.key === key)?.name ?? key;
  async function apply(event) {
    event.preventDefault();
    if (busy) return;
    error = '';
    const list = $state.snapshot(ids);
    let res;
    let name;
    busy = true;
    try {
      if (kind === 'into' && target === '__new') {
        res = await assignSet(db, list, null, { newName });
        if (res.error) return (error = res.error === 'empty' ? t('Give the building block a name.') : t('There is already a building block "{name}".', { name: newName.trim() }));
        name = newName.trim();
      } else if (!target) {
        return (error = t('Choose where the items go.'));
      } else if (kind === 'into' || kind === 'out') {
        res = await assignSet(db, list, target, { out: kind === 'out' });
        name = optionName(target);
      } else if (kind === 'bag') {
        res = await assignBag(db, list, target);
        name = t(BAG[target] ?? target);
      } else if (kind === 'template') {
        res = await assignTemplate(db, list, target);
        name = optionName(target);
      } else if (kind === 'area') {
        res = await areaItems(db, list, target, areaOnly === 'only');
        name = t(domainName(target));
      } else if (kind === 'category') {
        res = await categoryItems(db, list, target);
        name = t(CATEGORY[target]?.name ?? target);
      } else {
        res = await assignTrip(db, list, target);
        name = (trips.find((x) => x.id === target) ?? {}).title ?? '';
      }
    } finally {
      busy = false;
    }
    const target2 = kind === 'out' ? t('out of {name}', { name }) : name;
    const text = kind === 'category' && res.n ? tn(res.n, '{n} item moved to {cat}. The IDs stay the same.', '{n} items moved to {cat}. The IDs stay the same.', { cat: name }) : res.n ? tn(res.n, 'Done: {n} item → {target}', 'Done: {n} items → {target}', { target: target2 }) : t('Nothing to change: already like that ({target}).', { target: target2 });
    newName = '';
    // A new building block is a change even when its items were all in it already.
    const snap = res.n || 'sets' in (res.snap ?? {}) ? res.snap ?? null : null;
    if (ondone) {
      ondone({ text, snap });
      dialog.close();
    } else done = { text, snap };
  }
  async function undo() {
    const snap = done?.snap;
    done = null;
    if (snap) await undoBulk(db, snap);
  }
</script>

<dialog use:backClose use:keepTyped={'assign:' + (item?.id ?? 'many')} class="sheet assign" bind:this={dialog} onclose={onclose} aria-labelledby="assign-h">
  <form onsubmit={apply} novalidate>
    <!-- v0.102.0 Design-Refresh P3 (M4): the title with a close button, the chosen items named below -->
    <div class="ah">
      <h2 id="assign-h" class="title">{title}</h2>
      <button type="button" class="x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>
    {#if item}
      <p class="now"><span class="lbl">{t('In:')}</span> {now}</p>
      <fieldset class="kinds">
        <legend class="lbl">{t('Assign to')}</legend>
        {#each KINDS as k (k.key)}
          <label class="cb"><input type="radio" name="assign-kind" value={k.key} bind:group={kind} /> {t(k.label)}</label>
        {/each}
      </fieldset>
    {:else}
      <p class="sub">{tn(ids.length, '{n} item selected', '{n} items selected')}{#if picked.length && picked.length <= 6}<span class="names">{namesList(picked.map((i) => nameOf(i)))}</span>{/if}</p>
    {/if}

    {#if kind === 'trip' && !options.length}
      <p class="empty">{t('No planned trip. Make one in Pack first.')}</p>
    {:else if kind === 'out' && !options.length}
      <p class="empty">{t('None of these items is in a building block.')}</p>
    {:else if kind === 'template' && !options.length}
      <p class="empty">{t('No templates yet. Save a trip as a template in Pack.')}</p>
    {:else}
      <div class="pick">
        <label class="lbl" for="assign-target">{kind === 'bag' ? t('Default bag') : kind === 'template' ? t('Template') : kind === 'trip' ? t('Trip') : kind === 'area' ? t('Area') : kind === 'category' ? t('Category') : t('Building block')}</label>
        <select id="assign-target" class="sel" bind:value={target}>
          {#each options as o (o.key)}<option value={o.key}>{o.name}</option>{/each}
          {#if kind === 'into'}<option value="__new">{t('New building block …')}</option>{/if}
        </select>
      </div>
      {#if kind === 'into' && target === '__new'}
        <div class="pick"><label class="lbl" for="assign-new">{t('Name of the new building block')}</label><input id="assign-new" class="inp" bind:value={newName} placeholder={t('e.g. Rain')} /></div>
      {/if}
      {#if kind === 'area'}
        <div class="pick"><Seg label={t('How|area')} value={areaOnly} options={[{ key: 'add', name: t('Also this area') }, { key: 'only', name: t('Only this area') }]} onchange={(k) => (areaOnly = k)} /></div>
      {/if}
      <p class="what"><Check size={16} aria-hidden="true" /><span>
        {#if kind === 'area'}{areaOnly === 'only' ? t('The items belong only to this area; their other areas go.') : t('The items keep their areas and get this one too.')}
        {:else if kind === 'category'}{t('The IDs stay the same, so trips, templates and bags keep them.')}
        {:else if kind === 'bag'}{t('Where the item goes on new trips. On a trip you can still move it.')}
        {:else if kind === 'template'}{t('Missing items go in, each in its usual bag. Nothing is added twice.')}
        {:else if kind === 'trip'}{t('Missing items go onto the trip in their usual bag. What is packed stays packed.')}
        {:else if kind === 'out'}{t('Only the building block changes; trips stay as they are.')}
        {:else}{t('Add the building block in Pack with one tap (Add material). Nothing is added twice.')}{/if}
      </span></p>
    {/if}
    <p class="err" role="alert">{error}</p>
    {#if done}
      <p class="ok" role="status"><span>{done.text}</span>{#if done.snap}<button type="button" class="btn sm" onclick={undo}>{t('Undo')}</button>{/if}</p>
    {/if}
    <div class="foot">
      <button type="button" class="btn" onclick={() => dialog.close()}>{done ? t('Close') : t('Cancel')}</button>
      <button type="submit" class="btn hi" disabled={busy || !options.length && !(kind === 'into')}>{t('Assign')}</button>
    </div>
  </form>
</dialog>

<style>
  .ah {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
  h2 {
    font-size: var(--fs-section); font-weight: 700;
    margin: 0 0 4px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .x {
    flex: none;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink);
    cursor: pointer;
  }
  .names {
    display: block;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .sub,
  .what,
  .empty {
    color: var(--ink-3);
    font-size: var(--fs-small);
    margin: 4px 0 10px;
  }
  /* v0.102.0 Design-Refresh P3 (M4): what happens, in a soft box with a check */
  .what {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 10px 12px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .what :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .now {
    margin: 0 0 12px;
    padding: 8px 12px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    overflow-wrap: break-word;
  }
  /* v0.102.0 Design-Refresh P3 (M4): «Assign to» as chips in one row; the round button stays for the keyboard */
  .kinds {
    border: 0;
    padding: 0;
    margin: 0 0 12px;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .kinds legend {
    margin-bottom: 6px;
  }
  .kinds .cb {
    position: relative;
    min-height: var(--tap);
    padding: 4px 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    font-size: var(--fs-small);
    font-weight: 500;
    cursor: pointer;
  }
  .kinds .cb input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
    margin: 0;
  }
  .kinds .cb:has(input:checked) {
    border-color: var(--ink);
    background: var(--ink);
    color: var(--paper);
    font-weight: 600;
  }
  .kinds .cb:has(input:focus-visible) {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
  .cb {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
  }
  .cb input {
    width: 20px;
    height: 20px;
    accent-color: var(--ink);
  }
  .pick {
    display: grid;
    gap: 4px;
    margin-bottom: 8px;
  }
  .pick .sel,
  .pick .inp {
    width: 100%;
    min-width: 0;
  }
  .err {
    color: var(--bad);
    min-height: 1.2em;
    font-size: var(--fs-small);
    margin: 0;
  }
  .ok {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 0 0 10px;
    overflow-wrap: break-word;
  }
  .ok span {
    flex: 1 1 160px;
  }
  .foot {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }
</style>
