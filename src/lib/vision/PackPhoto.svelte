<script>
  import KlappZeile from '../ui/KlappZeile.svelte';
  /**
   * Paket L2 «Packliste per Foto» (Noah 19.10.2026 «1 a und b möglich mit umschalten des modus 2a 5a und b»):
   * lay the gear out, take one photo, and the app
   *   - «Abhaken»: ticks what it recognises on the packing list of a trip (the person confirms), or
   *   - «Neu erfassen»: suggests new items for the gear.
   * A thing it does not know: «Was ist das?»; the answer is remembered on this device.
   * Recognition happens on the device (offline after the first download, the photo stays here).
   * Everything is a suggestion: each row can be deselected, and Undo takes it back.
   */
  import { tick as nextFrame } from 'svelte';
  import { Camera, ImagePlus, Undo2, Brain } from '@lucide/svelte';
  import Seg from '../ui/Seg.svelte';
  import Empty from '../ui/Empty.svelte';
  import { addDays } from '../agenda.js';
  import { db } from '../db.js';
  import { newItem } from '../gearimport.js';
  import { nextTrip } from '../debrief.js';
  import { localDay } from '../localday.js';
  import { kurzdatum } from '../kurzdatum.js';
  import { saveFailed } from '../ui/ask.js';
  import * as engine from './engine.js';
  import { photoCanvas, lookAt } from './picture.js';
  import { matchTick, matchNew } from './recognize.js';
  import { loadPrefs, savePrefs, loadKnown, remember, forget } from './store.js';
  import { t, tn } from '../i18n.svelte.js';
  import '../tools/tools.css';

  let prefs = $state({ mode: 'tick' });
  loadPrefs().then((p) => (prefs = p));

  let trips = $state([]);
  let items = $state([]);
  let known = $state([]);
  let tripId = $state('');
  async function load() {
    const [ts, its, kn] = await Promise.all([db.trips.toArray(), db.items.toArray(), loadKnown()]);
    trips = ts.filter((x) => x.entries?.length && !x.idea).sort((a, b) => String(b.startDate ?? '').localeCompare(String(a.startDate ?? '')));
    items = its;
    known = kn;
    if (!tripId) {
      const want = /[?&]trip=([^&]+)/.exec(location.hash)?.[1];
      tripId = (want && trips.find((x) => x.id === decodeURIComponent(want))?.id) || nextTrip(trips, localDay())?.id || trips[0]?.id || '';
    }
  }
  load().catch(() => {});
  const trip = $derived(trips.find((x) => x.id === tripId) ?? null);

  // «Packliste per Foto verbessern» F4 (Noah 29.12.2026): upcoming and running trips first (the nearest on top), earlier trips as their own group
  const isEarlier = (x) => !!x.startDate && addDays(x.startDate, Math.max(1, Number(x.days) || 1) - 1) < localDay();
  const upTrips = $derived(trips.filter((x) => !isEarlier(x)).sort((a, b) => String(a.startDate ?? '9999').localeCompare(String(b.startDate ?? '9999'))));
  const pastTrips = $derived(trips.filter(isEarlier));

  // the recognition is downloaded once; afterwards the 30 MB hint is not needed any more (F2)
  const READY_KEY = 'pp.ready';
  const readyBefore = () => {
    try {
      return localStorage.getItem(READY_KEY) === '1';
    } catch {
      return false;
    }
  };
  let ready = $state(readyBefore());

  let canvas = $state(null); // the photo
  let shown = $state(); // the <canvas> on the page
  let regions = $state(null);
  let result = $state(null); // { tick, packed, other, ask } | { have, add, ask }
  let step = $state(''); // '' | 'loading' | 'looking'
  let error = $state('');
  let picked = $state({}); // key → true/false (rows to apply)
  let names = $state({}); // new mode: key → name
  let done = $state(null); // { text, undo }
  let camIn = $state();
  let galIn = $state();
  let photoBox = $state(); // the photo with its frame: brought into view after a photo (F1)
  let said = $state(''); // what the screen reader hears when the recognition is done (F1)

  const setMode = (m) => {
    prefs.mode = m;
    savePrefs({ mode: m });
    redo();
  };
  async function pick(e) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    error = '';
    done = null;
    result = null;
    regions = null;
    try {
      canvas = await photoCanvas(file);
    } catch {
      error = t('This picture could not be opened. Try a JPG or PNG photo.');
      return;
    }
    run();
  }

  // the photo on the page, with a numbered frame around each thing found
  $effect(() => {
    if (!shown || !canvas) return;
    shown.width = canvas.width;
    shown.height = canvas.height;
    const g = shown.getContext('2d');
    g.drawImage(canvas, 0, 0);
    const marks = rows().filter((r) => r.region?.box);
    g.lineWidth = Math.max(3, canvas.width / 250);
    g.font = `600 ${Math.max(18, canvas.width / 40)}px system-ui, sans-serif`;
    marks.forEach((r, i) => {
      const b = r.region.box;
      g.strokeStyle = r.ask ? '#b4541a' : '#2f6b52';
      g.strokeRect(b.x, b.y, b.w, b.h);
      g.fillStyle = g.strokeStyle;
      const label = String(i + 1);
      const w = g.measureText(label).width + 12;
      g.fillRect(b.x, b.y, w, Math.max(26, canvas.width / 32));
      g.fillStyle = '#fff';
      g.fillText(label, b.x + 6, b.y + Math.max(20, canvas.width / 42));
    });
  });

  async function run() {
    if (!canvas) return;
    error = '';
    step = 'loading';
    try {
      await engine.preparePack();
      if (!ready) {
        ready = true;
        try {
          localStorage.setItem(READY_KEY, '1');
        } catch {
          /* the hint just stays */
        }
      }
      step = 'looking';
      regions = await lookAt(canvas);
      group();
      tellResult();
    } catch (err) {
      console.warn(err);
      error = navigator.onLine === false ? t('The recognition must be downloaded once. Connect to the internet and try again.') : t('The recognition did not start on this device. Try again.');
    } finally {
      step = '';
    }
  }

  // F1: say what was found and bring the photo with the list below it to the top of the screen (on a phone the list is under the photo)
  async function tellResult() {
    const n = prefs.mode === 'tick' ? result?.tick?.length ?? 0 : result?.add?.length ?? 0;
    const q = result?.ask?.length ?? 0;
    const found = prefs.mode === 'tick' ? tn(n, '{n} thing recognised on your list.', '{n} things recognised on your list.') : tn(n, '{n} new thing found.', '{n} new things found.');
    said = q ? `${found} ${tn(q, '{n} thing to ask about.', '{n} things to ask about.')}` : found;
    await nextFrame();
    if (matchMedia('(min-width: 1100px)').matches) return; // two columns: everything is in view
    photoBox?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function group() {
    if (!regions) return;
    result = prefs.mode === 'tick' ? matchTick(regions, trip?.entries ?? [], items, known) : matchNew(regions, items, known);
    preselect();
  }
  function redo() {
    done = null;
    if (regions) group();
  }
  function preselect() {
    const p = {};
    const n = {};
    if (result?.tick) for (const r of result.tick) p[r.itemId] = true;
    if (result?.add) result.add.forEach((r, i) => ((p[`n${i}`] = true), (n[`n${i}`] = r.name || t(r.nameKey))));
    picked = p;
    names = n;
  }

  /* ---------- «Was ist das?» ---------- */
  let answers = $state({}); // ask index → { itemId, name }
  // F4: only what is still open and not already found on this photo, in alphabetical order
  const openList = $derived(
    items
      .filter((it) => (trip?.entries ?? []).some((e) => e.itemId === it.id && !e.packed) && !(result?.tick ?? []).some((r) => r.itemId === it.id))
      .sort((a, b) => String(a.name).localeCompare(String(b.name), 'de')),
  );
  async function teachOne(i) {
    const r = result.ask[i];
    const a = answers[i] ?? {};
    const itemId = a.itemId || null;
    const name = itemId ? items.find((x) => x.id === itemId)?.name ?? '' : String(a.name ?? '').trim();
    if (!itemId && !name) return;
    known = await remember({ emb: r.emb, itemId, name, label: r.label });
    answers = {};
    group();
  }
  function skipOne(i) {
    regions = regions.map((r) => (r === result.ask[i] ? { ...r, ask: false } : r));
    answers = {};
    group();
  }
  async function forgetOne(id) {
    known = await forget(id);
    group();
  }

  /* ---------- apply ---------- */
  async function applyTick() {
    const ids = result.tick.filter((r) => picked[r.itemId]).map((r) => r.itemId);
    if (!ids.length || !trip) return;
    try {
      const cur = await db.trips.get(trip.id);
      const was = Object.fromEntries(cur.entries.map((e) => [e.itemId, !!e.packed]));
      await db.trips.update(trip.id, { entries: cur.entries.map((e) => (ids.includes(e.itemId) ? { ...e, packed: true } : e)) });
      const id = trip.id;
      const left = cur.entries.filter((e) => !e.packed && !ids.includes(e.itemId)).length;
      done = {
        text: tn(ids.length, '{n} item ticked on «{trip}».', '{n} items ticked on «{trip}».', { trip: trip.title }),
        // F5 (Fertig-Regel 5): what is left and the way back to the list
        rest: left ? t('Still {open} of {total} open.', { open: left, total: cur.entries.length }) : t('Everything on the list is ticked.'),
        list: `#/pack?trip=${encodeURIComponent(id)}`,
        undo: async () => {
          const now = await db.trips.get(id);
          await db.trips.update(id, { entries: now.entries.map((e) => (ids.includes(e.itemId) ? { ...e, packed: was[e.itemId] ?? false } : e)) });
          done = null;
          await load();
          group();
        },
      };
      await load();
      group();
    } catch (err) {
      error = saveFailed(err);
    }
  }
  async function applyNew() {
    const rows = result.add.map((r, i) => ({ ...r, key: `n${i}` })).filter((r) => picked[r.key] && String(names[r.key] ?? '').trim());
    if (!rows.length) return;
    try {
      const all = await db.items.toArray();
      const made = [];
      for (const r of rows) {
        const it = { ...newItem({ name: String(names[r.key]).trim() }, all), sources: `photo ${localDay()}` };
        all.push(it);
        made.push(it);
      }
      await db.items.bulkAdd(made);
      // what was taught by name now has its item
      for (const it of made) {
        const r = rows.find((x) => String(names[x.key]).trim() === it.name);
        if (r?.region?.emb) known = await remember({ emb: r.region.emb, itemId: it.id, name: it.name, label: r.region.label });
      }
      done = {
        text: tn(made.length, '{n} item added to your gear.', '{n} items added to your gear.'),
        undo: async () => {
          await db.items.bulkDelete(made.map((x) => x.id));
          done = null;
          await load();
          group();
        },
        link: made.length === 1 ? `#/gear?item=${encodeURIComponent(made[0].id)}` : '#/gear',
      };
      await load();
      group();
    } catch (err) {
      error = saveFailed(err);
    }
  }

  function rows() {
    if (!result) return [];
    const main = prefs.mode === 'tick' ? result.tick ?? [] : result.add ?? [];
    return [...main.map((r) => ({ region: r.region })), ...(result.ask ?? []).map((r) => ({ region: r, ask: true }))];
  }
  const nTick = $derived(result?.tick ? result.tick.filter((r) => picked[r.itemId]).length : 0);
  const nAdd = $derived(result?.add ? result.add.filter((r, i) => picked[`n${i}`] && String(names[`n${i}`] ?? '').trim()).length : 0);
  const markOf = (r) => (r?.region ? rows().findIndex((x) => x.region === r.region) + 1 : 0);
</script>

<section class="tool-card pp" class:pp-wide={!!canvas} data-mode={prefs.mode}>
  <!-- F1 (Noah 29.12.2026): on a wide screen the photo stands on the left and what was found on the right; on a phone the list follows the photo and the page brings both into view -->
  <div class="pp-cols">
    <div class="pp-left">
      <Seg label={t('What should the photo do?')} value={prefs.mode} onchange={setMode} options={[{ key: 'tick', name: t('Tick off') }, { key: 'new', name: t('Add new') }]} />

      {#if prefs.mode === 'tick'}
        {#if trips.length}
          <label class="tool-field"><span>{t('Packing list of')}</span>
            <select class="tool-input" bind:value={tripId} onchange={redo} data-pp-trip>
              {#if upTrips.length && pastTrips.length}
                <optgroup label={t('Upcoming trips')}>{#each upTrips as x (x.id)}{@render tripOption(x)}{/each}</optgroup>
                <optgroup label={t('Earlier trips')}>{#each pastTrips as x (x.id)}{@render tripOption(x)}{/each}</optgroup>
              {:else}
                {#each trips as x (x.id)}{@render tripOption(x)}{/each}
              {/if}
            </select>
          </label>
        {:else}
          <Empty size="klein" text={t('No trip with a packing list yet. Make a trip first, or use «Add new».')} action={{ label: t('New trip'), href: '#/pack?new' }} />
        {/if}
      {/if}

      <div class="tool-row">
        <button type="button" class="btn" class:hi={prefs.mode !== 'tick' || trips.length > 0} onclick={() => camIn.click()} disabled={step === 'loading' || step === 'looking'}><Camera size={16} aria-hidden="true" />{t('Take photo')}</button>
        <button type="button" class="btn" onclick={() => galIn.click()} disabled={step === 'loading' || step === 'looking'}><ImagePlus size={16} aria-hidden="true" />{t('From gallery')}</button>
        <input bind:this={camIn} type="file" accept="image/*" capture="environment" hidden onchange={pick} data-pp-camera />
        <input bind:this={galIn} type="file" accept="image/*" hidden onchange={pick} data-pp-file />
      </div>
      <!-- F2: the 30 MB hint only until the recognition has been downloaded once -->
      <p class="tool-muted">{ready ? t('Private and offline: the photo stays on this device.') : t('Private and offline. The first time the app downloads the recognition once (about 30 MB, best on Wi-Fi).')}</p>

      {#if step === 'loading'}<p class="tool-status" role="status">{t('Loading the recognition … (the first time takes a moment)')}</p>{/if}
      {#if step === 'looking'}<p class="tool-status" role="status">{t('Looking at the photo …')}</p>{/if}
      {#if error}
        <div class="tool-row">
          <p class="tool-status err" role="alert">{error}</p>
          <!-- R2: a way to try again without choosing the photo anew -->
          {#if canvas && step === ''}<button type="button" class="btn sm" onclick={run} data-pp-retry>{t('Try again')}</button>{/if}
        </div>
      {/if}

      {#if canvas}<div class="pp-photobox" bind:this={photoBox}><canvas class="pp-photo" bind:this={shown} aria-label={t('Your photo with the things found')}></canvas></div>{/if}
    </div>

    {#if canvas && (done || result)}
      <div class="pp-res">
        {#if done}
          <div class="pp-doneblock">
            <p class="tool-status pp-done" role="status">{done.text}
              <button type="button" class="pp-link" onclick={done.undo}><Undo2 size={14} aria-hidden="true" />{t('Undo')}</button>
              {#if done.link}<a href={done.link}>{t('Show in gear')}</a>{/if}
            </p>
            {#if done.rest}<p class="tool-muted pp-rest">{done.rest} <a class="pp-link" href={done.list} data-pp-tolist>{t('To the packing list')}</a></p>{/if}
          </div>
        {/if}

        {#if result}
          {#if prefs.mode === 'tick'}
            {#if result.tick.length}
              <h3 class="pp-h">{t('Recognised on your list')}</h3>
              <ul class="tool-list pp-list">
                {#each result.tick as r (r.itemId)}
                  <li data-pp-row={r.itemId}>
                    <label class="pp-pick"><input type="checkbox" bind:checked={picked[r.itemId]} />
                      {#if r.region?.thumb}<img src={r.region.thumb} alt="" />{/if}
                      {#if markOf(r)}<span class="pp-n">{markOf(r)}</span>{/if}
                      <span class="pp-name">{r.name}<small>{r.by === 'learned' ? t('remembered') : t('from the photo')}</small></span>
                    </label>
                  </li>
                {/each}
              </ul>
              <div><button type="button" class="btn hi" disabled={!nTick} onclick={applyTick} data-pp-apply>{tn(nTick, 'Tick {n} item', 'Tick {n} items')}</button></div>
            {:else if !result.ask.length}
              <p class="tool-status">{t('Nothing of the open list recognised. Try more light, or the things further apart.')}</p>
            {/if}
            {#if result.packed.length}<p class="tool-muted">{t('Already ticked: {names}', { names: result.packed.join(', ') })}</p>{/if}
            {#if result.other.length}<p class="tool-muted">{t('Also on the photo, not on this list: {names}', { names: result.other.join(', ') })}</p>{/if}
          {:else}
            {#if result.add.length}
              <h3 class="pp-h">{t('New for your gear')}</h3>
              <ul class="tool-list pp-list">
                {#each result.add as r, i (i)}
                  <li data-pp-new={i}>
                    <!-- R1: the whole left part (tick box, picture, number) is one tap area -->
                    <label class="pp-pick pp-pick-new"><input type="checkbox" bind:checked={picked[`n${i}`]} aria-label={t('Add «{name}»', { name: names[`n${i}`] ?? '' })} />
                      {#if r.region?.thumb}<img src={r.region.thumb} alt="" />{/if}
                      {#if markOf(r)}<span class="pp-n">{markOf(r)}</span>{/if}
                    </label>
                    <input class="tool-input" bind:value={names[`n${i}`]} aria-label={t('Name|item')} />
                  </li>
                {/each}
              </ul>
              <div><button type="button" class="btn hi" disabled={!nAdd} onclick={applyNew} data-pp-add>{tn(nAdd, 'Add {n} item to gear', 'Add {n} items to gear')}</button></div>
            {:else if !result.ask.length}
              <p class="tool-status">{t('Nothing new recognised.')}</p>
            {/if}
            {#if result.have.length}<p class="tool-muted">{t('Already in your gear: {names}', { names: result.have.map((x) => x.name).join(', ') })}</p>{/if}
          {/if}

          {#if result.ask.length}
            <h3 class="pp-h">{t('What is this?')}</h3>
            <p class="tool-muted">{t('Tell the app once; it remembers it on this device and finds it again next time.')}</p>
            <ul class="tool-list pp-list">
              {#each result.ask as r, i (r)}
                {@const a = answers[i] ?? {}}
                <li class="pp-ask" data-pp-ask={i}>
                  {#if r.thumb}<img src={r.thumb} alt="" />{/if}
                  <span class="pp-n ask">{markOf({ region: r })}</span>
                  <div class="pp-askf">
                    {#if prefs.mode === 'tick' && openList.length}
                      <select class="tool-input" value={a.itemId ?? ''} onchange={(e) => (answers = { ...answers, [i]: { ...a, itemId: e.currentTarget.value } })} aria-label={t('Item on your list')}>
                        <option value="">{t('Choose from the list …')}</option>
                        {#each openList as it (it.id)}<option value={it.id}>{it.name}</option>{/each}
                      </select>
                    {/if}
                    {#if !a.itemId}<input class="tool-input" placeholder={t('or type a name')} value={a.name ?? ''} oninput={(e) => (answers = { ...answers, [i]: { ...a, name: e.currentTarget.value } })} aria-label={t('Name|item')} />{/if}
                    <div class="tool-row">
                      <button type="button" class="btn sm" disabled={!a.itemId && !String(a.name ?? '').trim()} onclick={() => teachOne(i)} data-pp-teach>{t('Remember')}</button>
                      <button type="button" class="btn sm" onclick={() => skipOne(i)}>{t('Leave out')}</button>
                    </div>
                  </div>
                </li>
              {/each}
            </ul>
          {/if}
        {/if}
      </div>
    {/if}
  </div>

  <!-- what the screen reader hears when the recognition is done (F1) -->
  <p class="sr" role="status" aria-live="polite">{said}</p>

  {#if known.length}
    <details class="pp-known">
      <KlappZeile><Brain size={16} aria-hidden="true" /> {tn(known.length, '{n} thing remembered on this device', '{n} things remembered on this device')}</KlappZeile>
      <ul class="tool-list">
        {#each known as k (k.id)}
          <li><span class="pp-name">{k.itemId ? items.find((x) => x.id === k.itemId)?.name ?? k.name : k.name}</span><button type="button" class="pp-link" onclick={() => forgetOne(k.id)}>{t('Forget')}</button></li>
        {/each}
      </ul>
      <p class="tool-muted">{t('Only on this device; not in a backup or the sync.')}</p>
    </details>
  {/if}
</section>

{#snippet tripOption(x)}<option value={x.id}>{x.title}{x.startDate ? ` · ${kurzdatum(x.startDate)}` : ''}</option>{/snippet}

<style>
  .pp {
    max-width: var(--w-text);
  }
  .pp-cols,
  .pp-left,
  .pp-res {
    display: grid;
    gap: var(--sp-3);
    min-width: 0;
    align-content: start;
  }
  .pp-photobox {
    scroll-margin-top: 128px;
  }
  /* F1: with a photo on a wide screen the card uses the width: photo left, result right */
  @media (min-width: 1100px) {
    .pp-wide {
      max-width: none;
    }
    .pp-wide .pp-cols {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--sp-6);
      align-items: start;
    }
  }
  .pp-rest {
    margin: 0;
  }
  .pp-photo {
    width: 100%;
    max-height: 60vh;
    object-fit: contain;
    border-radius: var(--radius-card);
    background: var(--paper-2);
  }
  .pp-h {
    margin: var(--sp-2) 0 0;
    font-size: var(--fs-body);
  }
  .pp-list img {
    width: 44px;
    height: 44px;
    object-fit: cover;
    border-radius: 8px;
    flex: none;
  }
  .pp-pick {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    flex: 1;
    min-width: 0;
    min-height: var(--tap);
  }
  .pp-pick-new {
    flex: none;
  }
  .pp-list li > .tool-input {
    flex: 1;
    min-width: 0;
  }
  .pp-name {
    display: grid;
    min-width: 0;
    flex: 1;
    overflow-wrap: break-word;
  }
  .pp-name small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .pp-n {
    display: inline-grid;
    place-items: center;
    min-width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--ok);
    color: var(--paper);
    font-size: var(--fs-small);
    font-weight: 600;
    flex: none;
  }
  .pp-n.ask {
    background: var(--warn);
  }
  .pp-ask {
    align-items: flex-start !important;
  }
  .pp-askf {
    display: grid;
    gap: var(--sp-2);
    flex: 1;
    min-width: 0;
  }
  .pp-done {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2);
  }
  .pp-link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 0 4px;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  input[type='checkbox'] {
    width: 22px;
    height: 22px;
    flex: none;
  }
</style>
