<script>
  /**
   * «Kategorie ändern …» in the menu «⋯» of Meine Aktivitäten (Noah 01.12.2026 «ja», Fund zur Auffindbarkeit: the category was only
   * behind «Bearbeiten» on the sport's page). A small window with the four categories, each with one line of what it counts as;
   * a tap saves at once (the caller offers Undo), the sheet closes. Same choices as «Kategorie · Ring» in the editor (flow.js RINGS).
   * act: the activity; onpick(ring): saves; onclose.
   */
  import { X, Check } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { actName } from './ui.svelte.js';
  import { t } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { act, onpick, onclose } = $props();
  let dialog;

  /** The four categories and what each counts as (the words are those of the editor). */
  const OPTIONS = [
    { key: 'move', name: 'Move|ring', note: 'Counts as sport and as active minutes.' },
    { key: 'mind', name: 'Mindful|ring', note: 'Meditation and similar: counts as a day of calm.' },
    { key: 'rest', name: 'Recovery|ring', note: 'Sauna, cold water: counts as recovery, not as sport.' },
    { key: 'everyday', name: 'Everyday|ring', note: 'Brushing teeth and the like: ticked with a streak, but counts as no sport, no minutes and no recovery.' },
  ];

  $effect(() => {
    dialog.showModal();
  });
  async function pick(key) {
    if (key !== act.ring) await onpick?.(key);
    dialog.close();
  }
</script>

<dialog class="sheet vdlg ringsheet" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => onclose?.()} aria-labelledby="rs-h" data-ring-sheet>
  <div class="vd-head">
    <div class="vd-t">
      <p class="kick">{actName(act)}</p>
      <h2 id="rs-h">{t('Change category')}</h2>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <ul class="opts" role="radiogroup" aria-labelledby="rs-h">
    {#each OPTIONS as o (o.key)}
      <li>
        <button type="button" role="radio" aria-checked={act.ring === o.key} class="opt" data-ring-option={o.key} onclick={() => pick(o.key)}>
          <span class="txt"><b>{t(o.name)}</b><small>{t(o.note)}</small></span>
          {#if act.ring === o.key}<Check size={16} aria-hidden="true" />{/if}
        </button>
      </li>
    {/each}
  </ul>
  <div class="vd-foot">
    <button type="button" class="btn hi" onclick={() => dialog.close()}>{t('Done')}</button>
  </div>
</dialog>

<style>
  .kick {
    margin: 0;
    font-size: var(--fs-small);
    font-weight: 700;
    color: var(--ink-3);
  }
  .opts {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .opt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    min-height: var(--row);
    padding: 10px 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-2);
    background: var(--paper);
    color: var(--ink);
    text-align: left;
    cursor: pointer;
  }
  .opt[aria-checked='true'] {
    border-color: var(--hi);
    background: var(--hi-soft);
  }
  .txt {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .txt small {
    color: var(--ink-3);
    line-height: 1.35;
    overflow-wrap: break-word;
  }
</style>
