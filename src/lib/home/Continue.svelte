<script>
  /**
   * v0.67.0 «Übergänge 1» (rule U3, Noah U24b, Ü6a, U22b; flow audit U007): one small block at the top
   * of Today, before the rest of the page (which E1 rebuilds later):
   * - from 18:00 the evening before a start: «Morgen geht's los: …» (when its reminder is on, U21a);
   *   v0.106.0 (Noah 1-5a): it opens «Gepackt» with the evening-before check (was the packing day);
   *   v0.111.0 (mockups V1–V2): «?check» opens the check's sheet right away;
   * - on the evening of a trip's last day: «Letzter Abend: … Tour abschliessen» (the interstitial);
   * - «Weitermachen: Tour X · Packen, Schritt 2 von 4»: always the next planned trip (U24b), else a
   *   trip still waiting for its debrief. One tap opens exactly that step (phase.js stepOf).
   * v0.73.0 «Ruhige Startseite» (Noah 2a): «Weitermachen» is left out when the trip card below already
   * leads with the same trip (cardId); it stays for another trip and for the evening rows.
   * v0.102.0 Design-Refresh P4 (T1, approved 12.10.2026): banner on Touren: «Weitermachen» as a soft band
   * with the step's icon, the trip, how far it is packed and «Weiter ›» on the right (the page's one main action).
   * v0.125.0 TZ-1 «Zustand sichtbar» (mockup TZ1): the trip's state pill (ui/TripState.svelte) before the step.
   */
  import { ChevronRight, Moon, Flag, Backpack, Map as MapIcon, Bike, NotebookPen, X } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { openRecording, rec } from '../spur/recorder.svelte.js';
  import { zurichTime } from '../spur/spur.js';
  import { staleRide } from '../live/offenefahrt.js';
  import { begun, putAway, awayValue, lineKey, NOT_TODAY_KEY } from './weiter.js';
  import { t, tn } from '../i18n.svelte.js';
  import { TAB_NAMES } from '../tabs.js';
  import { nextTrip, toDebrief } from '../debrief.js';
  import { openTrip } from '../nav.js';
  import { stepOf, eveningBefore, lastEvening, betweenHref } from '../phase.js';
  import { sameAsCard } from './ruhig.js';
  import { tripStateInfo } from '../tripstate.js';
  import TripState from '../ui/TripState.svelte';
  import InProgress from '../trip/InProgress.svelte';

  // noLast: Today shows the card «Letzter Abend» with the trip card (Start-Karten ST2, Noah 14.10.2026 «2a»)
  let { trips, debriefs, today, hour, cardId = null, banner = false, rides = [], noLast = false } = $props();
  const STEP_ICON = { plan: MapIcon, pack: Backpack, ride: Bike, debrief: NotebookPen };

  const done = (x) => debriefs.some((d) => d.tripId === x.id && d.status === 'done');
  const lead = $derived(nextTrip(trips, today) ?? toDebrief(trips, debriefs, today, rides)[0] ?? null);
  const step = $derived(lead && !sameAsCard(lead.id, cardId) ? stepOf(lead, today, { debriefDone: done(lead) }) : null);
  const eve = $derived(trips.find((x) => eveningBefore(x, today, hour)) ?? null);
  const leadState = $derived(lead ? tripStateInfo(lead, { debrief: debriefs.find((d) => d.tripId === lead.id) ?? null, rides, today }).state : null);
  // «Weiter, wo du warst» (Noah 23.11.2026 «1-5a»): on Today the line also takes you back to a running ride and to what you began
  // lately (a trip without a date, a debrief started); «Not today any more» puts the line away for the day on this device.
  const openQ = liveQuery(() => openRecording(db));
  // a forgotten ride (old, or hardly a ride) is not offered here: it waits on the live page, where «Discard» leads (Klicktest 5.1)
  const ride = $derived(banner ? null : staleRide($openQ, Date.now(), rec.on) ? null : $openQ ?? null);
  // a running ride says «running»; one put aside with «Pause until later» says so; one the app lost says it was not ended (Noah 17.12.2026)
  const rideLine = $derived(
    !ride ? '' : ride.parked && !rec.on ? t('Ride paused since {time}', { time: zurichTime(ride.parked) }) : rec.on || !(Number(ride.endAt) > 0) ? t('Ride running since {time}', { time: zurichTime(ride.startAt) }) : t('Ride not ended, last point {time}', { time: zurichTime(ride.endAt) }),
  );
  const extra = $derived(banner || (lead && step) ? null : begun({ trips, debriefs, today, leadId: lead?.id ?? null })[0] ?? null);
  const stored = (() => {
    try {
      return localStorage.getItem(NOT_TODAY_KEY);
    } catch {
      return null;
    }
  })();
  let away = $state(stored);
  const key = $derived(lineKey({ ride, extra, lead: lead && step ? lead : null }));
  const hidden = $derived(!banner && putAway(away, today, key));
  function putDown() {
    away = awayValue(today, key);
    try {
      localStorage.setItem(NOT_TODAY_KEY, away);
    } catch {
      /* the line just comes back after a reload */
    }
  }
  const last = $derived(noLast ? null : trips.find((x) => lastEvening(x, today, hour, { debriefDone: done(x) })) ?? null);
</script>

{#if eve || last || (!hidden && (ride || extra || (lead && step)))}
  <div class="continue" data-section="continue">
    {#if eve}
      <a class="row eve" href={`${betweenHref(eve, 'packed')}?check`} onclick={() => openTrip(eve.id)} data-row="eve">
        <Moon size={20} aria-hidden="true" />
        <span class="tx"><b>{t("Tomorrow it starts: {trip}", { trip: eve.title })}</b><small>{t('Your evening-before check is waiting.')}</small></span>
        <ChevronRight size={20} aria-hidden="true" />
      </a>
    {/if}
    {#if last}
      <a class="row eve" href={betweenHref(last, 'ended')} onclick={() => openTrip(last.id)} data-row="last">
        <Flag size={20} aria-hidden="true" />
        <span class="tx"><b>{t('Last evening: {trip}', { trip: last.title })}</b><small>{t('Back home? Finish the trip.')}</small></span>
        <ChevronRight size={20} aria-hidden="true" />
      </a>
    {/if}
    {#if ride && !hidden}
      <a class="row go ride" href="#/live" data-row="ride">
        <Bike size={20} aria-hidden="true" />
        <span class="tx"><small class="k sl">{t('Where you left off')}</small><b>{rideLine}</b></span>
        <ChevronRight size={20} aria-hidden="true" />
      </a>
    {/if}
    {#if extra && !ride && !hidden}
      <a class="row go" href={extra.href} onclick={() => openTrip(extra.tripId)} data-row="begun" data-step={extra.step}>
        <span class="tx"><small class="k sl">{t('Where you left off')} · {t(extra.stepLabel)}</small><b>{extra.title}</b></span>
        <ChevronRight size={20} aria-hidden="true" />
      </a>
    {/if}
    {#if lead && step && banner}
      {@const Icon = STEP_ICON[step.key] ?? Backpack}
      {@const n = lead.entries?.length ?? 0}
      {@const p = (lead.entries ?? []).filter((e) => e.packed).length}
      <a class="row go band" href={step.href} onclick={() => openTrip(lead.id)} data-row="continue" data-step={step.key}>
        <span class="ic" aria-hidden="true"><Icon size={20} /></span>
        <span class="tx"><small class="sl"><TripState state={leadState} />{t('Continue · {step}, step {n} of {total}', { step: t(TAB_NAMES[step.key]), n: step.n, total: step.total })}</small><b>{lead.title}{#if step.key === 'pack' && n}<span class="pk num">{` · ${tn(n, '{done} of {n} packed', '{done} of {n} packed', { done: p })}`}</span>{/if}</b></span>
        <span class="gob">{t('Continue|go')}<ChevronRight size={20} aria-hidden="true" /></span>
      </a>
    {:else if lead && step && !ride && !hidden}
      <a class="row go" href={step.href} onclick={() => openTrip(lead.id)} data-row="continue" data-step={step.key}>
        <span class="tx"><small class="k sl"><TripState state={leadState} />{t('Continue · {step}, step {n} of {total}', { step: t(TAB_NAMES[step.key]), n: step.n, total: step.total })}</small><b>{lead.title}</b></span>
        <ChevronRight size={20} aria-hidden="true" />
      </a>
    {/if}
    {#if !banner && !hidden && (ride || extra || (lead && step))}
      <button type="button" class="away" data-weiter-away onclick={putDown}><X size={16} aria-hidden="true" />{t('Not today any more')}</button>
    {/if}
  </div>
{/if}
<!-- «Angefangen» (Noah 02.12.2026, Warteliste 1): without a trip card on Heute the list of what you began has its door here, in the line's place;
     with a trip card the card has it (TourKarte). Nothing is drawn while only the line's own trip is open. -->
{#if !banner && !cardId}
  <div class="more" data-weiter-more><InProgress current={lead?.id ?? null} light /></div>
{/if}

<style>
  .more {
    margin: 0 0 14px;
  }
  .more:not(:has(.pill)) {
    display: none;
  }
  .continue {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    margin: 0 0 14px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--row);
    padding: 8px 14px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    color: var(--ink);
    text-decoration: none;
  }
  .row :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .row.eve {
    background: var(--hi-soft);
    border-color: var(--hi-soft);
  }
  .tx {
    display: grid;
    /* v0.137.0 (Durchklick DK7a): a long name without spaces breaks instead of pushing «Continue» out */
    grid-template-columns: minmax(0, 1fr);
    flex: 1;
    min-width: 0;
    gap: 2px;
    overflow-wrap: break-word;
  }
  b {
    font-size: var(--fs-body);
    font-weight: 600;
  }
  small {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .k {
    color: var(--hi);
    font-weight: 600;
  }
  /* v0.125.0 TZ-1: the state pill and the step on one line (wrapping on a narrow phone) */
  .sl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px var(--sp-2);
  }
  /* v0.102.0 P4 (T1): the soft band on Touren */
  .row.band {
    min-width: 0;
    gap: 14px;
    min-height: 68px;
    padding: 12px 14px 12px 16px;
    border-color: transparent;
    background: var(--hi-soft);
    box-shadow: none;
  }
  .ic {
    display: grid;
    flex: none;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: var(--r-ctl);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .row.band .ic :global(svg) {
    color: var(--hi-ink);
  }
  .row.band b {
    font-size: var(--fs-sub);
  }
  .pk {
    font-weight: 400;
  }
  .gob {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 0 12px 0 16px;
    border-radius: var(--r-ctl);
    background: var(--hi);
    color: var(--hi-ink);
    font-weight: 600;
  }
  .row.band .gob :global(svg) {
    color: var(--hi-ink);
  }
  /* a small phone: the text gets the room of the icon */
  @media (max-width: 379px) {
    .row.band {
      gap: 10px;
      padding-inline: 12px;
    }
    .row.band .ic {
      display: none;
    }
  }
  .away {
    display: inline-flex;
    align-items: center;
    justify-self: end;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 12px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .away:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
  .row:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
</style>
