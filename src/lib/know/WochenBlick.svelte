<script>
  /**
   * «Die Woche in drei Sätzen» (Noah «1a» 30.11.2026): in Ich › What is new, between the newest update and the list of all versions: the
   * running week in at most three sentences, and under «Earlier weeks» the last three weeks, closed (Content first: one section, no card).
   *   <WochenBlick entries={WHATS_NEW} today={localDay()} />
   */
  import { t, tn, locale } from '../i18n.svelte.js';
  import { weeks, sentences } from './woche.js';

  let { entries = [], today = '' } = $props();
  const day = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const all = $derived(weeks(entries));
  const first = $derived(all[0] ?? null);
  const earlier = $derived(all.slice(1, 4));
  const say = (w) => sentences(w, { t, tn, day, today });
</script>

{#if first}
  <section class="ich-sec wb" aria-labelledby="wb-h" data-week-recap>
    <div class="ich-h"><div><h2 id="wb-h">{t('The week in three sentences')}</h2></div></div>
    <div class="wb-w" data-week={first.monday}>
      {#each say(first) as s (s)}<p>{s}</p>{/each}
    </div>
    {#if earlier.length}
      <details class="wb-more">
        <summary>{t('Earlier weeks')}<span class="num">{earlier.length}</span></summary>
        {#each earlier as w (w.monday)}
          <div class="wb-w" data-week={w.monday}>
            {#each say(w) as s (s)}<p>{s}</p>{/each}
          </div>
        {/each}
      </details>
    {/if}
  </section>
{/if}

<style>
  .wb-w {
    display: grid;
    gap: 6px;
    padding: 4px 0 12px;
  }
  .wb-w p {
    margin: 0;
    color: var(--ink-2);
    line-height: 1.45;
    overflow-wrap: break-word;
  }
  .wb-more {
    border-top: 1px solid var(--line);
  }
  .wb-more summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: var(--tap);
    cursor: pointer;
    font-weight: 600;
    color: var(--ink);
  }
  .wb-more .num {
    color: var(--ink-3);
    font-weight: 500;
  }
  .wb-more .wb-w + .wb-w {
    border-top: 1px dashed var(--line);
    padding-top: 12px;
  }
</style>
