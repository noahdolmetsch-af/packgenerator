<script>
  /**
   * «Bist du gefahren?» (Noah 21.12.2026 «1b 2d 3a 4b», Thread «Vergangene geplante Touren nachfragen», docs/decisions/tour-nachfragen.md):
   * the question of a planned trip whose last day passed. ONE component for every place that asks (Heute, the list of trips, the trip's page),
   * so the words, the buttons and the Undo are the same everywhere. A trip that waits for the answer does not count as ridden (tripstate.js).
   *   «Yes» ends the trip on its last day (with a ride the app saw: «Yes, that was it»), «Not ridden» takes it out of the trips,
   *   «Different …» opens the window for «Moved» (new start day) and «Only a part» (days ridden). Every answer offers Undo.
   * trip: the trip; bike: false for a trip without a bike («Did not happen»); onanswered(text, undo): where the Undo is shown (default: the toast).
   * compact: no suggestion line above the buttons (a row of the list shows it as its own line).
   */
  import { t, tn, num, locale } from '../i18n.svelte.js';
  import { hasBike } from '../domains.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { answerTrip } from './reopen.svelte.js';
  import { vorschlagFuer } from './fahrtvorschlag-lesen.js';
  import FrageSheet from './FrageSheet.svelte';

  let { trip, bike = undefined, onanswered = null, compact = false } = $props();
  const isBike = $derived(bike ?? hasBike(trip));
  let sheet = $state(false);
  let busy = $state(false);
  let vorschlag = $state(null);
  $effect(() => {
    const tr = $state.snapshot(trip);
    let live = true;
    vorschlagFuer(tr)
      .then((v) => live && (vorschlag = v))
      .catch(() => live && (vorschlag = null));
    return () => (live = false);
  });
  const SOURCE = { strava: 'Strava', watch: 'Uhr|source', file: 'Datei|source', rec: 'Aufnahme|source' };
  const day = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const seen = $derived(
    vorschlag
      ? vorschlag.km
        ? t('I saw a ride: {km} km ({from}, {date}). Was that the trip?', { km: num(vorschlag.km), from: t(SOURCE[vorschlag.source]), date: day(vorschlag.days[0]) })
        : t('I saw a ride ({from}, {date}). Was that the trip?', { from: t(SOURCE[vorschlag.source]), date: day(vorschlag.days[0]) })
      : '',
  );
  const say = (text, undo) => (onanswered ? onanswered(text, undo) : offerDone(text, undo));
  const TEXT = {
    yes: () => t('Saved: you rode {trip}. The list is fixed now.', { trip: trip.title }),
    no: () => (isBike ? t('{trip}: marked as not ridden.', { trip: trip.title }) : t('{trip}: marked as not gone.', { trip: trip.title })),
    moved: (arg) => t('{trip} is planned for {date} now.', { trip: trip.title, date: day(arg) }),
    part: (arg) => tn(arg, '{trip} ended after {n} day. It counts as ridden.', '{trip} ended after {n} days. It counts as ridden.', { trip: trip.title }),
  };
  async function answer(a, arg = null) {
    if (busy) return;
    busy = true;
    try {
      const undo = await answerTrip($state.snapshot(trip), a, arg);
      if (undo) say(TEXT[a](arg), undo);
    } finally {
      busy = false;
    }
  }
</script>

{#if seen && !compact}<p class="seen" data-frage-vorschlag>{seen}</p>{/if}
<span class="fa" data-frage-tour={trip.id}>
  <button type="button" class="btn sm hi" disabled={busy} onclick={() => answer('yes')} data-frage="yes">{vorschlag ? t('Yes, that was it') : t('Yes|rode')}</button>
  <button type="button" class="btn sm" disabled={busy} onclick={() => answer('no')} data-frage="no">{isBike ? t('Not ridden|answer') : t('Did not happen')}</button>
  <button type="button" class="btn sm" disabled={busy} onclick={() => (sheet = true)} data-frage="other">{t('Different …')}</button>
</span>
{#if sheet}<FrageSheet {trip} bike={isBike} onsave={({ answer: a, arg }) => answer(a, arg)} onclose={() => (sheet = false)} />{/if}

<style>
  .seen {
    flex-basis: 100%;
    margin: 0 0 6px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fa {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
  }
  .fa > :global(.btn) {
    min-height: var(--tap);
  }
  @media (max-width: 700px) {
    /* «Yes, that was it» is long: the buttons wrap into a second row instead of squeezing it (its text was cut, Noah 27.12.2026) */
    .fa {
      width: 100%;
    }
    .fa > :global(.hi) {
      flex: 1 1 auto;
      min-width: max-content;
    }
    .fa > :global(:not(.hi)) {
      flex: none;
    }
  }
</style>
