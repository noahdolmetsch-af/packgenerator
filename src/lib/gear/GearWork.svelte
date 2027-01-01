<script>
  /**
   * Velos aufräumen (Noah 23.11.2026): work on shoes and cleats («Cleat linker Schuh») is no work on the bike. It stood as work
   * due on the bike; now it stands here, in Material, as a quiet list. «Done» closes the job, «Back to the bike» gives it back to its
   * bike; both come with Undo. Nothing is lost: the job is the same record, it only belongs to the gear (care/gearwork.js).
   * Only shown when there is such a job. A suggestion: the rule looks for shoes and cleats in the text.
   * Werkstatt-Seite (Noah «3a» 01.01.2027): with `fold` it is ONE closed line under the visits (the page starts with what the
   * shop does), and jobs on the same gear (three times «cleats») are one row that acts on all of them.
   */
  import { liveQuery } from 'dexie';
  import { Check, Bike } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { isGearWork, gearGroups } from '../care/gearwork.js';
  import { isPrep } from '../care.js';
  import KlappZeile from '../ui/KlappZeile.svelte';

  let { fold = false } = $props();

  const q = liveQuery(() => db.maintenance.toArray());
  const rows = $derived(($q ?? []).filter((x) => !isPrep(x) && isGearWork(x) && (x.status === 'open' || x.status === 'needed')));
  const groups = $derived(gearGroups(rows));
  const KIND = { cleat: 'Cleats', shoe: 'Shoes' };
  const title = (g) => (g.rows.length > 1 && g.kind ? t(KIND[g.kind]) : g.rows[0].task);
  const origin = (g) => [...new Set(g.rows.filter((x) => x.subject && x.bikeId).map((x) => x.subject))];

  /** Put the old values of the fields back (Undo). */
  const restore = (list, keys) => () => Promise.all(list.map((x) => db.maintenance.update(x.id, Object.fromEntries(keys.map((k) => [k, x[k] ?? null])))));

  async function done(g) {
    await Promise.all(g.rows.map((x) => db.maintenance.update(x.id, { status: 'done', statusDate: localDay(), gear: true })));
    offerDone(t('«{name}» is done.', { name: title(g) }), restore(g.rows, ['status', 'statusDate', 'gear']));
  }
  async function toBike(g) {
    await Promise.all(g.rows.map((x) => db.maintenance.update(x.id, { gear: false })));
    const bikes = origin(g);
    offerDone(bikes.length === 1 ? t('«{name}» is back with {bike}.', { name: title(g), bike: bikes[0] }) : t('«{name}» is back with the bike.', { name: title(g) }), restore(g.rows, ['gear']));
  }
</script>

{#snippet body()}
  <p class="gw-s">{t('Shoes and cleats belong to you, not to a bike: they do not count in the bike care. «Back to the bike» gives a job back.')}</p>
  <ul class="gw-l">
    {#each groups as g (g.key)}
      <li data-gear-work-row={g.rows[0].id}>
        <span class="gw-m">
          <b>{title(g)}</b>
          {#if g.rows.length > 1}
            <small>{tn(g.rows.length, '{n} job', '{n} jobs')}</small>
            {#each g.rows as x (x.id)}<small class="gw-j">{x.task}</small>{/each}
          {:else}
            <small>{[g.rows[0].status === 'needed' ? t('work needed') : t('open repair')].join(' · ')}</small>
          {/if}
          {#if origin(g).length}<small>{t('before on {bike}', { bike: origin(g).join(', ') })}</small>{/if}
        </span>
        <span class="gw-a">
          <button type="button" class="btn sm" onclick={() => toBike(g)} data-gear-work-back><Bike size={16} aria-hidden="true" />{t('Back to the bike')}</button>
          <button type="button" class="btn sm hi" onclick={() => done(g)} data-gear-work-done><Check size={16} aria-hidden="true" />{t('Done|task')}</button>
        </span>
      </li>
    {/each}
  </ul>
{/snippet}

{#if rows.length}
  {#if fold}
    <details class="card gw gw-fold" data-gear-work>
      <KlappZeile data-gear-work-sum>{t('Work on gear')} <small class="num">{groups.length}</small></KlappZeile>
      {@render body()}
    </details>
  {:else}
    <section class="card gw" aria-labelledby="gw-h" data-gear-work>
      <h2 id="gw-h" class="gw-h">{t('Work on gear')} <small class="num">{groups.length}</small></h2>
      {@render body()}
    </section>
  {/if}
{/if}

<style>
  .gw {
    margin: var(--sp-4) 0;
    padding: var(--sp-3);
  }
  .gw-h {
    margin: 0;
    font: 700 var(--fs-section) / 1.3 var(--font-body);
  }
  .gw-h small {
    color: var(--ink-3);
    font-weight: 400;
  }
  .gw-fold {
    padding-block: 0 var(--sp-2);
  }
  .gw-fold[open] > :global(summary) {
    margin-bottom: 2px;
  }
  .gw-j {
    color: var(--ink-3);
    overflow-wrap: break-word;
  }
  .gw-s {
    margin: 4px 0 var(--sp-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .gw-l {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .gw-l li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .gw-m {
    display: grid;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .gw-m small {
    color: var(--ink-2);
  }
  .gw-a {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .gw-a .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
  }
</style>
