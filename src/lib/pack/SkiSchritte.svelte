<script>
  /**
   * Skitour-Weg Frage 3a (Noah 19.12.2026 «1-5a»): on the tour page of a ski tour the way as ONE red thread, four steps each on its
   * ski page: 1 route and day, 2 Tour planen, 3 the backpack check (packing lives there), 4 the start check at the car park.
   * The state of every step is the rule of the Tour-Pfad (tourpfad/stand.js, the ski rows), so «Meine Tour» on Heute and the button
   * «Weiter mit …» of the page say the same. The main button stays the one of the page head.
   */
  import { Check, Circle, CircleDot, Clock3, ChevronRight } from '@lucide/svelte';
  import { tourStand } from '../tourpfad/stand.js';
  import { rowWords } from '../tourpfad/saetze.js';
  import { localDay } from '../localday.js';
  import { t } from '../i18n.svelte.js';

  let { trip } = $props();

  const KEYS = ['ski-tag', 'ski-plan', 'ski-check', 'ski-start'];
  const stand = $derived(tourStand(trip, { today: localDay() }));
  const rows = $derived(KEYS.map((k) => stand.phases.flatMap((p) => p.rows).find((r) => r.key === k)).filter(Boolean));
</script>

{#if rows.length}
  <section class="tp-card sks" aria-labelledby="sks-h" data-ski-steps>
    <h2 id="sks-h" class="sks-h">{t('Ski tour in four steps')}</h2>
    <ol class="sks-l">
      {#each rows as r, i (r.key)}
        {@const w = rowWords(r)}
        <li>
          <a class="sks-r" href={r.href} data-ski-step={r.key} data-state={r.state}>
            <span class="sks-i" aria-hidden="true">
              {#if r.state === 'done'}<Check size={18} strokeWidth={2.5} />{:else if r.state === 'later'}<Clock3 size={18} />{:else if r.state === 'part'}<CircleDot size={18} />{:else}<Circle size={18} />{/if}
            </span>
            <span class="sks-t"><b><span class="num">{i + 1}</span>{' '}{w.title}</b>{#if w.line}<small>{w.line}</small>{/if}</span>
            <span class="sr">{r.state === 'done' ? t('done') : r.state === 'later' ? t('later|step') : t('open|step')}</span>
            <ChevronRight size={18} aria-hidden="true" />
          </a>
        </li>
      {/each}
    </ol>
  </section>
{/if}

<style>
  .sks-h {
    margin: 0 0 6px;
    font-size: var(--fs-body);
    font-weight: 700;
  }
  .sks-l {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .sks-l li + li {
    border-top: 1px solid var(--line);
  }
  .sks-r {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--row);
    padding: 6px 0;
    color: var(--ink);
    text-decoration: none;
  }
  .sks-i {
    flex: none;
    display: grid;
    place-items: center;
    width: 24px;
    color: var(--ink-2);
  }
  [data-state='done'] .sks-i {
    color: var(--accent);
  }
  .sks-t {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .sks-t small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
</style>
