<script>
  /**
   * «Angefangene Fahrt» (Noah 17.12.2026 «lösung für angefangene touren pausieren und später fortfahren (nutzer soll
   * aufzeichnung aktiver steuern können)»): a ride that is open but not running (paused with «Pause bis später», or left
   * when the app closed) says what it is and gives you three ways: go on, end it (it is kept in Touren) or discard it
   * (asks first, then Undo). Nothing starts by itself. The numbers come from the recording row (km, riding time).
   * Props: ride (the open row), onresume, onend, ondiscard.
   */
  import { Pause, Circle, Play, Square, Trash2 } from '@lucide/svelte';
  import { t, num } from '../i18n.svelte.js';
  import { zurichTime } from '../spur/spur.js';
  import { pauses, fixesOf } from './live-lib.js';
  import { durText } from './after.js';
  import { staleRide, startDay } from './offenefahrt.js';
  import ActionRow from '../ui/ActionRow.svelte';
  import LinkRow from '../ui/LinkRow.svelte';

  let { ride, onresume, onend, ondiscard } = $props();
  const parked = $derived(!!ride?.parked);
  const km = $derived(Math.round((Number(ride?.km) || 0) * 10) / 10);
  const movingS = $derived(pauses(fixesOf(ride), { breaks: ride?.breaks ?? [] }).movingS);
  // a forgotten ride (old, or hardly a ride) says so, names its day and leads with «Discard» (Klicktest 5.1)
  const stale = $derived(staleRide(ride));
  const day = $derived(startDay(ride));
  const startedAt = $derived(
    day === 'today' ? t('started {time}', { time: zurichTime(ride.startAt) }) : day === 'yesterday' ? t('started yesterday, {time}', { time: zurichTime(ride.startAt) }) : t('started {day}, {time}', { day: `${+day.slice(8, 10)}.${+day.slice(5, 7)}.`, time: zurichTime(ride.startAt) }),
  );
  const Icon = $derived(parked ? Pause : Circle);
  const head = $derived(parked ? t('Ride paused since {time}', { time: zurichTime(ride.parked) }) : t('Ride not ended, last point {time}', { time: zurichTime(Number(ride?.endAt) || Number(ride?.startAt) || 0) }));
</script>

<section class="orc" aria-label={t('A ride you began')} data-live-open-ride data-live-open-kind={parked ? 'parked' : 'left'}>
  <p class="orc-head"><Icon size={20} aria-hidden="true" /><b>{head}</b></p>
  <p class="orc-nums num">{t('{km} km · {time} riding', { km: num(km), time: durText(movingS) })} · {startedAt}</p>
  <p class="orc-text">{stale ? t('This ride is old and short: most likely a forgotten one. Discard it, or go on if it is yours.') : parked ? t('You paused it on purpose. Nothing is recorded until you go on, and the time of the pause does not count.') : t('The app was closed before you ended it. Go on, end it (it is kept in Trips) or discard it.')}</p>
  {#if stale}
    <ActionRow>
      <button type="button" class="btn hi" onclick={ondiscard} data-live-open-discard><Trash2 size={20} aria-hidden="true" />{t('Discard')}</button>
      <button type="button" class="btn" onclick={onresume} data-live-continue><Play size={20} aria-hidden="true" />{t('Resume|ride')}</button>
    </ActionRow>
    <LinkRow>
      <button type="button" class="btn btn-link" onclick={onend} data-live-open-end>{t('End|ride')}</button>
    </LinkRow>
  {:else}
    <ActionRow>
      <button type="button" class="btn hi" onclick={onresume} data-live-continue><Play size={20} aria-hidden="true" />{t('Resume|ride')}</button>
      <button type="button" class="btn" onclick={onend} data-live-open-end><Square size={20} aria-hidden="true" />{t('End|ride')}</button>
    </ActionRow>
    <LinkRow>
      <button type="button" class="btn btn-link" onclick={ondiscard} data-live-open-discard>{t('Discard this ride')}</button>
    </LinkRow>
  {/if}
</section>

<style>
  .orc {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: var(--paper);
    min-width: 0;
  }
  .orc-head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: var(--fs-sub);
    color: var(--ink);
  }
  .orc-nums,
  .orc-text {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .orc-nums {
    font-variant-numeric: tabular-nums;
  }
</style>
