<script module>
  // «Das sind Beispiele» (Noah «5a» 01.01.2027, Erster Start Runde 2): as long as the made-up things of the first start are in, one calm band stands
  // at the top of Heute: what they are, the example tour with its countdown (a tap opens it) and «Remove ›» (asks, then offers Undo). It goes by itself once
  // the examples are gone. A fixed block (FIXED_BLOCKS), so it stands on top with an own order of Heute too.
  export const slot = 'gruss';
  export const order = 7;
  export const orderOf = () => 0.6; // right under the line «Abschnitte», before the question of the moment
  export const show = (h) => h.ready;
</script>

<script>
  import { liveQuery } from 'dexie';
  import { db } from '../../../db.js';
  import { t, tn } from '../../../i18n.svelte.js';
  import { examplesLeft, removeExamples, undoExamples, exampleCount } from '../../../firststart.js';
  import { askDelete, deleteWithUndo } from '../../../ui/ask.js';
  import { exampleBand } from '../../../firststart/band.js';
  import { isExample } from '../../../firststart/karten.js';
  import { heute } from '../kontext.js';
  const h = heute();
  const leftQ = liveQuery(() => examplesLeft(db));
  const ownQ = liveQuery(() => db.trips.filter((x) => !isExample(x.id) && x.status !== 'cancelled').count()); // your own tours: the band goes quiet from three on
  const band = $derived(exampleBand($leftQ ?? {}, h.today, $ownQ ?? 0));

  async function drop() {
    const left = $leftQ ?? {};
    const lines = [...(left.trips ?? []).map((r) => r.title), ...(left.bikes ?? []).map((r) => r.name), ...(left.items ?? []).map((r) => r.name)];
    if (left.flowActs?.length) lines.push(tn(left.flowActs.length, '{n} starter activity of Active', '{n} starter activities of Active'));
    const answer = await askDelete({ title: t('Remove the examples?'), text: t('Only the made-up things from the first start go; whatever you added yourself stays. Activities you already ticked stay too.'), lines, label: t('Remove') });
    if (answer !== 'delete') return;
    await deleteWithUndo({ run: () => removeExamples(db), undo: (saved) => undoExamples(db, saved), text: t('Examples removed.'), name: t('Examples') });
  }
</script>

{#if band}
  <section class="eb" aria-label={t('These are examples')} data-examples-band>
    <p class="tx">
      <b>{t('These are examples')}.</b>
      {#if band.trip}
        <span class="bt">{t('Example tour:')} <a href={band.trip.href} data-examples-tour>{band.trip.title}</a>{#if band.trip.days != null}{' · '}{band.trip.days === 0 ? t('today') : tn(band.trip.days, 'in {n} day', 'in {n} days')}{/if}</span>
      {:else}
        <span class="bt">{t('to look at.')}</span>
      {/if}
    </p>
    <button type="button" class="rm" onclick={drop} data-examples-remove>{t('Remove ›')}</button>
  </section>
{/if}

<style>
  .eb {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px 12px;
    flex-wrap: wrap;
    margin: 2px 0;
    padding: 8px 14px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-card);
    background: var(--hi-soft, var(--paper));
    font-size: var(--fs-small);
  }
  .tx {
    flex: 1 1 220px;
    min-width: 0;
    margin: 0;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .tx b {
    color: var(--ink);
  }
  .bt a {
    color: var(--ink);
  }
  .rm {
    flex: none;
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 2px;
    border: 0;
    background: none;
    font: inherit;
    color: var(--ink);
    text-decoration: underline;
    cursor: pointer;
  }
</style>
