<script>
  import { UNDO_MS } from '../ui/undo.js';
  /**
   * TZ-2 «Fest nach der Fahrt» (mockup TZ2 Tour-Kopf, Noah 13.10.2026 «1-5 a», «TZ1–TZ3 freigegeben»):
   * the band under the step bar of a trip says what its state means here and offers the next step,
   * in the colour of the state (tokens --st-*), always with icon and words:
   *   plan   «Geplant: alles bleibt änderbar.» · Als Vorlage speichern (Plan only)
   *          Impeccable 18.10.2026 (Planen 3): one line «Alles bleibt änderbar, bis du losfährst.» with the
   *          quiet link «Als Vorlage speichern» on the right
   *   done   «Abgeschlossen am 1. Okt.: so bist du gefahren.» the list is fixed · Rückblick ausfüllen · Wieder öffnen
   *          the date passed, never ended: «Datum vorbei. Bist du gefahren?» · Ja · Nicht gefahren
   *   rated  «Bewertet: Rückblick gespeichert am 6. Sept.» · Als Vorlage speichern · Rückblick ändern
   * The buttons are normal ones: the one main button of the page stays in the MainBar.
   * info: tripStateInfo(); debrief: the trip's debrief or null; ontemplate: opens «Save as template»
   * (null: none here); bike: a trip with a bike (the words say «bike» only then).
   */
  import { Pencil, Flag, Star, Undo2, ChevronRight } from '@lucide/svelte';
  import { t, locale } from '../i18n.svelte.js';
  import { tripEnd } from '../tripstate.js';
  import { tabHref } from '../tabs.js';
  import { openTrip } from '../nav.js';
  import Btn from '../ui/Btn.svelte';
  import { asksRide, isUnconfirmed } from './fixed.js';
  import { tz2, askReopen } from './reopen.svelte.js';
  import FrageTour from './FrageTour.svelte';

  // quietPlan (Tour-Seite, Noah 24.11.2026 «1-5a»): the plan band «Alles bleibt änderbar» is not drawn (only while «Reopened … Undo» shows); its sentence moved into «Ready to go?»
  // line (Tour-Seite, Noah 24.11.2026 «1-5a»): a rated trip is one line «Bewertet · 28. Sept.   Rückblick ändern ›»
  let { trip, info, debrief = null, tab = 'plan', ontemplate = null, bike = true, quietPlan = false, line = false } = $props();
  const oneLine = $derived(line && info?.state === 'rated');
  const ICON = { plan: Pencil, done: Flag, rated: Star };
  const Icon = $derived(ICON[ask || unconf ? 'done' : info?.state]);
  const ask = $derived(asksRide(info));
  // after 14 days without an answer the app stops asking; the trip stays «not confirmed» and a single «Yes» is still possible (Noah «4b» 21.12.2026)
  const unconf = $derived(isUnconfirmed(info));
  // the question is a «done»-coloured band (flag) on every tab, the quiet plan line only on Plan
  const kind = $derived(ask || unconf ? 'done' : info?.state);
  const day = (iso) => (iso ? new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' }) : '');
  // the day it ended: «Tour beenden» or «Ja» (finished), else its last day
  const endedOn = $derived(day(typeof trip.finished === 'string' ? trip.finished : tripEnd(trip)));
  const ratedOn = $derived(day(debrief?.doneAt ?? debrief?.updatedAt ?? null));
  const debriefHref = $derived(tabHref('debrief', trip));
  // a trip packed in the app waits for its debrief (an imported ride without a list gets «Kurz bewerten» later)
  const canDebrief = $derived(!!trip.entries?.length && !trip.noDebrief);
  const undoHere = $derived(tz2.done?.id === trip.id ? tz2.done : null);
  // the plan band on Plan only (on the packing day it would only repeat itself); done and rated everywhere
  const shown = $derived(!!Icon && !info.early && (info.state !== 'plan' || ask || unconf || (tab === 'plan' && (!quietPlan || !!undoHere))));
  let timer;
  $effect(() => {
    if (!undoHere) return;
    clearTimeout(timer);
    timer = setTimeout(() => (tz2.done = null), UNDO_MS);
    return () => clearTimeout(timer);
  });
  // the answer's Undo shows here, in the band of the trip (FrageTour.svelte); Heute and the list use the toast
  const answered = (text, undo) => (tz2.done = { id: trip.id, text, undo });
  async function undo() {
    const u = tz2.done;
    tz2.done = null;
    await u?.undo?.();
  }
</script>

{#if shown}
  <section class="stn {kind}" class:one={(info.state === 'plan' && !ask && !unconf) || oneLine} class:rline={oneLine} data-state={kind} data-rated-line={oneLine ? '' : undefined} data-ask={ask ? '' : undefined} aria-labelledby="stn-h">
    <span class="ic" aria-hidden="true"><Icon size={22} fill={info.state === 'rated' ? 'currentColor' : 'none'} /></span>
    <div class="tx">
      {#if ask}
        <h2 id="stn-h">{bike ? t('Date passed. Did you ride?') : t('Date passed. Did you go?')}</h2>
        <p>{bike ? t('«Yes» ends the trip and fixes its packing list, then the debrief comes. «Not ridden» takes it out of your trips.') : t('«Yes» ends the trip and fixes its packing list, then the debrief comes. «Did not happen» takes it out of your trips.')} {t('Until you answer, it does not count as ridden.')}</p>
      {:else if unconf}
        <h2 id="stn-h">{bike ? t('Not confirmed: did you ride this trip?') : t('Not confirmed: did this happen?')}</h2>
        <p>{t('The date passed more than two weeks ago, so the app stopped asking. It does not count as ridden. One tap on «Yes» puts it right.')}</p>
      {:else if info.state === 'plan'}
        <h2 id="stn-h">{bike ? t('Everything stays changeable until you set off.') : t('Everything stays changeable until you leave.')}</h2>
      {:else if info.state === 'done'}
        <h2 id="stn-h">{bike ? t('Completed on {date}: this is how you rode.', { date: endedOn }) : t('Completed on {date}: this is how it went.', { date: endedOn })}</h2>
        <p>{t('The packing list is fixed now.')}{#if canDebrief}{' '}{t('A debrief takes 2 minutes and improves the next trip.')}{/if}</p>
      {:else if oneLine}
        <h2 id="stn-h">{ratedOn ? t('Rated · {date}', { date: ratedOn }) : t('Rated|state')}</h2>
      {:else}
        <h2 id="stn-h">{ratedOn ? t('Rated: debrief saved on {date}', { date: ratedOn }) : t('Rated: debrief saved.')}</h2>
        <p>{t('The learnings help the next trip.')}{#if ontemplate}{' '}{t('As a template you take the list with all changes from the debrief.')}{/if}</p>
      {/if}
      {#if undoHere}<p class="und" role="status"><span>{undoHere.text}</span> <button type="button" class="tp-link" onclick={undo}><Undo2 size={16} aria-hidden="true" />{t('Undo')}</button></p>{/if}
    </div>
    <div class="rowacts" class:rwrap={info.state === 'done' || info.state === 'rated'}>
      {#if ask || unconf}
        <div class="frg"><FrageTour {trip} {bike} onanswered={answered} /></div>
      {:else if info.state === 'plan'}
        {#if ontemplate}<button type="button" class="btn btn-link tpl" onclick={ontemplate}>{t('Save as template')}</button>{/if}
      {:else if info.state === 'done'}
        {#if canDebrief && tab !== 'debrief'}<Btn label={t('Fill in the debrief')} href={debriefHref} onclick={() => openTrip(trip.id)} />{/if}
        <Btn label={t('Reopen')} onclick={() => askReopen(trip)} />
        <Btn label={t('Not done|item')} onclick={() => import('./nichtgefahren.js').then((m) => m.notRidden(trip, trip.title || ''))} />
      {:else if oneLine}
        <a class="btn btn-link tpl" href={debriefHref} onclick={() => openTrip(trip.id)} data-change-debrief>{t('Change debrief')}<ChevronRight size={16} aria-hidden="true" /></a>
      {:else}
        {#if ontemplate}<Btn label={t('Save as template')} onclick={ontemplate} />{/if}
        <Btn label={t('Change debrief')} href={debriefHref} onclick={() => openTrip(trip.id)} />
      {/if}
    </div>
  </section>
{/if}

<style>
  .stn {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-3) var(--sp-4);
    margin: var(--sp-3) 0 0;
    padding: var(--sp-3) var(--sp-4);
    border-left: 4px solid var(--st-line);
    border-radius: var(--r-ctl);
    background: var(--st-soft);
    color: var(--ink);
  }
  .plan {
    --st-ink: var(--st-plan);
    --st-soft: var(--st-plan-soft);
    --st-line: var(--st-plan-line);
  }
  .done {
    --st-ink: var(--st-done);
    --st-soft: var(--st-done-soft);
    --st-line: var(--st-done-line);
  }
  .rated {
    --st-ink: var(--st-rated);
    --st-soft: var(--st-rated-soft);
    --st-line: var(--st-rated-line);
  }
  /* Planen 3: the plan note is one calm line, the link on the right (also on a phone) */
  .stn.one {
    gap: 0 var(--sp-3);
    padding-block: var(--sp-1);
  }
  /* the words keep a readable width; on a very small phone the link goes under them */
  .stn.one .tx {
    flex: 1 1 120px;
  }
  .stn.one .ic {
    align-self: center;
    margin-top: 0;
  }
  .stn.one h2 {
    font-weight: 600;
    font-size: var(--fs-small);
  }
  .stn.one .rowacts {
    flex: none;
    width: auto;
    margin-left: auto;
  }
  /* Tour-Seite: the rated line stays one line, also on a phone («Bewertet · 28. Sept.» left, «Rückblick ändern ›» right) */
  .stn.rline {
    flex-wrap: nowrap;
    align-items: center;
  }
  .stn.rline .tx {
    flex: 1 1 auto;
  }
  .stn.rline h2 {
    white-space: nowrap;
  }
  .stn.rline .ic {
    align-self: center;
    margin-top: 0;
  }
  /* «Bist du gefahren?»: FrageTour draws up to two siblings (the line «Ich sehe eine Fahrt …» and the buttons); .rowacts does not wrap,
     so the line sat as a narrow column left of the buttons and ran out past the screen edge (Noah 27.12.2026, Handy). Own wrapping box: line above, buttons under it */
  .frg {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 6px 8px;
    min-width: 0;
    max-width: min(100%, 30rem);
  }
  /* done / rated: «Rückblick ausfüllen», «Wieder öffnen», «Nicht gemacht» are three labels that never wrap (Btn); on a phone they ran out past the
     edge and over each other (Noah 27.12.2026). They wrap into rows instead and share the width of their row. */
  @media (max-width: 719px) {
    .rowacts.rwrap {
      flex-wrap: wrap;
    }
    .rowacts.rwrap > :global(.btn:not(.dots):not(.btn-link)) {
      flex: 1 1 auto;
      min-width: max-content;
    }
  }
  .frg > :global(.seen) {
    text-align: left;
  }
  .tpl {
    min-height: var(--tap);
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .ic {
    display: grid;
    flex: none;
    place-items: center;
    align-self: flex-start;
    margin-top: 2px;
    color: var(--st-ink);
  }
  .tx {
    flex: 1 1 320px;
    min-width: 0;
  }
  h2 {
    margin: 0;
    font: 700 var(--fs-card) / 1.35 var(--font-body);
    overflow-wrap: break-word;
  }
  p {
    margin: 2px 0 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .und {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    color: var(--ink);
  }
  /* the buttons: the kit's .rowacts (app.css): right on a computer, under the words on a phone;
     there the icon stays beside the words */
  @media (max-width: 719px) {
    .stn:not(.one) {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: start;
    }
  }
  /* a phone turned sideways keeps the band low (as TripBand, v0.30.1 D6): the plan band goes (it only
     explains), the others keep their title and buttons */
  @media (max-height: 500px) {
    .stn.plan {
      display: none;
    }
    .stn {
      margin-top: 6px;
      padding: 6px var(--sp-3);
    }
    .tx > p:not(.und) {
      display: none;
    }
  }
  @media print {
    .stn {
      display: none;
    }
  }
</style>
