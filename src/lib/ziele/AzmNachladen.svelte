<script>
  /**
   * «Ziele im Blick», Noah 06.12.2026 (Datenkarte «Ja, nachladen»): one calm line under «Dieses Jahr», only while the active zone minutes of the year are
   * known in part and Fitbit is connected: a button that reads the older days of the year from Fitbit once (azmjahr.js). An offer, never automatic.
   */
  import { db } from '../db.js';
  import { readKey } from '../strava/client.svelte.js';
  import { HEALTH_KEY } from '../health.js';
  import { fillAzmYear } from './azmjahr.js';
  import { t, tn } from '../i18n.svelte.js';

  let state = $state('idle'); // idle | busy | done | error
  let result = $state(null);
  let progress = $state({ done: 0, total: 0 });
  let ready = $state(false);

  // Fitbit is connected, the value is switched on and this device holds the key that proves it is yours
  $effect(() => {
    let live = true;
    db.settings
      .get(HEALTH_KEY)
      .then((r) => {
        const v = r?.value;
        if (live) ready = !!readKey() && v?.connected === true && (!Array.isArray(v?.values) || v.values.includes('azm'));
      })
      .catch(() => {});
    return () => (live = false);
  });

  async function load() {
    state = 'busy';
    try {
      result = await fillAzmYear(db, { onProgress: (p) => (progress = p) });
      state = 'done';
    } catch {
      state = 'error';
    }
  }
</script>

{#if ready}
  <div class="an" data-ziele-azm-nachladen>
    {#if state === 'idle' || state === 'error'}
      <p>{state === 'error' ? t('That did not work. Try again later.|ziele') : t('The active zone minutes are only known for part of the year. Fitbit can fill in the older days.|ziele')}</p>
      <button type="button" class="btn" onclick={load} data-ziele-azm-knopf>{t('Load the year from Fitbit|ziele')}</button>
    {:else if state === 'busy'}
      <p role="status">{t('Loading … {done} of {total}|ziele', { done: progress.done, total: progress.total })}</p>
    {:else}
      <p role="status" data-ziele-azm-fertig>
        {result.added > 0 ? tn(result.added, '{n} day came in.|ziele', '{n} days came in.|ziele') : t('Fitbit has no older days to add.|ziele')}
        {#if result.incomplete}{t('Not all of them yet; tap again for the rest.|ziele')}{/if}
      </p>
      {#if result.incomplete}<button type="button" class="btn" onclick={load}>{t('Load the year from Fitbit|ziele')}</button>{/if}
    {/if}
  </div>
{/if}

<style>
  .an {
    display: grid;
    gap: var(--sp-2);
    justify-items: start;
  }
  .an p {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
