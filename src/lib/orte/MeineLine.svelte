<script>
  /**
   * «Meine Einkehr-Orte» (Noah 07.12.2026 «2.2»): a thumb and one line of note for a place for a stop. The rating belongs to the place, so it shows
   * again wherever the place comes up (tour page, «Wo willst du einkehren?», debrief). `readonly`: only the line, no buttons (inside a tick row).
   * place: { id, name, kind } (the id of the place list); the keeping is orte/meine.js in the settings.
   */
  import { liveQuery } from 'dexie';
  import { ThumbsUp, ThumbsDown } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { MINE_KEY, NOTE_MAX, meineOf, rate } from './meine.js';

  let { place, readonly = false } = $props();
  const q = liveQuery(async () => (await db.settings.get(MINE_KEY))?.value ?? null);
  const mine = $derived(meineOf($q)[String(place.id)] ?? null);

  async function save(patch) {
    const cur = (await db.settings.get(MINE_KEY))?.value ?? null;
    await db.settings.put({ key: MINE_KEY, value: rate(cur, place, patch, localDay()) });
  }
</script>

{#if readonly}
  {#if mine}
    <span class="mine" data-mine-line={place.id}>
      {#if mine.thumb === 'up'}<ThumbsUp size={14} aria-hidden="true" />{t('You liked it here.|mine')}{:else if mine.thumb === 'down'}<ThumbsDown size={14} aria-hidden="true" />{t('You would not stop here again.|mine')}{/if}
      {#if mine.note}{' '}<i>«{mine.note}»</i>{/if}
    </span>
  {/if}
{:else}
  <div class="mine" data-mine={place.id}>
    <div class="row">
      <button type="button" class="chip sm" class:up={mine?.thumb === 'up'} aria-pressed={mine?.thumb === 'up'} data-mine-up onclick={() => save({ thumb: 'up' })}><ThumbsUp size={14} aria-hidden="true" />{t('Good stop|mine')}</button>
      <button type="button" class="chip sm" class:down={mine?.thumb === 'down'} aria-pressed={mine?.thumb === 'down'} data-mine-down onclick={() => save({ thumb: 'down' })}><ThumbsDown size={14} aria-hidden="true" />{t('Not again|mine')}</button>
    </div>
    {#if mine}
      <input class="note" type="text" maxlength={NOTE_MAX} value={mine.note} placeholder={t('Your note, e.g. cash only|mine')} aria-label={t('Your note about {name}|mine', { name: place.name || '' })} data-mine-note onchange={(e) => save({ note: e.currentTarget.value })} />
    {/if}
  </div>
{/if}

<style>
  .mine { display: grid; gap: 4px; min-width: 0; color: var(--ink-2); font-size: var(--fs-small); }
  span.mine { display: flex; flex-wrap: wrap; gap: 4px 6px; align-items: flex-start; }
  span.mine :global(svg) { flex: none; margin-top: 2px; }
  .row { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { display: inline-flex; align-items: center; gap: 4px; min-height: 36px; padding: 0 var(--sp-2); border: 1px solid var(--line); border-radius: var(--r-pill); background: var(--card); color: var(--ink); font: inherit; font-size: var(--fs-small); font-weight: 600; cursor: pointer; }
  .chip.up[aria-pressed='true'] { background: var(--accent-soft); color: var(--accent-ink); border-color: var(--accent); }
  .chip.down[aria-pressed='true'] { background: var(--paper); color: var(--warn); border-color: var(--warn); }
  .note { min-height: var(--tap); padding: 0 var(--sp-2); border: 1px solid var(--line); border-radius: var(--r-2, 12px); background: var(--card); color: var(--ink); font: inherit; min-width: 0; width: 100%; box-sizing: border-box; }
</style>
