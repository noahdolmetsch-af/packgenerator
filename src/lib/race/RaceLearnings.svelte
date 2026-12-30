<script>
  /**
   * «Learnings aus vergangenen Rennen» (Noah 27.10.2026, idea 4): on top of a race on «Rennen detailliert
   * planen», what you learned in your earlier races: the learnings of every past race (learningsOf, like the
   * review) and the learnings with the topic «race». Newest first; six shown, the rest behind «Show all».
   * ctx.past = the past races (trips).
   */
  import { liveQuery } from 'dexie';
  import { Lightbulb, ArrowRight, Flag, ChevronRight } from '@lucide/svelte';
  import { db } from '../db.js';
  import { learningsOf } from '../review/rueckblick.js';
  import KlappZeile from '../ui/KlappZeile.svelte'; // the one closed line of the app (Impeccable-Test Rennen F2, Noah «alle befunde» 29.12.2026)
  import { t, tn } from '../i18n.svelte.js';

  let { ctx } = $props();
  const learnQ = liveQuery(() => db.learnings.toArray());
  const SHOW = 6;
  let all = $state(false);
  const rows = $derived.by(() => {
    const list = $learnQ ?? [];
    const out = new Map();
    for (const tr of (ctx.past ?? []).filter((x) => x.id !== ctx.trip.id)) {
      for (const l of learningsOf(tr, list)) if (!out.has(l.id)) out.set(l.id, { ...l, race: tr.title });
    }
    for (const l of list) if (l.topic === 'race' && !out.has(l.id) && l.tripId !== ctx.trip.id) out.set(l.id, { ...l, race: '' });
    return [...out.values()].filter((l) => String(l.rule ?? '').trim()).sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')));
  });
  const shown = $derived(all ? rows : rows.slice(0, SHOW));
</script>

<section class="rc-box" aria-labelledby="rlr-h" data-race-learnings>
  {#if $learnQ === undefined}
    <h2 id="rlr-h" class="rc-h2"><Lightbulb size={20} aria-hidden="true" /> {t('Learned in earlier races')}</h2>
    <p class="rc-note">{t('Loading…')}</p>
  {:else if !rows.length}
    <details data-race-learnings-fold>
      <KlappZeile id="rlr-h"><Lightbulb size={20} aria-hidden="true" />{t('Learned in earlier races')}<small class="n">0</small></KlappZeile>
      <p class="rc-empty" data-race-learnings-empty>{t('No learnings from earlier races yet. They come from «After the race» and from your reviews.')}</p>
      <a class="rlr-all" href="#/debrief/learnings">{t('All learnings')}<ChevronRight size={16} aria-hidden="true" /></a>
    </details>
  {:else}
    <!-- one closed line: the check itself comes first on this page (Impeccable-Test Rennen F2) -->
    <details data-race-learnings-fold>
      <KlappZeile id="rlr-h"><Lightbulb size={20} aria-hidden="true" />{t('Learned in earlier races')}<small class="n">{rows.length}</small></KlappZeile>
      <ul class="rlr-list">
        {#each shown as l (l.id)}
          <li data-race-learning={l.id}>
            <span class="rlr-ic" aria-hidden="true"><Lightbulb size={16} /></span>
            <span class="rlr-txt">
              <b>{l.rule}</b>
              {#if l.action}<span class="rlr-do"><ArrowRight size={14} aria-hidden="true" />{l.action}</span>{/if}
              {#if l.race}<small class="rlr-race"><Flag size={14} aria-hidden="true" />{l.race}</small>{/if}
            </span>
          </li>
        {/each}
      </ul>
      {#if rows.length > SHOW}
        <button type="button" class="btn sm" onclick={() => (all = !all)} data-race-learnings-all>{all ? t('Show fewer') : tn(rows.length, 'Show all {n}', 'Show all {n}')}</button>
      {/if}
      <a class="rlr-all" href="#/debrief/learnings">{t('All learnings')}<ChevronRight size={16} aria-hidden="true" /></a>
    </details>
  {/if}
</section>

<style>
  .rlr-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
    gap: var(--sp-2);
  }
  .rlr-list li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 10px;
    align-items: start;
    padding: 12px 14px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--paper);
  }
  .rlr-ic {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 10px;
    background: var(--accent-soft);
    color: var(--accent);
  }
  .rlr-txt {
    display: grid;
    gap: 4px;
  }
  .rlr-do {
    display: flex;
    gap: 6px;
    align-items: baseline;
    color: var(--ink-2);
  }
  .rlr-race {
    justify-self: start;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--accent-soft);
    color: var(--ink-2);
  }
  .rlr-all {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    font-weight: 600;
    color: var(--accent);
  }
</style>
