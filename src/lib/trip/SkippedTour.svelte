<script>
  /**
   * «Abgesagte Tour ruhig» (Noah 27.12.2026 «1a 2a und b», Thread «Planungsseite zeigt falsche Tour reparieren»,
   * docs/decisions/abgesagte-tour-ruhig.md): a tour marked «Not riding» / «Not going» looks cancelled everywhere: the plan page, the
   * packing page, the tour page, the debrief and «What was along» show this one calm page instead of a packing list, checks and a
   * debrief. It says «Fällt aus» with the reason, has ONE main button «Plan again» and the «⋯» with «Hide» (archive) and «Delete»,
   * both with Undo. Nothing is deleted by showing it: the packing list and the checks stay saved and come back with «Plan again».
   * trip: the trip record.
   */
  import { CircleOff } from '@lucide/svelte';
  import { db } from '../db.js';
  import { touched } from '../trips.js';
  import { t, locale } from '../i18n.svelte.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { archiveChanges } from '../home/heute.js';
  import PathHead from '../ui/PathHead.svelte';
  import ActionRow from '../ui/ActionRow.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import ReasonPick from '../pack/ReasonPick.svelte';

  let { trip } = $props();

  const when = (iso) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'long' }) : '');
  const sub = $derived([t('Not going|menu'), when(trip.startDate)].filter(Boolean).join(' · '));
  const name = $derived(trip.title || t('This trip'));

  /** The tour is on again: packing list, checks and debrief come back as they were. */
  const replan = () => db.trips.update(trip.id, touched({ skipped: false, archivedAt: null }));

  /** «Hide»: away from every list (as «Archive» on Today), with Undo. */
  async function hide() {
    await db.trips.update(trip.id, archiveChanges());
    offerDone(t('«{name}» · hidden', { name }), () => db.trips.update(trip.id, touched({ archivedAt: null, skipped: true })));
    location.hash = '#/trips';
  }
  async function remove() {
    const { deleteFlow } = await import('../touren/loeschenfluss.js');
    if (await deleteFlow({ kind: 'trip', id: trip.id, name })) location.hash = '#/trips';
  }
</script>

<div class="skipped" data-skipped-tour>
  <PathHead crumbs={[{ label: t('Trips|place'), href: '#/trips' }]} title={name} {sub} />
  <section class="sk-card" aria-labelledby="sk-h">
    <h2 id="sk-h"><CircleOff size={20} aria-hidden="true" />{t('This tour is not riding')}</h2>
    <p class="sk-t">{t('The packing list, the checks and the debrief wait quietly. «Plan again» brings them all back as they were.')}</p>
    <ReasonPick {trip} kind="skipped" />
    <ActionRow class="sk-acts">
      <button type="button" class="btn hi" onclick={replan} data-skipped-replan>{t('Plan again')}</button>
      <ItemMenu {name} verbs={{ hide: { run: hide, explain: 'Away from every list, Undo brings it back' }, remove: remove }} />
    </ActionRow>
  </section>
</div>

<style>
  .skipped {
    display: grid;
    gap: var(--sp-4);
    max-width: var(--w-text);
  }
  .sk-card {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-4);
    border: 1px solid var(--line);
    border-radius: var(--r-3);
    background: var(--paper);
  }
  .sk-card h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font: 600 var(--fs-h3) var(--font-body);
    color: var(--ink);
  }
  .sk-t {
    margin: 0;
    color: var(--ink-2);
  }
</style>
