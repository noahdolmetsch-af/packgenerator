<script>
  /**
   * «Ziele für das nächste Jahr» (Noah «1-5a» 01.01.2027, 2a): up to three offers from the numbers of the finished year, each with «Übernehmen».
   * A tap writes ONE year goal (Aktiv › Ziele, the same record as typing it there: flow/yeargoals.js) and offers Undo; without a tap nothing changes.
   * An offer that already is your goal says so and has no button. The goals are read and written here only by their own key.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { YEAR_GOALS_KEY, goalsOf } from '../flow/yeargoals.js';
  import { vorschlaege } from './jahr.js';
  import { monthName } from './worte.js';
  import { takeOffer } from './uebernehmen.js';
  import { t, num } from '../i18n.svelte.js';

  let { y, next } = $props();
  const q = liveQuery(() => db.settings.get(YEAR_GOALS_KEY));
  const goals = $derived(goalsOf($q?.value));
  const offers = $derived(vorschlaege(y, goals));

  const title = (o) => (o.key === 'km' ? t('Bike: {of} km|jahr', { of: num(o.of) }) : o.key === 'hm' ? t('Metres climbed: {of} m|jahr', { of: num(o.of) }) : t('At least {of} km in every summer month|jahr', { of: num(o.of) }));
  const sub = (o) =>
    o.key === 'km'
      ? t('{year}: {have} km|jahr', { year: y.year, have: num(o.have) })
      : o.key === 'hm'
        ? t('{year}: {have} m|jahr', { year: y.year, have: num(o.have) })
        : t('April to October. In {month} you rode {have} km.|jahr', { month: monthName(o.gap.month), have: num(o.have) });
  const now = (o) => (o.now == null ? t('So far no goal.|jahr') : t('Your goal so far: {n}.|jahr', { n: o.key === 'hm' ? `${num(o.now)} m` : `${num(o.now)} km` }));
  const label = (o) => (o.key === 'km' ? t('Bike km') : o.key === 'hm' ? t('Metres climbed') : t('Least km per summer month'));

  const take = (o) => takeOffer({ goals, before: $q?.value, offer: o, name: label(o) });
</script>

{#if offers.length}
  <section class="za card" aria-labelledby="za-h" data-jahr-ziele>
    <h2 id="za-h">{t('Goals for {year}|jahr', { year: next })}</h2>
    <p class="hint">{t('Up to three offers from your numbers. You choose, change or leave them out.|jahr')}</p>
    <ul>
      {#each offers as o (o.key)}
        <li data-jahr-angebot={o.key}>
          <span class="tx">
            <b>{title(o)}</b>
            <small>{sub(o)}</small>
            <small class="was">{o.same ? t('This is your goal.|jahr') : now(o)}</small>
          </span>
          {#if !o.same}<button type="button" class="btn take" data-jahr-uebernehmen={o.key} onclick={() => take(o)}>{t('Take over|jahr')}</button>{/if}
        </li>
      {/each}
    </ul>
    <p class="hint">{t('They are saved as year goals in Aktiv › Goals, like the ones you typed yourself. Without your tap nothing changes.|jahr')} <a href="#/flow/sports" data-jahr-ziele-link>{t('Open year goals|jahr')}</a></p>
  </section>
{/if}

<style>
  .za {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-4);
  }
  h2 {
    margin: 0;
    font-size: var(--fs-section);
    font-weight: 700;
  }
  .hint {
    margin: 0;
  }
  ul {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-3);
    padding: var(--sp-2) 0;
    border-top: 1px solid var(--card-line);
  }
  li:first-child {
    border-top: 0;
  }
  .tx {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .was {
    color: var(--ink-3);
  }
  .take {
    flex: none;
  }
</style>
