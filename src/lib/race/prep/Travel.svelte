<script>
  /**
   * Vorbereiten › Anreise (Noah 02.12.2026 «1b dann c und a»): how you get to the start and home again, the bed before the
   * start. The check under it (travel-lib.js) says what is missing; it reads no timetable and no price.
   */
  import { TriangleAlert, Check } from '@lucide/svelte';
  import RaceBox from '../RaceBox.svelte';
  import { HOWS, needsBike, needsBooking, travelOf, withLeg, withBed } from '../travel-lib.js';
  import { t } from '../../i18n.svelte.js';

  let { ctx } = $props();
  const tr = $derived(ctx.stored.travel ?? {});
  const check = $derived(travelOf(ctx.stored, ctx.trip, ctx.today));
  const legs = [
    { key: 'out', name: 'Outward journey' },
    { key: 'back', name: 'Return journey' },
  ];
  const ISSUE = {
    out: 'The outward journey is missing',
    back: 'The return journey is missing',
    late: 'You arrive after the start',
    early: 'You travel home before the race can be over',
    'bike-out': 'No place for the bike on the way there',
    'bike-back': 'No place for the bike on the way home',
    'book-out': 'The way there is not booked and the start is near',
    'book-back': 'The way home is not booked and the start is near',
  };
  const setLeg = (leg, patch) => ctx.save((s) => withLeg(s, leg, patch));
  const setBed = (patch) => ctx.save((s) => withBed(s, patch));
</script>

<RaceBox
  id="prep-travel"
  title={t('Journey')}
  what="How you get to the start and home again: way, day, time, booked, and a place for the bike."
  why="Before the race you see at a glance what is still missing: the way there, the way home, a bed before the start."
  from="What you write here; the start and the length of the race come from the race. Timetables and prices stay with you."
>
  {#each legs as leg (leg.key)}
    {@const l = tr[leg.key] ?? {}}
    <fieldset class="tv-leg" data-race-travel={leg.key}>
      <legend>{t(leg.name)}</legend>
      <label class="rc-lab">{t('Way of travel')}
        <select class="inp" value={l.how ?? ''} onchange={(e) => setLeg(leg.key, { how: e.currentTarget.value })} data-race-travel-how={leg.key}>
          <option value="">{t('Not planned yet')}</option>
          {#each HOWS as h (h.key)}<option value={h.key}>{t(h.name)}</option>{/each}
        </select>
      </label>
      <div class="tv-row">
        <label class="rc-lab">{t('Day')}<input class="inp" type="date" value={l.day ?? ''} onchange={(e) => setLeg(leg.key, { day: e.currentTarget.value })} data-race-travel-day={leg.key} /></label>
        <label class="rc-lab">{t('Time')}<input class="inp" type="time" value={l.time ?? ''} onchange={(e) => setLeg(leg.key, { time: e.currentTarget.value })} data-race-travel-time={leg.key} /></label>
      </div>
      {#if needsBooking(l.how)}<label class="rc-inline"><input type="checkbox" checked={!!l.booked} onchange={(e) => setLeg(leg.key, { booked: e.currentTarget.checked })} data-race-travel-booked={leg.key} />{t('Booked')}</label>{/if}
      {#if needsBike(l.how)}<label class="rc-inline"><input type="checkbox" checked={!!l.bike} onchange={(e) => setLeg(leg.key, { bike: e.currentTarget.checked })} data-race-travel-bike={leg.key} />{t('Place for the bike secured')}</label>{/if}
    </fieldset>
  {/each}

  <fieldset class="tv-leg" data-race-travel="bed">
    <legend>{t('Bed before the start')}</legend>
    <label class="rc-lab">{t('Where')}<input class="inp" maxlength="120" value={tr.bed?.where ?? ''} placeholder={t('e.g. Hotel near the start')} onchange={(e) => setBed({ where: e.currentTarget.value.trim() })} data-race-travel-bed /></label>
    <label class="rc-inline"><input type="checkbox" checked={!!tr.bed?.booked} onchange={(e) => setBed({ booked: e.currentTarget.checked })} data-race-travel-bed-booked />{t('Booked')}</label>
  </fieldset>

  <div class="tv-check" class:ok={check.state === 'ok'} data-race-travel-check={check.state}>
    {#if check.state === 'ok'}
      <p class="tv-line"><Check size={16} aria-hidden="true" />{t('The journey is planned, there and back.')}</p>
    {:else if check.state === 'none'}
      <p class="rc-note">{t('Nothing planned yet. Choose the way there and the way home; the check then tells you what is missing.')}</p>
    {:else}
      <ul class="tv-list">
        {#each check.issues as i (i.id)}<li data-race-travel-issue={i.id}><TriangleAlert size={16} aria-hidden="true" />{t(ISSUE[i.id])}</li>{/each}
      </ul>
    {/if}
  </div>
</RaceBox>

<style>
  .tv-leg {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 10px 12px 12px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    min-width: 0;
  }
  .tv-leg legend {
    padding: 0 6px;
    font-weight: 700;
  }
  .tv-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 10px;
  }
  .tv-check {
    margin-top: 4px;
  }
  .tv-list {
    display: grid;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tv-list li,
  .tv-line {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: 0;
    font-size: var(--fs-small);
    color: var(--warn);
    font-weight: 600;
  }
  .tv-check.ok .tv-line {
    color: var(--accent);
  }
</style>
