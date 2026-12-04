<script>
  /**
   * «Los» (Abenteuer › Als Nächstes): the day to ride in one card: «Saturday: Fog sea ride», its facts (free time, temperature, fog top)
   * and one button. «Go» opens the window (LosSheet) with everything that will be made; only «Create» saves. After it the card says what
   * was made and points on (the packing list). Without a good day it says why and where to look instead.
   * day: a day of strip() (the picked one) or null; traum: the dream it comes from (or null); home: a home place is set.
   */
  import { Rocket, ListChecks } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, num, locale } from '../i18n.svelte.js';
  import { sortBikes } from '../bikes.js';
  import { homeForecast } from '../home-weather.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { switchTrip } from '../nav.js';
  import Empty from '../ui/Empty.svelte';
  import LosSheet from './LosSheet.svelte';
  import { vorschlag, losAnlegen, labelOf } from './los.js';

  let { day = null, traum = null, home = true } = $props();
  let plan = $state(null);
  let busy = $state(false);
  let msg = $state('');
  let made = $state(null);
  // another day or another dream: the card starts again
  $effect(() => {
    day?.day;
    traum?.id;
    made = null;
    msg = '';
  });

  const wd = $derived(day ? new Date(`${day.day}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'long', timeZone: 'UTC' }) : '');
  const facts = $derived(
    day
      ? [
          day.window ? t('Free {from}–{to}', { from: day.window.from, to: day.window.to }) : '',
          day.wx?.tmax != null ? t('{min} to {max} °C', { min: num(Math.round(day.wx.tmin ?? day.wx.tmax)), max: num(Math.round(day.wx.tmax)) }) : '',
          day.fog?.top != null ? (day.fog.sun ? t('Fog to {m} m, sun above', { m: num(day.fog.top) }) : t('Fog to {m} m', { m: num(day.fog.top) })) : '',
        ].filter(Boolean)
      : [],
  );

  async function open() {
    if (busy || !day) return;
    busy = true;
    msg = '';
    try {
      const [trips, bikes, forecast] = await Promise.all([db.trips.toArray(), db.bikes.toArray(), navigator.onLine ? homeForecast(db).catch(() => null) : null]);
      const p = vorschlag({ lage: day, traum, trips, bikes: sortBikes(bikes.map((b) => ({ ...b }))), forecast });
      if (!p) msg = t('First add a bike: Bikes › «Add bike».');
      else plan = p;
    } finally {
      busy = false;
    }
  }
  async function save({ title, sel }) {
    const [trips, items] = await Promise.all([db.trips.toArray(), db.items.toArray()]);
    const r = await losAnlegen(db, { plan: $state.snapshot({ ...plan, title }), sel, traum: traum ? $state.snapshot(traum) : null, trips, items });
    made = { trip: r.trip, title, n: sel.length };
    offerDone(t('Planned: {name}. Undo takes it back.', { name: title }), async () => {
      await r.undo();
      made = null;
    });
  }
</script>

<section class="card pad los" aria-labelledby="los-title" data-los-karte>
  {#if day}
    <h2 id="los-title"><Rocket size={20} aria-hidden="true" />{t('{day}: {what}', { day: wd, what: labelOf(day, traum) })}</h2>
    {#if facts.length}<p class="facts">{facts.join(' · ')}</p>{/if}
    {#if made}
      <p class="done" role="status" data-los-made>{made.trip ? t('The trip is made, with its packing list.') : t('Done.')}</p>
      {#if made.trip}<a class="btn hi open" href="#/pack" onclick={(e) => { e.preventDefault(); switchTrip(made.trip.id, '#/pack'); }} data-los-open><ListChecks size={16} aria-hidden="true" />{t('Open the packing list')}</a>{/if}
    {:else}
      <button type="button" class="btn hi go" onclick={open} disabled={busy} data-los-go><Rocket size={16} aria-hidden="true" />{t('Go|los')}</button>
      {#if msg}<p class="err" role="alert">{msg} <a href="#/bikes">{t('Bikes|place')}</a></p>{/if}
    {/if}
  {:else}
    <h2 id="los-title"><Rocket size={20} aria-hidden="true" />{t('Go|los')}</h2>
    <Empty size="klein" text={home ? t('No day of this week fits a round yet. Dry weather and about three free hours make one.') : t('The days need your home place for the weather and the light.')} action={home ? { label: t('Your dreams'), href: '#/trips/dreams' } : { label: t('Set the home place'), href: '#/me' }} />
  {/if}
</section>

{#if plan}
  <LosSheet {plan} {traum} onsave={save} onclose={() => (plan = null)} />
{/if}

<style>
  .pad { padding: var(--sp-3); }
  .los { display: grid; gap: var(--sp-2); }
  h2 { display: flex; gap: 8px; align-items: center; margin: 0; font-size: var(--fs-section); font-weight: 700; overflow-wrap: break-word; min-width: 0; }
  h2 :global(svg) { flex: none; color: var(--accent-ink); }
  .facts { margin: 0; color: var(--ink-2); overflow-wrap: break-word; }
  .go, .open { justify-self: start; }
  .done { margin: 0; color: var(--ink); font-weight: 600; }
  .err { margin: 0; color: var(--err, var(--ink)); }
</style>
