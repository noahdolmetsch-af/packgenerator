<script>
  /**
   * «Touren und Fahrten löschen» (Noah 01.12.2026, Steckbrief): the «⋯» menu at the end of a row of a tour, a ride or an activity,
   * with «Delete» (and what else the list offers in `items`). The window, the Undo and «Zuletzt gelöscht» come from the flow
   * (loeschenfluss.js, loaded on the first tap). kind: 'trip' | 'ride' | 'act'; name: the row's name.
   */
  import { Trash2, CircleOff } from '@lucide/svelte';
  import RowMenu from '../ui/RowMenu.svelte';
  import { t } from '../i18n.svelte.js';

  let { kind, id, name = '', items = [], ondeleted = null, done = false } = $props(); // done: the row is a tour that counts as ridden: «Nicht gemacht» (Noah 23.12.2026 «2a»)

  async function remove() {
    const { deleteFlow } = await import('./loeschenfluss.js');
    if (await deleteFlow({ kind, id, name })) ondeleted?.();
  }
  async function notRidden() {
    if (kind === 'act') {
      // a Strava activity: its tick goes and it counts nowhere, the recording stays (flow/nichtgemacht.js)
      const m = await import('../flow/nichtgemacht.js');
      await m.notDoneStrava(id, { name });
      return;
    }
    const m = await import('../trip/nichtgefahren.js');
    await m.notRidden({ id }, name);
  }
  const notDone = $derived((kind === 'trip' || kind === 'act') && done ? [{ key: 'notdone', label: t('Not done|item'), icon: CircleOff, onclick: notRidden }] : []);
  const all = $derived([...items, ...notDone, { key: 'delete', label: t('Delete'), icon: Trash2, danger: true, sep: items.length + notDone.length > 0, onclick: remove }]);
</script>

<span class="zm"><RowMenu items={all} name={name || t('Entry')} /></span>

<style>
  /* a finger needs 44 px in both directions (the shared «⋯» button is 36 wide) */
  .zm {
    display: inline-flex;
  }
  .zm :global(.rm-btn) {
    min-width: 44px;
  }
</style>
