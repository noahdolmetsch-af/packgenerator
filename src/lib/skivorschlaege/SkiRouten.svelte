<script>
  /**
   * The route block of «New trip» for ski touring (Noah 05.12.2026 «1-5a»): under «Sport» the question «Which mountain?» with the routes of the
   * app (SAC and swisstopo): your wish tours first with the tag «Wish tour», then the suggestions that fit you, each with the climb, the grade,
   * the time at your pace and the journey as short facts. «Take this route» does not make the trip: it puts the peak, the days (a hut = 2) and the
   * route into the window, and «Create trip» makes it as always. After the choice the numbers of the weather model for the day of the tour stand
   * under the row (fresh snow, freezing level, snow depth, wind), never a rating; the avalanche bulletin is a link.
   * The shared look is routen/RouteBlock.svelte (the same block as for the bike sports). The routes (600 KB) load when the block shows.
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { ExternalLink } from '@lucide/svelte';
  import { db } from '../db.js';
  import { HOME_PLACE } from '../know.js';
  import { GB_KEY, bookOf } from '../gipfelbuch.js';
  import { skiQuery } from '../ski/skidb.js';
  import { localDay } from '../localday.js';
  import RouteBlock from '../routen/RouteBlock.svelte';
  import { routesOf, FILTER_KEY, HIDDEN_KEY, cleanFilter, visitedOf, pastOf, usualHm, hm as hmParts, sacUrl, BULLETIN_URL } from './regeln.js';
  import { paceOf } from './genauer.js';
  import { loadWetter, numbersOf } from './wetter.js';
  import { orderedRoutes, daysOf, metaOf, chipsOf, dayNumbers, MAX_ROWS } from './neuetour.js';
  import { t, tn, locale } from '../i18n.svelte.js';

  let { day = '', picked = null, onpick, onclear, onfirst = null, onleave = null } = $props();

  const today = localDay();
  const FIRST = 3; // the rows at first
  const STEP = 5; // «Show more»
  let routes = $state.raw(null); // null while the data loads
  let wx = $state.raw(null);
  let shown = $state(FIRST);

  // your data (only read): the home place, the summit book, your ski tours and wish tours, the routes you hid, the filter of the suggestions page
  const skiQ = skiQuery();
  const homeQ = liveQuery(async () => (await db.settings.get(HOME_PLACE))?.value ?? null);
  const hiddenQ = liveQuery(async () => (await db.settings.get(HIDDEN_KEY))?.value ?? null);
  const bookQ = liveQuery(async () => (await db.settings.get(GB_KEY))?.value ?? null);
  const home = $derived($homeQ?.lat != null ? $homeQ : null);
  const hidden = $derived(Array.isArray($hiddenQ?.hidden) ? $hiddenQ.hidden : []);
  const trips = $derived($skiQ?.trips ?? []);
  const wishes = $derived($skiQ?.wishes ?? []);
  const gone = $derived(pastOf(trips, today));
  const ctx = $derived({ home, hidden: new Set(hidden), visited: visitedOf(bookOf($bookQ), gone), usual: usualHm(gone) });
  const pace = $derived(paceOf(trips));
  const flt = (() => {
    try {
      return cleanFilter(JSON.parse(localStorage.getItem(FILTER_KEY) || 'null'));
    } catch {
      return cleanFilter(null);
    }
  })();

  onMount(async () => {
    routes = routesOf((await import('./data/routen.js')).default);
  });

  const list = $derived(routes ? orderedRoutes({ routes, wishes, flt, ctx, seed: today }) : []);
  const visible = $derived(list.slice(0, Math.min(shown, MAX_ROWS)));
  const more = $derived(Math.max(0, Math.min(list.length, MAX_ROWS) - visible.length));
  // the first route is the one «Suggestion in a minute» takes when no mountain was chosen
  $effect(() => {
    if (list.length) onfirst?.(list[0].r);
  });

  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '’');
  const hText = (min) => {
    const p = hmParts(min);
    return p.m ? t('{h} h {m} min|vs', { h: p.h, m: p.m }) : t('{h} h|vs', { h: p.h });
  };
  const wayText = (m) => (m >= 60 ? t('{h} h {m} min|vs', { h: Math.floor(m / 60), m: m % 60 }) : t('{m} min|vs', { m }));
  const fmts = { t, hText, wayText, fmt };
  const rowOf = ({ r, wish }) => ({ id: r.id, name: r.peak, meta: metaOf(r, pace, fmts), chips: chipsOf(r, ctx, fmts), tag: wish ? t('Wish tour|ski') : '', href: `#/trips/vorschlaege/${r.id}` });
  const rows = $derived(visible.map(rowOf));

  function choose(row) {
    const item = list.find((x) => x.r.id === row.id);
    if (!item) return;
    const r = item.r;
    // the route stays whole in the pick: the trip is made from it when you tap «Create trip» (TripDialog)
    onpick?.({ id: r.id, src: 'ski', name: r.peak, start: '', days: daysOf(r), hours: null, skiRoute: r, metaLine: row.meta, chips: row.chips });
  }
  const pickedRow = $derived(picked?.skiRoute ? { id: picked.id, name: picked.name, meta: picked.metaLine ?? '', chips: picked.chips ?? [] } : null);

  // the numbers of the weather model for the day of the tour (only for the chosen route)
  $effect(() => {
    const r = picked?.skiRoute;
    if (!r) return;
    let live = true;
    loadWetter(db, [r]).then((w) => live && (wx = w)).catch(() => {});
    return () => (live = false);
  });
  const nums = $derived(picked?.skiRoute && wx ? dayNumbers(numbersOf(wx.data, picked.skiRoute, today), day) : null);
  const dayLong = $derived(day ? new Date(`${day}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }) : '');
  const numLine = $derived.by(() => {
    if (!nums?.day) return '';
    const parts = [];
    if (nums.snowCm != null) parts.push(t('Fresh snow {cm} cm', { cm: Math.round(nums.snowCm) }));
    if (nums.freezeM != null) parts.push(t('Freezing level {m} m', { m: fmt(nums.freezeM) }));
    if (nums.snowDepthCm != null) parts.push(t('Snow depth in the model {cm} cm', { cm: nums.snowDepthCm }));
    if (nums.windKmh != null) parts.push(t('Wind {n} km/h', { n: Math.round(nums.windKmh) }));
    return parts.join(' · ');
  });
  const empty = $derived(routes === null ? '' : t('No route found. Look at all the suggestions with the filters below.'));
</script>

<RouteBlock
  id="ski-routen"
  title={t('Which mountain?')}
  sub={routes && list.length ? t('Your wish tours first, then the suggestions that fit you') : ''}
  {rows}
  loading={routes === null}
  {empty}
  picked={pickedRow}
  onpick={choose}
  {onclear}
  onlook={() => onleave?.()}
  moreCount={more}
  onmore={() => (shown = Math.min(MAX_ROWS, shown + STEP))}
  changeLabel={t('Other mountain')}
>
  {#snippet selected()}
    <div class="sr-num" data-ski-numbers>
      {#if nums?.day && numLine}
        <p><b>{dayLong}</b> · {numLine}</p>
        <p class="sr-fine">{t('Numbers of the weather model for the day of the tour, no rating.')}</p>
      {:else if nums && !nums.day}
        <p class="sr-fine">{t('The weather model reaches only today and the next two days. For this day there are no numbers yet.')}</p>
      {/if}
      <p class="sr-fine"><a href={BULLETIN_URL} target="_blank" rel="noopener noreferrer" data-ski-bulletin>{t('Read the avalanche bulletin yourself')}<ExternalLink size={14} aria-hidden="true" /></a>
        {#if picked?.skiRoute}{' · '}<a href={sacUrl(picked.skiRoute)} target="_blank" rel="noopener noreferrer">{t('Route at the SAC')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}</p>
    </div>
  {/snippet}
  {#snippet links()}
    <p class="sr-all"><a href="#/trips/vorschlaege/ski" data-ski-all onclick={() => onleave?.()}>{t('All suggestions with map and filters ›')}</a></p>
  {/snippet}
</RouteBlock>

<style>
  .sr-num { display: grid; gap: 4px; margin: 0; }
  .sr-num p { margin: 0; font-size: var(--fs-small); color: var(--ink-2); }
  .sr-num b { color: var(--ink); }
  .sr-fine { color: var(--ink-3); }
  .sr-fine a, .sr-all a { display: inline-flex; align-items: center; gap: 4px; min-height: var(--tap); color: var(--ink); text-decoration: underline; }
  .sr-all { margin: 0; font-size: var(--fs-small); }
</style>
