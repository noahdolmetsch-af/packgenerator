<script>
  /**
   * «Verpasst? Ich verteile neu» (Noah 03.11.2026, redone 29.11.2026 «1a 2a 3a 4a 5a»): a session planned earlier this week that
   * was not done gets one calm row with a suggestion (day and time, and why), «Another day», a shorter version when only that
   * fits, «Does that count?» when an activity already covers it, and «Let it go» with a reason. One button spreads them all.
   * No red alarm, no guilt; everything has Undo. The suggestions come from `planMissed` (lib/training/verpasst.js).
   * Impeccable Training 01.01.2027 N4 (Noah «alle Funde N1-N7 lösen»): on a phone the card is ONE closed line («2 sessions left over · spread them again ›»)
   * like the days that passed, so «My week» starts above the fold; a tap opens the card. On a computer it stays open.
   */
  import { CalendarClock, Sparkles } from '@lucide/svelte';
  import { t, tn } from '../../i18n.svelte.js';
  import { phone } from '../../media.svelte.js';
  import KlappZeile from '../../ui/KlappZeile.svelte';

  // items: [{ s, pick, short, counts, reason, dry }]; targets: [{ day, label, next }] for «Another day»
  let { items = [], missing = 0, goalMins = 0, name = (s) => s.name, hours = (m) => `${m} min`, dayLabel = (d) => d, whenLabel = (p) => p.day, targets = [], onpick, oncount, onall, onother, onletgo } = $props();

  let other = $state(null); // id of the row that shows the days
  let ask = $state(null); // id of the row that asks why it is let go
  const shown = $derived(items.slice(0, 4));
  const all = $derived(shown.filter((i) => i.pick && !i.counts));
  const left = $derived(items.reduce((a, i) => a + i.s.mins, 0));
  const REASONS = [
    ['sick', 'Sick'],
    ['busy', 'No time'],
    ['nolust', 'Not in the mood'],
    ['other', 'Did something else'],
  ];
  const why = (i) => {
    if (!i.pick) return t('Nothing fits in the next two weeks. Pick a day yourself or let it go.');
    const base = { week: t('This week is full. Next week fits.'), hard: t('Hard: no second hard session on that day.'), long: t('Long: a day with little else.'), free: t('A free day.') }[i.reason];
    return i.dry ? `${base} ${t('It stays dry.')}` : base;
  };
</script>

{#snippet card()}
  <span class="mi" aria-hidden="true"><CalendarClock size={20} /></span>
  <div class="mc">
      <h2 id="ms-h" class="mh">{t('Missed one? I will spread it again')}</h2>
      <p class="mp">
        {t('Left over: {a} h.', { a: hours(left) })}
        {#if goalMins}{t('You still miss {a} of {b} h.', { a: hours(missing), b: hours(goalMins) })}{/if}
      </p>
      <ul class="ml">
        {#each shown as i (i.s.id)}
          <li data-missed={i.s.id}>
            <span class="mn"><b>{name(i.s)}</b> · {hours(i.s.mins)} · {dayLabel(i.s.day)}</span>
            {#if i.counts}
              <span class="why">{t('On {day} you did {time}. Does that count?', { day: dayLabel(i.counts.day), time: hours(i.counts.mins) })}</span>
            {:else}
              <span class="why">{why(i)}</span>
            {/if}
            {#if ask === i.s.id}
              <span class="mb"><span class="q">{t('Why let it go?')}</span></span>
              <span class="mb">
                {#each REASONS as [k, label] (k)}<button type="button" class="btn sm" onclick={() => ((ask = null), onletgo(i.s, k))} data-missed-reason={k}>{t(label)}</button>{/each}
                <button type="button" class="btn sm" onclick={() => ((ask = null), onletgo(i.s, null))} data-missed-reason="none">{t('No reason')}</button>
                <button type="button" class="btn btn-link sm" onclick={() => (ask = null)}>{t('Cancel')}</button>
              </span>
              <span class="why">{t('The reason stays with you and only shows in the analyses. Undo works for 8 seconds.')}</span>
            {:else}
              <span class="mb">
                {#if i.counts}<button type="button" class="btn hi sm" onclick={() => oncount(i.s, i.counts)} data-missed-count>{t('Yes, it counts')}</button>{/if}
                {#if i.pick}<button type="button" class={i.counts ? 'btn sm' : 'btn hi sm'} onclick={() => onpick(i.s, i.pick)} data-missed-pick={i.pick.day}>{whenLabel(i.pick)}</button>{/if}
                {#if i.short}<button type="button" class="btn sm" onclick={() => onpick(i.s, i.short)} data-missed-short>{t('Shorter: {a} instead of {b}', { a: hours(i.short.mins), b: hours(i.s.mins) })}</button>{/if}
                <button type="button" class="btn sm" aria-expanded={other === i.s.id} onclick={() => (other = other === i.s.id ? null : i.s.id)} data-missed-other>{t('Another day')}</button>
                <button type="button" class="btn btn-link sm" onclick={() => ((other = null), (ask = i.s.id))} data-missed-skip>{t('Let it go|session')}</button>
              </span>
              {#if other === i.s.id}
                <span class="mb">
                  {#each targets as g (g.day)}<button type="button" class="btn sm" onclick={() => ((other = null), onother(i.s, g.day))} data-missed-move={g.day}>{g.label}</button>{/each}
                </span>
              {/if}
            {/if}
          </li>
        {/each}
      </ul>
      {#if all.length > 1}
        <button type="button" class="btn ink all" onclick={() => onall(all)} data-missed-all><Sparkles size={16} aria-hidden="true" /> {t('Spread all {n} sensibly', { n: all.length })}</button>
      {/if}
  </div>
{/snippet}

{#if items.length}
  {#if phone.matches}
    <section class="card ms fold" aria-label={t('Missed one? I will spread it again')} data-section="missed">
      <details data-missed-fold>
        <KlappZeile data-missed-sum>{tn(items.length, '1 session left over · spread it again', '{n} sessions left over · spread them again')}</KlappZeile>
        <div class="open">{@render card()}</div>
      </details>
    </section>
  {:else}
    <section class="card ms" aria-labelledby="ms-h" data-section="missed">
      {@render card()}
    </section>
  {/if}
{/if}

<style>
  .ms { display: flex; gap: 12px; margin-bottom: 16px; }
  .mi { color: var(--accent); padding-top: 2px; }
  .mc { flex: 1; min-width: 0; }
  .mh { margin: 0; font-size: var(--fs-sub); }
  .mp { margin: 2px 0 8px; color: var(--ink-2); font-size: var(--fs-small); }
  .ml { list-style: none; margin: 0 0 12px; padding: 0; display: flex; flex-direction: column; gap: 14px; }
  .mn { display: block; margin-bottom: 2px; }
  .why { display: block; color: var(--ink-2); font-size: var(--fs-small); margin-bottom: 6px; }
  .mb { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 4px; }
  .q { font-size: var(--fs-small); font-weight: 600; }
  .all { width: 100%; justify-content: center; }
  .fold details { width: 100%; }
  .fold .open { display: flex; gap: 12px; padding-top: 6px; }
</style>
