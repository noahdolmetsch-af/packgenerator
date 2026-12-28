<script>
  /**
   * «Der Tour-Pfad fällt weg» (Noah 27.12.2026, Widersprüche-Jagd «2b», `docs/decisions/tour-eine-ansicht.md`): the four phases of one
   * tour (Planen, Vorbereiten, Unterwegs, Danach) stand ON the tour page now, under the card «This tour is still planned»; there is
   * no page of its own any more (#/trips/pfad leads to the tour page). Every row is a link to a page that exists and shows its
   * state; the card above leads on (no second main button here). A view only: no new data. The rule is stand.js, the words are saetze.js,
   * the block is ui/Pfad.svelte. `path` false: only «This stood out» (step 7b), after the debrief is saved, on a finished tour.
   */
  import { liveQuery } from 'dexie';
  import Pfad from '../ui/Pfad.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import KoerperZeile from '../koerper/KoerperZeile.svelte'; // «Körper-Zeile» (Noah 30.11.2026 «1a», Roter Faden)
  import Auffaellt from './Auffaellt.svelte';
  import { tourAuffaellt } from './auffaellt.js';
  import { db } from '../db.js';
  import { tourStand } from './stand.js';
  import { PHASE_TITLE, rowWords, phaseCount, headLine } from './saetze.js';
  import { t } from '../i18n.svelte.js';
  import '../ich/ich.css';

  let { trip, today, path = true, debriefDone = false } = $props();

  const q = liveQuery(async () => ({ debriefs: await db.debriefs.toArray(), rides: await db.rides.toArray(), items: await db.items.toArray() }));
  const debrief = $derived(($q?.debriefs ?? []).find((x) => x.tripId === trip.id) ?? null);
  // form, bike care, fuel plan and ride of this tour (the same facts Heute gives «Meine Tour»), read once per tour
  let extra = $state({});
  $effect(() => {
    const tr = trip;
    let live = true;
    import('./kontext.js').then((m) => m.loadTourExtra($state.snapshot(tr), today)).then((x) => live && (extra = x));
    return () => (live = false);
  });
  const hit = $derived(tourAuffaellt({ trip, debrief, rides: $q?.rides ?? [], items: $q?.items ?? [] }));
  const stand = $derived(tourStand(trip, { today, debriefDone: debriefDone || debrief?.status === 'done', ...extra }));
  const titles = $derived(PHASE_TITLE());
  const phases = $derived((stand?.phases ?? []).map((p) => ({ key: p.key, title: titles[p.key], count: phaseCount(p), state: p.state, rows: p.rows.map((r) => ({ key: r.key, state: r.state, href: r.href, hint: r.hint, ...rowWords(r) })) })));
</script>

{#if path && phases.length}
  <div class="tp" data-tourpfad>
    <!-- one closed line «Step 1 of 4 · Planning»: the page starts with the tour (Content first), the phases open on a tap; no second main button, the card above leads on -->
    <details class="det" data-tourpfad-details>
      <KlappZeile>{headLine(stand)}</KlappZeile>
      <Pfad {phases} next={null} />
      <p class="ich-help">{t('Every row opens the page where you do it. The path only shows where you are; it changes nothing.')}</p>
    </details>
    {#if !trip.finished && !debrief}<KoerperZeile where="tour" {today} />{/if}
    <Auffaellt {hit} />
  </div>
{:else}
  <Auffaellt {hit} />
{/if}

<style>
  .tp {
    display: grid;
    gap: var(--sp-4);
  }
  .det[open] :global(.pfad) {
    margin-top: var(--sp-2);
  }
</style>
