<script>
  /**
   * «Show the timetable» on a card of Neue Gemeinden (Noah 27.11.2026 «4a», Paket 4): the list shows an estimate of the journey; a tap asks the free
   * timetable (transport.opendata.ch) once for the next trains there (and back for a one-way tour). Station to station; the ride from the station to the
   * start comes on top. Only home, start and end leave the device, never in the background (fahrplan.js).
   * tour: a tour with line; home: { lat, lon }; fromName: the name of the home place or null.
   */
  import { TrainFront, RefreshCw } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { minText } from '../unterwegs/heimweg.js';
  import { askTourTrains } from './fahrplan.js';

  let { tour, home, fromName = null } = $props();
  let busy = $state(false);
  let err = $state('');
  let res = $state(null);

  async function ask() {
    if (busy) return;
    busy = true;
    err = '';
    try {
      res = await askTourTrains(tour, home, { day: localDay() });
    } catch (e) {
      err = e?.message === 'nostation' ? t('No station found near the start. The estimate above stays.') : t('The timetable is not available right now. The estimate above stays.');
    } finally {
      busy = false;
    }
  }
</script>

{#snippet leg(label, l)}
  <div class="tf-leg" data-ng-train-leg={label}>
    <h4>{label === 'out' ? t('There|train') : t('Back|train')}: {t('From {from} to {to}', { from: l.from.name, to: l.to.name })}</h4>
    {#if l.same}
      <p class="tf-p">{t('Home and the start share a station: no train needed.')}</p>
    {:else if l.trains.length}
      <ul class="tf-list">
        {#each l.trains as c (c.dep)}
          <li><b class="num">{c.depTime} → {c.arrTime}</b> <span>{minText(c.min)}{#if c.transfers}{' · '}{t('{n} changes', { n: c.transfers })}{/if}{#if c.platform}{' · '}{t('Platform {p}', { p: c.platform })}{/if}</span></li>
        {/each}
      </ul>
    {:else}
      <p class="tf-p">{t('No train found right now.')}</p>
    {/if}
  </div>
{/snippet}

<div class="tf" data-ng-train-box>
  {#if !res}
    <button type="button" class="btn" disabled={busy} onclick={ask} data-ng-train><TrainFront size={16} aria-hidden="true" />{busy ? t('Asking the timetable …') : t('Show the timetable')}</button>
  {:else}
    {@render leg('out', res.out)}
    {#if res.back}{@render leg('back', res.back)}{/if}
    <p class="tf-note" data-ng-train-note>{t('Station to station; the ride from the station to the start comes on top.')} {fromName ? t('Timetable from {from}.', { from: fromName }) : ''}</p>
  {/if}
  {#if err}
    <p class="tf-note err" role="alert" data-ng-train-err>{err}</p>
    <button type="button" class="btn" disabled={busy} onclick={ask} data-ng-train-retry><RefreshCw size={16} aria-hidden="true" />{t('Try again')}</button>
  {/if}
</div>

<style>
  .tf { display: grid; gap: 6px; min-width: 0; }
  .tf h4 { margin: 0; font-size: var(--fs-body); overflow-wrap: break-word; }
  .tf-leg { display: grid; gap: 4px; }
  .tf-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
  .tf-list li { overflow-wrap: break-word; }
  .tf-p, .tf-note { margin: 0; color: var(--ink-3); font-size: var(--fs-small); overflow-wrap: break-word; }
  .tf-note.err { color: var(--warn, var(--ink)); }
</style>
