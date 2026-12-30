<script>
  /**
   * «Tür: Was die App über dich weiss» (Noah «1a 2c 3c 4b 5c» 29.12.2026, Idee 3, `docs/decisions/weiss-tuer.md`): the door on Auswerten › Stand
   * to everything the app has learned about you. It stands right under the answer of the day (content first), shows at most five lines
   * (what is new this week first, «Your usual» left out because «Your normal» stands right under it) and leads to the whole page with the
   * sources and «Fits» / «Does not fit». Nothing moves: every tab and chip stays where it was. The lines come from `lernen.svelte.js`,
   * the one place; this card builds nothing itself. Observation only, never a cause.
   */
  import { ChevronRight } from '@lucide/svelte';
  import { t, tn, num } from '../i18n.svelte.js';
  import { createWeiss } from './lernen.svelte.js';
  import { doorLines } from './weiss.js';
  import LinkRow from '../ui/LinkRow.svelte';

  const w = createWeiss();
  const total = $derived(w.listed.length);
  const door = $derived(doorLines(w.listed, w.neu));
</script>

<section class="card tuer" aria-labelledby="wt-h" data-weiss-door>
  <h2 id="wt-h" class="h2">{t('What the app knows about you')}</h2>
  {#if door.length}
    <ul class="wl">
      {#each door as l (l.id)}
        <li data-weiss-door-line={l.id}>{l.text}{#if w.neu.has(l.id)}{' '}<span class="neu" data-weiss-door-neu>{t('New this week|weiss')}</span>{/if}</li>
      {/each}
    </ul>
  {:else if total}
    <p class="leer" data-weiss-door-leer>{t('So far only your usual ranges, they stand below under «Your normal». What goes with your better days appears when answers and watch days have come together for a few weeks.')}</p>
  {:else}
    <p class="leer" data-weiss-door-leer>{t('The app does not know enough about you yet. With about a month of Fitbit days and answers of «Wi gaht\'s?» the first lines appear here.')}</p>
  {/if}
  <LinkRow class="lk">
    {#if total}
      <a class="btn btn-link" href="#/me/weiss" data-weiss-door-alle>{tn(total, 'See the line and answer', 'See all {n} lines and answer', { n: num(total) })} <ChevronRight size={16} aria-hidden="true" /></a>
    {:else}
      <a class="btn btn-link" href="#/me/abfragen" data-weiss-door-alle>{t('Answer «Wi gaht\'s?»')} <ChevronRight size={16} aria-hidden="true" /></a>
    {/if}
  </LinkRow>
</section>

<style>
  .tuer {
    padding: var(--sp-4);
  }
  .wl {
    list-style: none;
    margin: var(--sp-2) 0 0;
    padding: 0;
    display: grid;
    gap: var(--sp-2);
  }
  .wl li {
    padding-top: var(--sp-2);
    border-top: 1px solid var(--line);
    font-size: var(--fs-body);
    overflow-wrap: break-word;
  }
  .wl li:first-child {
    padding-top: 0;
    border-top: 0;
  }
  .leer {
    margin: var(--sp-2) 0 0;
    color: var(--ink-2);
    font-size: var(--fs-body);
  }
  .neu {
    display: inline-block;
    margin-left: 4px;
    padding: 0 8px;
    border-radius: 999px;
    background: var(--accent-soft, var(--surface-2));
    color: var(--ink-2);
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .h2 {
    margin: 0;
    font: 600 var(--fs-h3, 1.1rem) / 1.25 var(--font-body);
    color: var(--ink);
  }
  :global(.tuer .lk) {
    margin-top: var(--sp-2);
  }
</style>
