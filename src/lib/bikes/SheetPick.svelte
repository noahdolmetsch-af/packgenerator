<script>
  /**
   * «Choose sheets»: the checkboxes that switch the sheets of a bike's folder on and off. One part for the two places
   * that open it: the folder on the Setup page and the head of the Folder page (Mappe-Test 01.01.2027 R4: on a phone the
   * list of sheets stood 17 000 px below the button, so «Choose sheets» seemed to do nothing).
   */
  import { db } from '../db.js';
  import { SHEETS, sheetsOf, isShown, chooseSheet } from '../sheets.js';
  import { t } from '../i18n.svelte.js';

  let { bike, ctx, id = `folder-pick-${bike.id}` } = $props();

  async function toggle(key, on) {
    const s = sheetsOf(bike);
    await db.bikes.update(bike.id, { sheets: { ...$state.snapshot(s), ...chooseSheet(bike, key, on, ctx) } });
  }
</script>

<fieldset class="pick" {id}>
  <legend>{t('Which sheets the folder shows')}</legend>
  {#each SHEETS as s (s.key)}
    <label class="pk"><input type="checkbox" checked={isShown(bike, s.key, ctx)} onchange={(e) => toggle(s.key, e.currentTarget.checked)} />{t(s.name)}</label>
  {/each}
</fieldset>

<style>
  .pick {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin: 0 0 12px;
    padding: 8px 12px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
  }
  .pick legend {
    padding: 0 4px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .pk {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
    font-size: var(--fs-body);
  }
  .pk input {
    width: 20px;
    height: 20px;
    accent-color: var(--hi);
  }
  @media print {
    .pick {
      display: none;
    }
  }
</style>
