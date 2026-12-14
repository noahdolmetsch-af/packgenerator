<script>
  /**
   * «Lieblingsteile» in the favourites (Noah 13.12.2026, Navigationstest, Vorschlag 9 «Bewährtes wird eine Gruppe in Favoriten»): the things with a star of your gear
   * («Bewährtes», #/favorites) stand under the favourites as their own group, like the group «Orte»: the five last taken, with the way to all of them.
   * Nothing is kept twice: the star is the one on the thing itself (`favorite`), the group only reads it. «⋯» opens the thing in your gear or takes the star away
   * (the thing stays, with Undo). The rules are in lieblingsteile.js.
   */
  import { liveQuery } from 'dexie';
  import { Star, ChevronRight } from '@lucide/svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { db } from '../db.js';
  import { homeTrips } from '../home/heute.js';
  import { CATEGORY } from '../gear.js';
  import { catIcon } from '../gear/caticon.js';
  import { localDay } from '../localday.js';
  import { lieblingsteile } from './lieblingsteile.js';
  import { t, tn, nameOf, locale } from '../i18n.svelte.js';

  const today = localDay();
  const itemsQ = liveQuery(() => db.items.toArray());
  const tripsQ = liveQuery(async () => homeTrips(await db.trips.toArray()));
  const g = $derived(lieblingsteile($itemsQ ?? [], $tripsQ ?? [], today));

  const shortDay = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', ...(iso.slice(0, 4) !== today.slice(0, 4) ? { year: 'numeric' } : {}), timeZone: 'UTC' });
  const second = ({ item, last }) =>
    [CATEGORY[item.category] ? t(CATEGORY[item.category].name) : '', item.favNote || (last ? t('last taken {day}', { day: shortDay(last) }) : '')].filter(Boolean).join(' · ');
  const gearHref = (i) => `#/gear?q=${encodeURIComponent(i.name)}`;
  const stamp = () => new Date().toISOString();

  async function unstar(i) {
    const was = { favorite: i.favorite ?? null, updatedAt: i.updatedAt ?? null };
    await db.items.update(i.id, { favorite: null, updatedAt: stamp() });
    offerDone(t('{name}: no longer a favourite.', { name: nameOf(i) }), () => db.items.update(i.id, was));
  }
</script>

{#if g.total}
  <section class="ft" aria-labelledby="ft-teile-h" data-fav-teile>
    <div class="ft-h"><h2 id="ft-teile-h">{t('Favourite pieces|fav')} <span>{g.total}</span></h2><p>{t('Things with a star from your gear. When you pack, they come first.')}</p></div>
    <ul class="card ich-list ft-list">
      {#each g.rows as r (r.item.id)}
        {@const Icon = catIcon(r.item.category)}
        <li class="ft-row" data-fav-teil={r.item.id}>
          <ItemMenu name={nameOf(r.item)} verbs={{ rename: { run: () => (location.hash = gearHref(r.item)), explain: 'Open it in your gear, with all its details' }, remove: { run: () => unstar(r.item), explain: 'Take the star away, the thing stays in your gear' } }}>
            <a class="ft-go" href={gearHref(r.item)}>
              <span class="ft-star" aria-hidden="true"><Star size={20} fill="currentColor" /></span>
              <span class="ft-ic" aria-hidden="true"><Icon size={20} /></span>
              <span class="ft-m"><b>{nameOf(r.item)}</b><small>{second(r)}</small></span>
            </a>
          </ItemMenu>
        </li>
      {/each}
    </ul>
    <a class="ft-all" href="#/favorites" data-fav-teile-alle>{tn(g.total, 'Open «Proven things»: {n} piece', 'Open «Proven things»: {n} pieces')}<ChevronRight size={16} aria-hidden="true" /></a>
  </section>
{/if}

<style>
  .ft {
    margin-top: var(--sp-2);
    display: grid;
    gap: var(--sp-2);
    min-width: 0;
  }
  .ft-h h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .ft-h h2 span {
    color: var(--ink-3);
    font-weight: 500;
  }
  .ft-h p {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ft-list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr));
    column-gap: var(--sp-4);
  }
  .ft-row {
    display: flex;
    align-items: center;
    padding: 0 var(--sp-2);
    min-width: 0;
  }
  .ft-row :global(.im) {
    flex: 1 1 auto;
    min-width: 0;
  }
  .ft-go {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    flex: 1 1 auto;
    min-width: 0;
    min-height: var(--row-m);
    padding: 6px 0;
    color: inherit;
    text-decoration: none;
  }
  .ft-star {
    flex: none;
    display: grid;
    place-items: center;
    color: var(--hi);
  }
  .ft-ic {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .ft-m {
    display: grid;
    flex: 1 1 auto;
    min-width: 0;
  }
  .ft-m b,
  .ft-m small {
    overflow-wrap: break-word;
  }
  .ft-m small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ft-all {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    color: var(--ink);
    font-size: var(--fs-small);
    text-decoration: underline;
  }
</style>
