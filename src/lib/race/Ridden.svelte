<script>
  /**
   * «Rennen gefahren» (Noah 10.12.2026 «1-7 alle umsetzen», 12.12.2026 «ja»): the tick of the race itself, first box of «After the race». One tap
   * stores the day in the race (`ridden`, ridden.js), says one calm sentence from the own numbers (off with the switch «Sentences about your numbers»)
   * and offers the look back of this trip. «Take back» removes the tick again; Undo after the tick as everywhere.
   */
  import { Check, NotebookPen } from '@lucide/svelte';
  import { ops } from '../bedienung.svelte.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { canTick, riddenDay, riddenSatz } from './ridden.js';
  import { t, dateOf } from '../i18n.svelte.js';

  let { ctx, days = 1 } = $props();
  const id = $derived(ctx.trip.id);
  const day = $derived(riddenDay(ctx.stored));
  const can = $derived(canTick(ctx.trip, ctx.today));
  const satz = $derived(ops.saetze ? riddenSatz({ km: ctx.route?.km ?? 0, days }) : '');

  async function tick() {
    await ctx.save({ ridden: ctx.today });
    offerDone(t('«{name}»: race ridden.', { name: ctx.trip.title }), () => ctx.save({ ridden: null }));
  }
  const back = () => ctx.save({ ridden: null });
</script>

<section class="rc-box" aria-labelledby="rcb-ridden" data-race-ridden data-ridden={day ? 'yes' : 'no'}>
  <div class="rc-head"><h2 id="rcb-ridden" class="rc-h2">{t('Race ridden')}</h2></div>
  {#if day}
    <p class="rc-text" data-race-ridden-day><Check size={16} aria-hidden="true" /> {t('Ridden on {day}.', { day: dateOf(day) })}</p>
    {#if satz}<p class="rc-text" data-race-ridden-satz>{satz}</p>{/if}
    <div class="rr">
      <a class="btn hi" href="#/debrief/{encodeURIComponent(id)}" data-race-ridden-lookback><NotebookPen size={16} aria-hidden="true" />{t('Write the look back')}</a>
      <button type="button" class="btn" onclick={back} data-race-ridden-undo>{t('Take back|ridden')}</button>
    </div>
  {:else}
    <p class="rc-note">{can ? t('Ridden it? Tick it here: the app keeps it and offers you the look back.') : t('You can tick this from the day of the race: {day}.', { day: ctx.trip.startDate ? dateOf(ctx.trip.startDate) : '–' })}</p>
    <div class="rr">
      <button type="button" class="btn hi" onclick={tick} disabled={!can} data-race-ridden-tick><Check size={16} aria-hidden="true" />{t('Race ridden')}</button>
    </div>
  {/if}
</section>

<style>
  .rr { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
</style>
