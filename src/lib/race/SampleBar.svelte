<script>
  /**
   * Paket U › Muster-Rennen (Noah «1-5 ok 6a 7b 8a»): the line on top of the sample race: everything is
   * made up, the pencil marks what you can change, the tour (6a), «Reset» and «Delete».
   */
  import { Pencil, RotateCcw, Trash2, Play } from '@lucide/svelte';
  import { db } from '../db.js';
  import { newTrip } from '../trips.js';
  import { putRace } from './store.js';
  import { makeSample, SAMPLE_ID } from './sample.js';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { startTour } from '../tour/run.js';
  import { localDay } from '../localday.js';
  import { t } from '../i18n.svelte.js';

  // at="top": one short line with the tour; at="end": Reset and Delete, after the content (Content first, Noah «1-5a» 18.12.2026 «7»)
  let { stored, at = 'top' } = $props();
  async function snapshot() {
    return { trip: await db.trips.get(SAMPLE_ID), race: structuredClone($state.snapshot(stored)), shots: (await db.photos.where('tripId').equals(SAMPLE_ID).toArray()).filter((p) => p.sample) };
  }
  async function restore(b) {
    if (b.trip) await db.trips.put(b.trip);
    await putRace(SAMPLE_ID, b.race);
    if (b.shots?.length) await db.photos.bulkPut(b.shots);
  }
  async function reset() {
    const before = await snapshot();
    await deleteWithUndo({ run: () => makeSample({ db, newTrip, putRace, today: localDay(), title: t('Sample race 1000'), tr: t }), undo: () => restore(before), text: t('The sample race is as new again.'), name: t('Sample race 1000') });
  }
  async function remove() {
    if ((await askDelete({ title: t('Delete the sample race?'), text: t('Your own races stay. You can make the sample again under Trips › Races.') })) !== 'delete') return;
    const before = await snapshot();
    await deleteWithUndo({
      run: async () => {
        location.hash = '#/race';
        await db.trips.delete(SAMPLE_ID);
        await putRace(SAMPLE_ID, null);
        await (await import('./samplebags.js')).dropSampleBags(db);
      },
      undo: () => restore(before),
      text: t('Sample race deleted.'),
      name: t('Sample race 1000'),
    });
  }
</script>

{#if at === 'top'}
  <div class="rc-sample" data-race-sample>
    <p><b>{t('Sample race')}</b>: {t('every place and number is made up, to try things out.')} <Pencil size={14} aria-hidden="true" /> {t('The pencil marks what you can change.')}</p>
    <button type="button" class="btn sm hi" onclick={() => startTour('race')} data-sample-tour><Play size={16} aria-hidden="true" />{t('Show me around')}</button>
  </div>
{:else}
  <div class="rc-sample-end" data-race-sample-end>
    <p class="rc-note">{t('Change anything: Reset makes it new again.')}</p>
    <div class="rc-acts">
      <button type="button" class="btn sm" onclick={reset} data-sample-reset><RotateCcw size={16} aria-hidden="true" />{t('Reset the sample')}</button>
      <button type="button" class="btn sm del" onclick={remove} data-sample-delete><Trash2 size={16} aria-hidden="true" />{t('Delete the sample')}</button>
    </div>
  </div>
{/if}

<style>
  .rc-sample {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    padding: 10px 14px;
    border-radius: var(--r-3);
    background: var(--hi-soft);
    border: 2px solid var(--hi);
  }
  .rc-sample p {
    flex: 1 1 16rem;
    margin: 0;
  }
  .rc-sample-end {
    display: grid;
    gap: 6px;
    margin-top: 1rem;
    padding: 12px 14px;
    border-radius: var(--r-3);
    background: var(--hi-soft);
  }
  .rc-sample-end p {
    margin: 0;
  }
</style>
