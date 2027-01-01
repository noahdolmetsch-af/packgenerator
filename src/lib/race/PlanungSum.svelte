<script>
  /**
   * «Die Planungszahl stimmt überall» (Noah «alle befunde» 29.12.2026, Impeccable-Test Rennen, F1): counts the points of
   * «Bereit?» for one race WITHOUT showing the tab and keeps the count with the race (planung-lib.js sumPatch), so the
   * race list and the row in Touren name the same number as the tab. Draws nothing. Gets `ctx` from RaceDetail (headless).
   * It also keeps the days the time plan needs (stored.planDays).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { planungOf, countOf, sumPatch, planDaysPatch } from './planung-lib.js';
  import { pctxOf } from './planung-ctx.js';

  let { ctx } = $props();
  const kmQ = liveQuery(() => db.kmBook.toArray());
  const homeQ = liveQuery(() => db.settings.get('homePlace'));
  const visitsQ = liveQuery(() => db.visits.toArray());
  const loaded = $derived($kmQ !== undefined && $homeQ !== undefined && $visitsQ !== undefined);
  const points = $derived(loaded ? planungOf(pctxOf(ctx, { visits: $visitsQ ?? [], km: $kmQ ?? [], home: $homeQ?.value ?? null })) : null);
  $effect(() => {
    if (!points || !sumPatch(ctx.stored, points)) return;
    ctx.save((cur) => {
      const patch = sumPatch(cur, points);
      return patch ? { ...cur, ...patch } : cur;
    });
  });
  // the days the time plan needs, for the tour page («Ziel: 2 Tage · Plan braucht 4», Noah «1b» 31.12.2026)
  $effect(() => {
    if (!planDaysPatch(ctx.stored, ctx.plan)) return;
    ctx.save((cur) => {
      const patch = planDaysPatch(cur, ctx.plan);
      return patch ? { ...cur, ...patch } : cur;
    });
  });
  // for the browser tests: the count this counter came to
  const count = $derived(points ? countOf(points) : null);
</script>

{#if count}<span hidden data-planung-sum-keeper data-done={count.done} data-of={count.of}></span>{/if}
