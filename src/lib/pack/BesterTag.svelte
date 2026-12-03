<script>
  /**
   * «Best day» on the tour page (Noah 30.11.2026 «3a»): the best day of the next week and the best start time for the riding hours
   * of this tour, in the step «Time and weather», with one tap to take the day as the start day. The data and the rule are the
   * ones of «Weather for this tour» (kern.js: loadCore, bestWindows); that card sits further down in the route card.
   * onpick(date, 'HH:MM') changes the trip (Pack's change(), so Undo works).
   */
  import { db } from '../db.js';
  import { ridingHours } from '../route.js';
  import { loadCore, bestWindows, costWord, COST_WORD, localDate } from '../wetter/kern.js';
  import { t, locale } from '../i18n.svelte.js';
  import { Target, Check } from '@lucide/svelte';

  let { trip, place = null, onpick = null } = $props();

  let core = $state(null);
  let key = '';
  $effect(() => {
    const k = place ? `${place.lat},${place.lon}` : '';
    if (k === key) return;
    key = k;
    core = null;
    if (place) loadCore(db, place).then((c) => k === key && (core = c)).catch(() => {});
  });

  // the same riding window as «Weather for this tour»
  const durH = $derived(Math.max(2, Math.min(10, Math.round(ridingHours(trip?.route, Number(trip?.days) || 1) ?? Number(trip?.hours) ?? 4) || 4)));
  const week = $derived(core ? bestWindows(core, { durH, days: 7 }) : null);
  const best = $derived(week?.best ?? null);
  const mine = $derived(week?.days?.find((d) => d.date === trip?.startDate) ?? null);
  const isBest = $derived(!!best && best.date === trip?.startDate);
  const today = $derived(core ? localDate(Date.now(), core.offset ?? 0) : '');
  const hm = (ms) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit', hour12: false });
  const wd = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'numeric' });
  const word = (c) => t(COST_WORD[costWord(c)]);
</script>

{#if best && trip && !trip.finished && (!trip.startDate || trip.startDate >= today)}
  <section class="bt" aria-label={t('Best day')} data-best-day>
    <Target size={20} aria-hidden="true" />
    <div class="bt-m">
      {#if isBest}
        <p class="bt-t"><Check size={16} aria-hidden="true" />{t('Your start day is the best of the week: {day}, from {from}.', { day: wd(best.date), from: hm(best.start) })}</p>
      {:else}
        <p class="bt-t">{t('Best day in the next week: {day}, from {from}.', { day: wd(best.date), from: hm(best.start) })}</p>
        <p class="bt-s">{best.line ? t('{lo} to {hi} °C, {w}.', { lo: best.line.tmin, hi: best.line.tmax, w: word(best.cost).toLowerCase() }) : ''}{mine ? ` ${t('Your day: {w}.', { w: word(mine.cost).toLowerCase() })}` : ''}</p>
        {#if onpick}<button type="button" class="btn sm" data-best-take onclick={() => onpick(best.date, hm(best.start))}>{t('Take as the start day')}</button>{/if}
      {/if}
    </div>
  </section>
{/if}

<style>
  .bt {
    display: flex;
    align-items: flex-start;
    gap: var(--sp-2);
    margin: 0 0 var(--sp-3);
    padding: var(--sp-3);
    background: var(--card, var(--paper));
    border: 1px solid var(--line);
    border-radius: var(--radius);
  }
  .bt > :global(svg) { flex: none; margin-top: 2px; color: var(--ink-2); }
  .bt-m { display: grid; gap: var(--sp-1); min-width: 0; justify-items: start; }
  .bt-t { display: flex; align-items: flex-start; gap: 6px; margin: 0; font-size: var(--fs-small); font-weight: 600; overflow-wrap: break-word; }
  .bt-t :global(svg) { flex: none; margin-top: 2px; color: var(--ok); }
  .bt-s { margin: 0; font-size: var(--fs-small); color: var(--ink-2); }
  .bt .btn { min-height: var(--tap); }
</style>
