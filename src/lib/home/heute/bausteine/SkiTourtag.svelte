<script module>
  // «Der Tourtag» (Noah 19.12.2026 «1-5a», Frage 4): on the day of a ski tour the tour stands at the top of Heute: your own times, the danger level
  // you entered, the backpack and one button for the next step (start check at the car park, then on the way). Only your own entries, no judgement.
  // A fixed block (FIXED_BLOCKS): it also stands on top with an own order of Heute.
  import { skiTourToday } from '../../../ski/tourtag.js';
  export const slot = 'gruss';
  export const order = 3;
  export const orderOf = () => 0.5; // right under the line «Abschnitte», before the question of the moment
  export const show = (h) => h.ready && !!skiTourToday(h.trips, h.today);
</script>

<script>
  import { Mountain, Phone } from '@lucide/svelte';
  import { tourtagRows, tourtagStep } from '../../../ski/tourtag.js';
  import { CALLS } from '../../../mountain/sos.js';
  import { t } from '../../../i18n.svelte.js';
  import { heute } from '../kontext.js';
  const h = heute();
  const trip = $derived(skiTourToday(h.trips, h.today));
  const rows = $derived(trip ? tourtagRows(trip, h.items) : []);
  const step = $derived(trip ? tourtagStep(trip) : null);
  const name = $derived(trip?.ski?.peak?.trim() || trip?.title || '');
</script>

{#if trip}
  <section class="surf skt" aria-labelledby="skt-h" data-ski-tourtag={trip.id}>
    <p class="kick"><Mountain size={14} aria-hidden="true" />{t('Today · ski tour')}</p>
    <h2 id="skt-h" class="name"><a href={`#/ski/plan/${trip.id}`}>{name}</a></h2>
    <dl class="rows">
      {#each rows as r (r.key)}
        <div class="row" data-tourtag-row={r.key}>
          <dt>{t(r.name)}</dt>
          {#if r.key === 'pack'}
            <dd class="num">{t('{packed} of {total}|tourtag', { packed: r.packed, total: r.total })}</dd>
          {:else if r.key === 'danger'}
            <dd class={r.value ? 'num' : 'open'}>{#if r.value}{r.value} {t(r.dangerName)}{:else}<a href={`#/ski/plan/${trip.id}`}>{t('not entered yet')}</a>{/if}</dd>
          {:else}
            <dd class="num">{r.value}</dd>
          {/if}
        </div>
      {/each}
    </dl>
    <a class="btn hi go" href={step.href} data-tourtag-go={step.key}>{t(step.label)}</a>
    <p class="fine">
      {t('Only your own entries, no judgement.')}
      {#each CALLS as c (c.key)}{' · '}<a href={`tel:${c.number}`}><Phone size={12} aria-hidden="true" />{t(c.label)}</a>{/each}
    </p>
  </section>
{/if}

<style>
  .skt {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 14px 16px;
    margin-top: var(--sp-3);
  }
  .kick {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    color: var(--accent);
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .name {
    margin: 0;
    font-size: var(--fs-card);
  }
  .name a {
    color: inherit;
    text-decoration: none;
  }
  .rows {
    margin: 0;
    display: flex;
    flex-direction: column;
  }
  .row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 6px 0;
    border-top: 1px solid var(--line);
  }
  .row dt {
    color: var(--ink-2);
  }
  .row dd {
    margin: 0;
    font-weight: 600;
    text-align: end;
  }
  .row dd.open {
    font-weight: 400;
  }
  .go {
    margin-top: 4px;
  }
  .fine {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .fine a {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: inherit;
  }
</style>
