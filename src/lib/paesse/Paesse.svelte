<script>
  import Lead from '../ui/Lead.svelte';
  /**
   * «Pässe» (Noah 03.11.2026 «E und F», Paket E, Idee 24; Noah «a» 29.12.2026, Runde 7): Touren › Rückblick › Pässe.
   * The passes of Neuland as yellow signs (name, height, day): the app finds them on your rides (sure up to 600 m from the top),
   * a pass the line only passed near waits under «please confirm», and you tick, change or remove every sign. One list, one number:
   * the same as «Alpine passes» on New ground, Today and the wall of collections (gefahren.js). The old list of 29 passes collected
   * by a tap moved into Neuland once (uebernahme.js).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { localDay } from '../localday.js';
  import { t, num, locale } from '../i18n.svelte.js';
  import { readRaw, computeFrom, saveState } from '../neuland/store.js';
  import { addItem, editItem, removeItem, restoreItem, tick, untick } from '../neuland/neuland.js';
  import { maybeOf } from '../neuland/vielleicht.js';
  import MaybeList from '../neuland/MaybeList.svelte';
  import { PASS_COLLECTION as CID, ridenList, ridenCount, highestRiden } from './gefahren.js';
  import { uebernehmePaesse } from './uebernahme.js';
  import Passschild from './Passschild.svelte';
  import Empty from '../ui/Empty.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { Plus, Pencil, Trash2, Mountain, ChevronRight } from '@lucide/svelte';

  const today = localDay();
  uebernehmePaesse(db).catch((err) => console.error(err)); // the old list of collected passes moves into Neuland once
  const rawQ = liveQuery(() => readRaw(db));
  let result = $state.raw(null);
  let failed = $state(false);
  $effect(() => {
    const raw = $rawQ;
    if (!raw) return;
    let live = true;
    computeFrom(raw, { today, only: [CID] })
      .then((r) => live && ((result = r), (failed = false)))
      .catch((err) => {
        console.error(err);
        if (live) failed = true;
      });
    return () => (live = false);
  });
  const st = $derived(result?.state ?? null);
  const part = $derived(result?.collections?.find((c) => c.id === CID) ?? null);
  const list = $derived(ridenList(result));
  const count = $derived(ridenCount(result));
  const top = $derived(highestRiden(list));
  const maybes = $derived(part && st ? maybeOf(part, result.tracks, st.nope[CID] ?? {}) : []); // 600 m to 1.2 km from the top: please confirm
  const dayText = (d) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const save = (next) => saveState(db, next);

  const yes = async (m) => {
    await save(tick(st, CID, m.id, m.day, m.tripId));
    offerDone(t('«{name}» is in your collection.', { name: m.item.name }));
  };
  const no = (m) => save(untick(st, CID, m.id, { found: true, day: today }));

  // the form: a new own pass (id null) or the change of a sign
  let form = $state(null); // { id, own, name, m, date }
  const open = (p = null) => (form = p ? { id: p.id, own: p.own, name: p.name, m: p.m ?? '', date: p.date } : { id: null, own: true, name: '', m: '', date: today });
  async function submit(e) {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return;
    let next = st;
    let id = form.id;
    if (id) {
      next = editItem(next, CID, id, { name, ...(form.own ? { alt: form.m } : {}) });
    } else {
      const r = addItem(next, CID, { name, alt: form.m });
      next = r.state;
      id = r.id;
    }
    if (form.date) next = tick(next, CID, id, form.date);
    await save(next);
    form = null;
  }
  async function drop(p) {
    const found = !p.own;
    const text = found ? t('The sign leaves your passes. New ground keeps it as «Not there» until you tick it again.') : t('The sign leaves your collection. A ride that crossed it may suggest it again.');
    if ((await askDelete({ title: t('Remove «{name}»?', { name: p.name }), text })) !== 'delete') return;
    const before = st;
    const item = part.items.find((i) => i.id === p.id);
    const index = (st.extra[CID] ?? []).findIndex((i) => i.id === p.id);
    const tk = st.ticks[CID]?.[p.id] ?? null;
    await deleteWithUndo({
      run: () => save(found ? untick(st, CID, p.id, { found: !!part.found[p.id], day: today }) : removeItem(st, CID, p.id)),
      undo: () => save(found ? before : restoreItem(before, CID, item, index < 0 ? Infinity : index, tk)),
      text: t('«{name}» removed.', { name: p.name }),
      name: p.name,
    });
    form = null;
  }
</script>

<div class="paesse" data-paesse>
  <p class="lead"><Lead text={t('The passes you rode over, as yellow signs with height and day: the same ones New ground finds on your rides. A pass the line only passed near waits for your word.')} /></p>

  {#if failed}
    <p class="quiet">{t('Could not be calculated. Open the page again.')}</p>
  {:else if !result}
    <p class="quiet">{t('Loading …')}</p>
  {:else}
    <MaybeList list={maybes} onyes={yes} onno={no} />

    <section aria-labelledby="pa-col" data-pass-collection>
      <div class="sh">
        <h2 id="pa-col">{t('Your passes')}{#if list.length}<span class="cnt num">{list.length}</span>{/if}</h2>
        <button type="button" class="btn" onclick={() => open()} data-pass-new><Plus size={16} aria-hidden="true" />{t('Add a pass')}</button>
      </div>
      {#if list.length}
        <p class="quiet">{[t('{name} {n} of {total}', { name: t('Alpine passes'), n: count.n, total: count.total }), top ? t('Highest: {name}, {m} m.', { name: top.name, m: num(top.m) }) : ''].filter(Boolean).join(' · ')}</p>
        <ul class="signs">
          {#each list as p (p.id)}
            <li data-pass={p.id}>
              <Passschild name={p.name} m={p.m} date={dayText(p.date)} />
              <div class="pa">
                <button type="button" class="btn" onclick={() => open(p)} aria-label={t('Change «{name}»', { name: p.name })} data-pass-edit><Pencil size={16} aria-hidden="true" />{t('Change')}</button>
                <button type="button" class="btn" onclick={() => drop(p)} aria-label={t('Remove «{name}»', { name: p.name })} data-pass-drop><Trash2 size={16} aria-hidden="true" /></button>
              </div>
            </li>
          {/each}
        </ul>
      {:else}
        <Empty icon={Mountain} title={t('No pass yet')} text={maybes.length ? t('Rides that came near a pass are listed above. Confirm the ones you rode.') : t('No ride of yours crossed a well-known pass yet. Add your own pass or ride over one.')} action={{ label: t('Add a pass'), onclick: () => open(), explain: t('Name, height and day of a pass you rode') }} />
      {/if}
    </section>

    {#if form}
      <form class="card form" onsubmit={submit} data-pass-form aria-label={form.id ? t('Change the pass') : t('Add a pass')}>
        <label for="pa-name">{t('Name')}</label>
        <input id="pa-name" bind:value={form.name} placeholder={t('e.g. Col du Test')} maxlength="60" required />
        {#if form.own}
          <label for="pa-m">{t('Height in m')}</label>
          <input id="pa-m" type="number" inputmode="numeric" min="0" max="6000" bind:value={form.m} />
        {/if}
        <label for="pa-date">{t('Day ridden')}</label>
        <input id="pa-date" type="date" bind:value={form.date} />
        <div class="fa">
          <button type="submit" class="btn hi">{t('Save')}</button>
          <button type="button" class="btn" onclick={() => (form = null)}>{t('Cancel')}</button>
        </div>
      </form>
    {/if}

    <p class="next" data-pass-next>{t('Next:')} <a href="#/neuland?c=passes">{t('New ground')}<ChevronRight size={14} aria-hidden="true" /></a> · <a href="#/heatmap">{t('Heatmap')}<ChevronRight size={14} aria-hidden="true" /></a> · <a href="#/debrief/sammlung">{t('Collection wall')}<ChevronRight size={14} aria-hidden="true" /></a></p>
  {/if}
</div>

<style>
  .paesse {
    display: grid;
    gap: var(--sp-4);
    max-width: 720px;
  }
  .lead,
  .quiet {
    margin: 0;
    color: var(--ink-2);
  }
  .quiet {
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .sh {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
    margin-bottom: 10px;
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-h3, 1.05rem) / 1.2 var(--font-body);
  }
  .cnt {
    margin-left: 8px;
    color: var(--ink-3);
    font-weight: 500;
  }
  .signs {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .pa,
  .fa {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .signs {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 170px), 1fr));
  }
  .signs li {
    display: grid;
    gap: 6px;
    align-content: start;
  }
  .form {
    display: grid;
    gap: 6px;
    padding: 14px 16px;
  }
  .form label {
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .form input {
    min-height: var(--tap);
    padding: 0 10px;
    border: 1px solid var(--card-line);
    border-radius: 8px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
  }
  .fa {
    margin-top: 6px;
  }
  .next {
    margin: 0;
    color: var(--ink-3);
  }
  .next a {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
</style>
