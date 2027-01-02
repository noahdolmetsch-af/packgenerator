<script>
  /**
   * The route block of «New trip» for the bike sports (Noah 05.12.2026 «1a 2a 3a 4a 5a»): under «Sport» the routes that fit the sport
   * (own routes of your trips and the suggestions of the app), each with the short reasons why it fits you. «Take this route» does not
   * make the trip: it puts name, day, days and the route into the window, and «Create trip» makes it as always.
   * The data loads when the block shows (the suggestions are big) and the rows come first without the reasons.
   * More ways to a route (komoot, Ride with GPS, SchweizMobil, a GPX file): the window «Find a route» (RouteFinden.svelte).
   */
  import { onMount } from 'svelte';
  import { MapPin, ExternalLink, Upload } from '@lucide/svelte';
  import { db } from '../db.js';
  import RouteBlock from './RouteBlock.svelte';
  import { loadAllTours, loadRouteBasis } from './laden.js';
  import { ownRoutes, routeCopy, reasonChips } from './finden.js';
  import { routesForSport, orderRoutes, chosenOf, hoursParts } from './sportroutes.js';
  import { whyOf, filterTours, snowOf } from '../vorschlaege/regeln.js';
  import { loadWetter, bestDay, dateOfChoice } from '../vorschlaege/wetter.js';
  import { routeOfTour, planDefaults } from '../vorschlaege/planen.js';
  import { ridingHours } from '../route.js';
  import { komootFindUrl, komootSport } from '../komoot.js';
  import { schweizMobilUrl } from '../sk/links.js';
  import { readRouteFile, splitRoute } from '../route/fromgpx.js';
  import { localDay } from '../localday.js';
  import { t, locale, lang } from '../i18n.svelte.js';

  // komootLink: false when the window shows «Tour from komoot» itself right under the block (Noah «4a» 02.01.2027: komoot once)
  let { trips = [], sport = 'cycling', picked = null, onpick, onclear, onfull = null, onleave = null, komootLink = true } = $props();

  const today = localDay();
  const month = Number(today.slice(5, 7));
  const FIRST = 3; // the rows at first
  const STEP = 5; // «Show more»
  const MAX_ROWS = 20;
  let all = $state.raw(null); // the tours of the suggestions in the order above; null while they load
  let ctx = $state.raw(null);
  let wx = $state.raw(null);
  let tab = $state('app'); // app | own
  let shown = $state(FIRST);
  let msg = $state('');

  const own = $derived(ownRoutes(trips));
  const apps = $derived(all ? routesForSport(all, sport) : []);
  const list = $derived((tab === 'own' ? own.map((r) => ({ ...r, src: 'own' })) : apps.map((r) => ({ ...r, src: 'app' }))));
  const visible = $derived(list.slice(0, Math.min(shown, MAX_ROWS)));
  const more = $derived(Math.max(0, Math.min(list.length, MAX_ROWS) - visible.length));
  const tabs = $derived(own.length ? [{ key: 'app', label: t('Suggestions of the app') }, { key: 'own', label: `${t('My routes')} (${own.length})` }] : []);

  onMount(async () => {
    const [tours, basis] = await Promise.all([loadAllTours().catch(() => []), loadRouteBasis(today, month)]);
    ctx = basis.ctx;
    // nearest first; what the page «Tour suggestions» prefers (difficult fitness, no snow) comes first, the rest follows (snow-bound last)
    all = orderRoutes(filterTours(tours, { conds: [], techs: [], home: ctx.home, hidden: basis.hidden, pace: ctx.pace }), (x) => snowOf(x, month) === 'likely');
  });

  // the weather only for the rows you see (one request, kept for a few hours)
  let sig = '';
  $effect(() => {
    const rows = visible;
    const s = rows.map((r) => r.id).join(',');
    if (!ctx || !rows.length || s === sig) return;
    sig = s;
    loadWetter(db, rows).then((w) => (wx = w ?? wx)).catch(() => {});
  });
  // another sport starts again at the first rows
  $effect(() => {
    sport;
    shown = FIRST;
  });

  const nf = (n) => Math.round(n).toLocaleString('de-CH');
  const hoursText = (h) => {
    const { h: hh, min } = hoursParts(h);
    if (!hh) return t('{min} min', { min });
    return min ? t('{h} h {min}', { h: hh, min }) : t('{h} h|tour', { h: hh });
  };
  const dayText = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'long' });
  const metaOf = (r) => [`${nf(r.km)} km · ${nf(r.up)} Hm`, r.days > 1 ? t('{n} days', { n: r.days }) : '', r.src === 'own' && r.date ? r.date.slice(0, 4) : ''].filter(Boolean).join(' · ');
  const chipsOf = (r) => (ctx ? reasonChips(whyOf(r, ctx), { t, hoursText, best: wx && r.src === 'app' ? bestDay(r, wx, today) : null, dayText }) : []);
  const rowOf = (r) => ({ id: r.id, name: r.title, meta: metaOf(r), chips: chipsOf(r), tag: r.src === 'own' ? t('My route') : '', href: r.src === 'app' ? `#/trips/vorschlaege/${r.id}` : undefined });
  const rows = $derived(visible.map(rowOf));
  const pickedRow = $derived(picked ? { id: picked.id, name: picked.name, meta: picked.metaLine ?? '', chips: picked.chips ?? [] } : null);

  function choose(row) {
    const r = list.find((x) => x.id === row.id);
    if (!r) return;
    const isOwn = r.src === 'own';
    const base = isOwn ? { route: routeCopy(r), name: r.title, start: dateOfChoice('weekend', today), days: r.days } : { route: routeOfTour(r), ...planDefaults(r, wx, today) };
    const days = Math.max(1, Number(base.days) || 1);
    const chosen = chosenOf(r, { ...base, days, hours: ridingHours(base.route, days, ctx?.pace ?? null) });
    onpick?.({ ...chosen, metaLine: metaOf(r), chips: chipsOf(r) });
  }

  async function pickGpx(e) {
    msg = '';
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    try {
      const { route } = splitRoute(await readRouteFile(file));
      const days = 1;
      onpick?.({ ...chosenOf({ src: 'own', id: null }, { route, name: route.name || '', start: dateOfChoice('weekend', today), days, hours: ridingHours(route, days, ctx?.pace ?? null) }), metaLine: `${nf(route.km)} km · ${nf(route.gainM)} Hm`, chips: [] });
    } catch (err) {
      msg = err?.message || t('This file could not be read.');
    }
  }
  const komoot = $derived(komootFindUrl(null, komootSport('bikepacking')));
  const sm = $derived(schweizMobilUrl(lang.v));
  const titleOf = $derived(t('Route|block'));
  const emptyText = $derived(tab === 'own' ? t('You have no route of your own yet. Load a GPX file below, or plan one with komoot.') : all === null ? '' : t('No route found for this sport. Plan a new one below.'));
</script>

<RouteBlock
  id="velo-routen"
  title={titleOf}
  sub={all && apps.length ? t('Nearest and best fitting first') : ''}
  {rows}
  loading={all === null && tab === 'app'}
  empty={emptyText}
  picked={pickedRow}
  {tabs}
  {tab}
  ontab={(k) => ((tab = k), (shown = FIRST))}
  onpick={choose}
  {onclear}
  onlook={() => onleave?.()}
  moreCount={more}
  onmore={() => (shown = Math.min(MAX_ROWS, shown + STEP))}
  changeLabel={t('Other route')}
>
  {#snippet links()}
    <p class="vr-new"><span>{t('New route')}:</span>
      {#if komootLink}<a href={komoot} target="_blank" rel="noopener noreferrer"><MapPin size={14} aria-hidden="true" />komoot<ExternalLink size={14} aria-hidden="true" /></a>{/if}
      <a href={sm} target="_blank" rel="noopener noreferrer"><MapPin size={14} aria-hidden="true" />SchweizMobil<ExternalLink size={14} aria-hidden="true" /></a>
      <label class="vr-gpx" data-route-gpx><Upload size={14} aria-hidden="true" />{t('GPX file')}<input type="file" accept=".gpx,application/gpx+xml" onchange={pickGpx} hidden /></label>
      {#if onfull}<button type="button" class="vr-all" data-route-find onclick={() => onfull()}>{t('More ways ›')}</button>{/if}
    </p>
    <p class="vr-all-link"><a href="#/trips/vorschlaege" data-route-all onclick={() => onleave?.()}>{t('All suggestions with filters ›')}</a></p>
    {#if msg}<p class="vr-err" role="alert">{msg}</p>{/if}
  {/snippet}
</RouteBlock>

<style>
  .vr-new { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; margin: 0; font-size: var(--fs-small); color: var(--ink-2); }
  .vr-new a, .vr-gpx, .vr-all { display: inline-flex; align-items: center; gap: 4px; min-height: var(--tap); color: var(--ink); text-decoration: underline; cursor: pointer; background: none; border: 0; padding: 0; font: inherit; }
  .vr-all-link { margin: 0; font-size: var(--fs-small); }
  .vr-all-link a { display: inline-flex; align-items: center; min-height: var(--tap); }
  .vr-err { margin: 0; color: var(--bad); font-size: var(--fs-small); }
</style>
