<script>
  /**
   * «Pack-Karten» (Warteliste 4, Baustein 3; Noah 22.11.2026 «4a»): «Trips» begins with the tours that are being prepared, one card each:
   * the progress as a ring, when it starts, a main button («Continue with Clothes» / «Start the packing list») and «Open»; then the card
   * «New trip». Only a suggestion: nothing else moves away, the list «Planned» stays below. Rules: packkarten.js.
   */
  import { liveQuery } from 'dexie';
  import { Plus } from '@lucide/svelte';
  import { t, locale } from '../i18n.svelte.js';
  import { db } from '../db.js';
  import { localDay } from '../localday.js';
  import { openTrip, openNew } from '../nav.js';
  import { packCards } from './packkarten.js';
  import { loadTourNext } from '../tourpfad/naechstes.js';
  import { SETTING, STEP, cleanChoice } from './schritte.js';
  import { racesQuery } from '../race/store.js';
  import { raceTrips } from '../race/race.js';
  import { raceHref } from '../race/parts.js';
  import { Flag } from '@lucide/svelte';
  import ActionRow from '../ui/ActionRow.svelte';

  const dataQ = liveQuery(async () => {
    const [trips, items, s] = await Promise.all([db.trips.toArray(), db.items.toArray(), db.settings.get(SETTING)]);
    return { trips, items, order: cleanChoice(s?.value).order };
  });
  // «Touren-Seite klarer» (Noah 25.11.2026 «3a»): the card of a race carries the way to its race page, so «Your race» needs no row of its own
  const racesQ = racesQuery();
  const raceIds = $derived(new Set(raceTrips($dataQ?.trips ?? [], $racesQ ?? {}, localDay()).coming.map((x) => x.id)));
  const cards = $derived($dataQ ? packCards({ ...$dataQ, today: localDay() }) : []);
  const dayText = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' });
  const when = (c) => (c.days === 0 ? t('Today') : c.days === 1 ? t('Tomorrow') : t('In {n} days', { n: c.days }));

  // «Als Nächstes» in ONE place (Noah 30.11.2026 «1a»): the main button says what the Tour-Pfad says («Go on with Route»), the same as «My tour» on Heute
  // and the button on the tour page. undefined: not read yet (the card shows the packing step as before), null: nothing open (the old text stays)
  let nexts = $state({});
  $effect(() => {
    const trips = $dataQ?.trips ?? [];
    const mine = cards.map((c) => trips.find((x) => x.id === c.id)).filter(Boolean);
    const today = localDay();
    let live = true;
    Promise.all(mine.map((tr) => loadTourNext($state.snapshot(tr), today).then((n) => [tr.id, n]))).then((es) => live && (nexts = Object.fromEntries(es)));
    return () => (live = false);
  });
  /** The main button of a card: the packing list at its step for «Packing», the tour page for a row that lives on it, else the page of the row. */
  function goNext(c, nx) {
    if (nx.key === 'packen') return go(c, c.step);
    if (nx.onPage) return go(c);
    openTrip(c.id);
    location.hash = nx.href;
  }

  /** A tap opens the trip's packing list; with a step that waits, the list opens in Steps at that step. */
  function go(c, step = null) {
    openTrip(c.id);
    try {
      if (step) sessionStorage.setItem('pg.packStep', step);
    } catch {
      /* private window: the list opens as it was */
    }
    location.hash = '#/pack';
  }
</script>

{#if cards.length}
  <section class="pk" aria-labelledby="pk-h" data-pack-cards>
    <h2 id="pk-h">{t('Packing|kicker')}</h2>
    {#each cards as c (c.id)}
      <article class="pk-card" data-pack-card={c.id}>
        <button type="button" class="pk-hit" onclick={() => go(c)} aria-label={`${t('Open|trip')}: ${c.title}`}></button>
        <span class="pk-ring" style="--pct: {c.pct}" role="img" aria-label={t('{n} % packed', { n: c.pct })}><b class="num">{c.pct} %</b></span>
        <div class="pk-main">
          <h3>{c.title}</h3>
          <p>{when(c)} · {dayText(c.startDate)}<span class="pk-pct"> · {c.pct} %</span></p>
          <ActionRow class="pk-acts">
            {#if nexts[c.id]}
              <button type="button" class="pk-go" onclick={() => goNext(c, nexts[c.id])} data-pack-continue data-next-key={nexts[c.id].key}>{nexts[c.id].button}</button>
            {:else if c.kind === 'continue'}
              <button type="button" class="pk-go" onclick={() => go(c, c.step)} data-pack-continue>{t('Continue with {step}', { step: t(STEP[c.step].name) })}</button>
            {:else if c.kind === 'start'}
              <button type="button" class="pk-go" onclick={() => go(c)} data-pack-continue>{t('Start the packing list')}</button>
            {:else}
              <span class="pk-done">{t('Everything is packed.')}</span>
            {/if}
            <button type="button" class="pk-open" onclick={() => go(c)}>{t('Open|trip')}</button>
            {#if raceIds.has(c.id)}<a class="pk-open pk-race" href={raceHref(c.id)} data-pack-race><Flag size={16} aria-hidden="true" /><span class="pk-txt">{t('Race page')}</span></a>{/if}
          </ActionRow>
        </div>
      </article>
    {/each}
    <button type="button" class="pk-new" onclick={() => openNew('list')} data-pack-new><span class="pk-plus" aria-hidden="true"><Plus size={20} /></span><span><b>{t('New trip')}</b><small>{t('Sport, day and bike: then the list is ready')}</small></span></button>
  </section>
{/if}

<style>
  .pk {
    margin: 8px 0 14px;
    display: grid;
    gap: 10px;
    min-width: 0;
  }
  /* «Platz am Computer» (Noah «1-5a» 05.12.2026, Seite Touren): with a mouse the cards stand side by side as many as fit (the label above them spans the row) */
  @media (min-width: 900px) and (pointer: fine) {
    .pk {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
    }
    .pk > h2,
    .pk > .pk-new {
      grid-column: 1 / -1;
    }
  }
  .pk-hit {
    display: none;
  }
  .pk-pct {
    display: none;
  }
  h2 {
    margin: 0;
    color: var(--ink-3);
    font: 600 var(--fs-tiny) var(--font-body);
  }
  .pk-card,
  .pk-new {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 14px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    text-align: left;
    min-width: 0;
  }
  .pk-ring {
    flex: none;
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: conic-gradient(var(--hi) calc(var(--pct) * 1%), var(--hi-soft) 0);
    position: relative;
  }
  .pk-ring::before {
    content: '';
    position: absolute;
    inset: 6px;
    border-radius: 50%;
    background: var(--paper);
  }
  .pk-ring b {
    position: relative;
    font-size: var(--fs-small);
    color: var(--ink);
  }
  .pk-main {
    min-width: 0;
    flex: 1;
  }
  h3 {
    margin: 0;
    font: 600 var(--fs-card) var(--font-body);
    color: var(--ink);
    overflow-wrap: break-word;
  }
  .pk-main p {
    margin: 2px 0 8px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .pk-go,
  .pk-open {
    min-height: var(--tap);
    padding: 0 16px;
    border-radius: 999px;
    font: 600 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .pk-go {
    border: 0;
    background: var(--hi);
    color: var(--paper);
  }
  .pk-open {
    border: 1px solid var(--line);
    background: var(--paper);
    color: var(--ink);
  }
  .pk-race {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    text-decoration: none;
  }
  .pk-done {
    color: var(--ink-2);
    font: 600 var(--fs-small) var(--font-body);
  }
  .pk-new {
    width: 100%;
    cursor: pointer;
    color: var(--ink);
  }
  .pk-new span:last-child {
    display: flex;
    flex-direction: column;
  }
  .pk-new small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .pk-plus {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--hi);
    color: var(--paper);
  }
  /* «Platz am Handy» (Entwurf): no ring on a phone (the title gets the whole width, the progress is a thin bar at the foot and a number in the date line),
     one row of actions, the card itself opens the tour, the race page is an icon */
  @media (max-width: 700px) {
    .pk {
      gap: 8px;
    }
    .pk-card {
      position: relative;
      flex-direction: column;
      align-items: stretch;
      gap: 0;
      padding: 10px 12px 12px;
      overflow: hidden;
    }
    .pk-hit {
      display: block;
      position: absolute;
      inset: 0;
      border: 0;
      border-radius: inherit;
      background: transparent;
      cursor: pointer;
    }
    .pk-ring {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      width: auto;
      height: 4px;
      border-radius: 0;
      background: linear-gradient(to right, var(--hi) calc(var(--pct) * 1%), var(--hi-soft) 0);
    }
    .pk-ring::before,
    .pk-ring b {
      display: none;
    }
    .pk-pct {
      display: inline;
    }
    .pk-main h3,
    .pk-main p {
      position: relative;
      pointer-events: none;
    }
    .pk-main p {
      margin-bottom: 8px;
    }
    :global(.pk-acts) {
      position: relative;
      z-index: 1;
    }
    .pk-card :global(.pk-acts > .pk-open:not(.pk-race)) {
      display: none;
    }
    .pk-race {
      flex: none;
      width: var(--tap);
      padding: 0;
      justify-content: center;
    }
    .pk-txt {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }
  }
</style>
