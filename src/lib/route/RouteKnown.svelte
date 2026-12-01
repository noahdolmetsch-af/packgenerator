<script>
  import { readLite } from '../actlite.js';
  /**
   * «Route kennt deine Erfahrung» (S3, Noah 21.11.2026): under the route of a trip, what your own rides say about it.
   * The stretches you marked as bad or good after a ride show at once (one small settings row); how much of the
   * route is new for you needs all rides, so it is counted only after a tap. Nothing is changed, nothing is stored.
   * Hidden for a trip without a route line.
   */
  import { liveQuery } from 'dexie';
  import { TriangleAlert, ChevronRight } from '@lucide/svelte';
  import Help from '../ui/Help.svelte';
  import { db } from '../db.js';
  import { WAYS_KEY, cleanMemory } from '../live/wegegedaechtnis.js';
  import { heatLines } from '../heat/heat.js';
  import { localDay } from '../localday.js';
  import { experience, experienceLines } from './erfahrung.js';
  import { t, tn, num } from '../i18n.svelte.js';

  let { route } = $props();
  const line = $derived(Array.isArray(route?.line) && route.line.length > 1 ? route.line : null);

  const memQ = liveQuery(() => db.settings.get(WAYS_KEY));
  const ways = $derived(cleanMemory($memQ?.value).ways);

  let lines = $state.raw(null); // the bike lines of all rides, only after the tap
  let busy = $state(false);
  async function compare() {
    busy = true;
    try {
      const [activities, rides, tracks, entries] = await Promise.all([
        db.activities ? readLite(db, (T) => T.toArray()) : [],
        db.rides.toArray(),
        db.tracks ? db.tracks.where('kind').equals('rec').toArray() : [],
        db.kmBook.toArray(),
      ]);
      lines = heatLines({ activities, rides, tracks, entries, today: localDay() }).filter((l) => l.kind === 'bike');
    } finally {
      busy = false;
    }
  }

  const exp = $derived(line ? experience({ line, ways, lines: lines?.length ? lines : null }) : null);
  const rows = $derived(exp ? experienceLines(exp, { t, tn, num }) : []);
</script>

{#if line}
  <div class="rk" data-route-known>
    {#if rows.length}
      <ul>
        {#each rows as r (r.key)}
          <li data-route-known-line={r.key} class:bad={r.key === 'bad'}>
            {#if r.key === 'bad'}<TriangleAlert size={14} aria-hidden="true" />{/if}{r.text}
          </li>
        {/each}
      </ul>
    {/if}
    {#if lines && !lines.length}
      <p class="tp-small tp-muted" data-route-known-empty>{t('No ride with a line yet. Connect Strava or upload a ride, then the app can tell how new a route is.')}</p>
    {/if}
    <!-- Touren impeccable 4b (Noah 24.11.2026 «1-5a»): one link line instead of a bare button; the sentence about marking
         stretches sits behind the «?» (nothing falls away) -->
    {#if !lines || !ways.length}
      <div class="ask">
        {#if !lines}<button type="button" class="tp-link" onclick={compare} disabled={busy} data-route-known-compare>{busy ? t('Counting …') : t('How new is this route for me?')}{#if !busy}<ChevronRight size={16} aria-hidden="true" />{/if}</button>{/if}
        {#if !ways.length}<span data-route-known-hint><Help label={t('How new is this route for me?')} text={t('After a ride you can mark stretches as good or bad. The route then tells you where they lie.')} /></span>{/if}
      </div>
    {/if}
  </div>
{/if}

<style>
  .rk {
    display: grid;
    gap: 4px;
    margin-top: 6px;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--fs-small);
    display: grid;
    gap: 2px;
  }
  li.bad {
    display: flex;
    align-items: flex-start;
    gap: 6px;
  }
  li.bad :global(svg) {
    flex: none;
    margin-top: 2px;
    color: var(--warn, var(--accent));
  }
  p {
    margin: 0;
  }
  .ask {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 2px 4px;
  }
  .tp-link {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent);
    font: 600 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .tp-link:disabled {
    color: var(--ink-3);
    cursor: default;
  }
</style>
