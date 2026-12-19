<script>
  /**
   * «Home station» picker (Klicktest A4, Noah 18.12.2026): the field and the «nearest station» tap of the timetable of the tour suggestions,
   * usable where the timetable is asked for (Ski tours › Plan the tour). It writes the same setting HEIM_KEY (`vs.heimbahnhof`), so one choice serves
   * both timetables. Only the typed text is sent; the home place only on a tap, rounded to about 100 m (like vorschlaege/Fahrplan.svelte).
   * Props: oncancel (a button «Cancel» when given), onchosen (called with the name).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { t, num } from '../i18n.svelte.js';
  import { HEIM_KEY, stationsUrl, parseStations, nearUrl, parseNear } from './fahrplan.js';

  let { oncancel = null, onchosen = null } = $props();

  const placeQ = liveQuery(async () => (await db.settings.get('homePlace'))?.value ?? null);
  const place = $derived($placeQ && Number.isFinite(Number($placeQ.lat)) && Number.isFinite(Number($placeQ.lon)) ? $placeQ : null);
  let q = $state('');
  let found = $state([]);
  let searching = $state(false);
  let timer;
  function typed() {
    clearTimeout(timer);
    found = [];
    if (q.trim().length < 2) return;
    timer = setTimeout(async () => {
      searching = true;
      try {
        const res = await fetch(stationsUrl(q.trim()));
        found = res.ok ? parseStations(await res.json()) : [];
      } catch {
        found = [];
      }
      searching = false;
    }, 350);
  }
  let near = $state([]);
  let nearState = $state('idle');
  async function findNear() {
    if (!place) return;
    nearState = 'loading';
    try {
      const res = await fetch(nearUrl(place.lat, place.lon));
      near = res.ok ? parseNear(await res.json()) : [];
      nearState = near.length ? 'ok' : 'none';
    } catch {
      near = [];
      nearState = 'error';
    }
  }
  async function choose(name) {
    await db.settings.put({ key: HEIM_KEY, value: { name } });
    q = '';
    found = [];
    near = [];
    nearState = 'idle';
    onchosen?.(name);
  }
</script>

<div class="hw" data-home-pick>
  {#if place}
    <button type="button" class="btn hi" onclick={findNear} disabled={nearState === 'loading'} data-home-near>{t('Find the nearest station to my home place')}</button>
    <p class="note">{t('Tapping sends your home place, rounded to about 100 m, to the public timetable. Nothing else leaves the app.')}</p>
    {#if nearState === 'loading'}<p class="note" role="status">{t('Searching …')}</p>{/if}
    {#if nearState === 'none'}<p class="note">{t('No station found near your home place. Type a name below.')}</p>{/if}
    {#if nearState === 'error'}<p class="note">{t('The timetable did not answer.')}</p>{/if}
    {#if near.length}
      <ul class="found">
        {#each near as n (n.name)}<li><button type="button" class="btn" onclick={() => choose(n.name)} data-home-near-pick>{n.name}{n.m !== null ? ` · ${t('{m} m away', { m: num(n.m) })}` : ''}</button></li>{/each}
      </ul>
    {/if}
  {/if}
  <label class="lab" for="hw-home">{t('Your home station')}</label>
  <input id="hw-home" class="inp" type="text" autocomplete="off" placeholder={t('e.g. Winterthur')} bind:value={q} oninput={typed} data-home-input />
  {#if searching}<p class="note" role="status">{t('Searching …')}</p>{/if}
  {#if found.length}
    <ul class="found" data-home-found>
      {#each found as n (n)}<li><button type="button" class="btn" onclick={() => choose(n)} data-home-pick-name>{n}</button></li>{/each}
    </ul>
  {/if}
  {#if oncancel}<button type="button" class="btn" onclick={oncancel}>{t('Cancel')}</button>{/if}
</div>

<style>
  .hw { display: grid; gap: var(--sp-2); }
  .hw .btn { justify-self: start; }
  .note { margin: 0; font-size: var(--fs-small); color: var(--ink-2); overflow-wrap: break-word; }
  .lab { font-size: var(--fs-label); font-weight: 600; }
  .found { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--sp-1); }
  .found .btn { min-height: var(--tap); }
</style>
