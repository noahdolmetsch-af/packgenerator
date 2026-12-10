<script>
  /**
   * «Welches Velo, wie viele Kilometer?» (Noah 07.12.2026 «1-5a», 10.12.2026 «1-7 alle umsetzen»): the optional last row of the card on
   * «Geschafft» for a ride ticked by hand. Pick a bike, type the km, «Set»: one entry in the ride ledger (rules: velokm.js, database:
   * velokmdb.js). Skipping costs nothing; «Take back» removes the entry again. Only shows when there is a bike.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { t, num } from '../i18n.svelte.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { parseKm, firstBike, MAX_KM } from './velokm.js';
  import { bookTickKm, removeTickKm, restoreTickKm, LAST_BIKE_KEY } from './velokmdb.js';

  let { entry } = $props();
  const bikesQ = liveQuery(async () => (await db.bikes.toArray()).filter((b) => b.name).sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '')));
  const lastQ = liveQuery(async () => (await db.meta.get(LAST_BIKE_KEY))?.value ?? null);
  const bikes = $derived($bikesQ ?? []);
  const book = liveQuery(async () => (await db.kmBook.where('date').equals(entry.day).filter((k) => k.tickId === entry.id).first()) ?? null);
  const booked = $derived($book);

  let pick = $state(null);
  let draft = $state('');
  let bad = $state(false);
  const chosen = $derived(pick ?? firstBike(bikes, $lastQ));
  const bikeName = (id) => bikes.find((b) => b.id === id)?.name ?? '';

  async function save() {
    const km = parseKm(draft);
    bad = km == null;
    if (bad || !chosen) return;
    await bookTickKm(db, { entry, bikeId: chosen, km, name: '' });
    draft = '';
  }
  async function takeBack() {
    const gone = await removeTickKm(db, entry.id);
    if (gone.length) offerDone(t('The {km} km are taken back.', { km: num(gone[0].km) }), () => restoreTickKm(db, entry.id, gone));
  }
</script>

{#if bikes.length}
  <div class="vk" data-geschafft-km>
    {#if booked}
      <span class="cl">{t('Which bike, how many km? (optional)')}</span>
      <span class="done" data-geschafft-km-done>{t('{km} km on {bike} are in the ride ledger.', { km: num(booked.km), bike: bikeName(booked.bikeId) || t('your bike') })}</span>
      <button type="button" class="set" onclick={takeBack} data-geschafft-km-undo>{t('Take back|km')}</button>
    {:else}
      <span class="cl" id="vk-l">{t('Which bike, how many km? (optional)')}</span>
      <div class="bk" role="group" aria-labelledby="vk-l">
        {#each bikes as b (b.id)}
          <button type="button" class="chip" class:on={chosen === b.id} aria-pressed={chosen === b.id} data-km-bike={b.id} onclick={() => (pick = chosen === b.id ? null : b.id)}>{b.name}</button>
        {/each}
      </div>
      <div class="own">
        <label for="vk-km">{t('Kilometers')}</label>
        <input id="vk-km" type="text" inputmode="decimal" autocomplete="off" maxlength="7" placeholder={t('e.g. 32')} bind:value={draft} oninput={() => (bad = false)} aria-invalid={bad} onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), save())} data-km-input />
        <span class="u">{t('km|unit')}</span>
        <button type="button" class="set" onclick={save} disabled={!chosen} data-km-set>{t('Set|min')}</button>
        <small class:bad data-km-hint>{bad ? t('Kilometers from 0.1 to {max}.', { max: MAX_KM }) : ''}</small>
      </div>
    {/if}
  </div>
{/if}

<style>
  .vk { display: flex; flex-direction: column; gap: 8px; }
  .cl { flex: none; color: var(--ink-2); font-size: var(--fs-small); font-weight: 600; }
  .bk { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip { min-height: var(--tap); padding: 0 16px; border: 1px solid var(--line); border-radius: 99px; background: var(--paper); color: var(--ink); font: 600 var(--fs-small) var(--font-body); cursor: pointer; }
  .chip.on { border-color: var(--ink); background: var(--ink); color: var(--paper); }
  .own { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  label { flex: none; min-width: 5.5em; color: var(--ink-2); font-size: var(--fs-small); font-weight: 600; }
  input { width: 6em; min-height: var(--tap); padding: 0 12px; border: 1px solid var(--line); border-radius: 12px; background: var(--paper); color: var(--ink); font: 600 var(--fs-small) var(--font-body); }
  input[aria-invalid='true'] { border-color: var(--bad); }
  .u { color: var(--ink-2); font-size: var(--fs-small); }
  .set { min-height: var(--tap); padding: 0 16px; border: 1px solid var(--line); border-radius: 99px; background: var(--paper); color: var(--ink); font: 600 var(--fs-small) var(--font-body); cursor: pointer; }
  .set:disabled { opacity: 0.5; cursor: default; }
  .done { color: var(--ink); font-size: var(--fs-small); }
  small { flex-basis: 100%; min-height: 1em; color: var(--ink-2); font-size: var(--fs-small); }
  small.bad { color: var(--bad); }
</style>
