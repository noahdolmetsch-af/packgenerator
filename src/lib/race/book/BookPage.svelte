<script>
  /**
   * The route book as a page of its own (Noah 13.12.2026 «2a»): own header like the first book, the tabs «Where am I?» and «Info»,
   * no tabs of the race above it (a way back to the race is in the path). Reads the book data kept on this device (`bookstore.js`).
   * More tabs (time plan, calls, gaps, climbs, book) follow as their own packages.
   */
  import { untrack } from 'svelte';
  import Crumb from '../../flow/kit/Crumb.svelte';
  import BookJetzt from './BookJetzt.svelte';
  import BookList from './BookList.svelte';
  import BookPlan from './BookPlan.svelte';
  import BookCalls from './BookCalls.svelte';
  import BookClimbs from './BookClimbs.svelte';
  import BookGaps from './BookGaps.svelte';
  import BookInfo from './BookInfo.svelte';
  import BookBuild from './BookBuild.svelte';
  import { raceHref } from '../parts.js';
  import { t, num } from '../../i18n.svelte.js';
  import '../race.css';

  let { ctx, stored } = $props();
  const book = $derived(stored.data);
  const id = $derived(ctx.trip.id);
  // a book from a file (not made by the app) that is another length than the route of the race: say so and lead to the route (Noah 14.12.2026 «1-5a», 4a)
  const routeOff = $derived(!book.meta?.auto && Number(ctx.route?.km) > 0 && Math.abs(book.k1 - ctx.route.km) / ctx.route.km > 0.015);
  let tab = $state('now');
  // the kilometre stays when you change the tab; a climb sends you back to «Where am I?» at its foot
  let km = $state(untrack(() => Math.max(book.k0, Math.min(book.k1, Math.round(Number(ctx.race?.currentKm) || 0)))));
  const TABS = $derived([
    ['now', t('Where am I?|buch')],
    ['plan', t('Time plan|buch')],
    ['calls', t('Calls|buch')],
    ['climbs', t('Climbs|buch')],
    ['gaps', t('Gaps|buch')],
    ['book', t('Book|buch')],
    ['info', t('Info|buch')],
  ]);
</script>

<div class="rc bk-page" data-page="race-routenbuch" data-bk-page>
  <Crumb path={[{ href: '#/trips', label: t('Trips|place') }, { href: '#/race', label: t('Races') }, { href: raceHref(id, 'plan'), label: ctx.trip.title }]} here={t('Route book')} />
  <h1 class="rc-h1" tabindex="-1" data-page-title>{ctx.trip.title}: {t('Route book')}</h1>
  <p class="rc-intro">{t('{km} km, the places of the book by kilometre. Everything stays on this device.|buch', { km: Math.round(book.k1 - book.k0) })}</p>
  <BookBuild {ctx} {stored} only="changed" />
  {#if routeOff}
    <p class="bk-off" role="status" data-bk-route-off>{t('The book is {a} km long, the route of the race {b} km. Load the same route under «Prepare»; then everything fits.|buch', { a: num(Math.round(book.k1)), b: num(Math.round(ctx.route.km)) })} <a href={raceHref(id, 'prepare')} data-bk-route-load>{t('Prepare ›|buch')}</a></p>
  {/if}
  <nav class="rc-tabs" aria-label={t('Parts of the book|buch')}>
    {#each TABS as [k, name] (k)}
      <button type="button" class="rc-tab" aria-current={tab === k ? 'page' : undefined} onclick={() => (tab = k)} data-bk-tab={k}>{name}</button>
    {/each}
  </nav>
  {#if tab === 'now'}<BookJetzt {book} bind:km />{:else if tab === 'plan'}<BookPlan {book} {id} {ctx} />{:else if tab === 'calls'}<BookCalls {book} {id} start={ctx.trip.startDate ?? ''} />{:else if tab === 'climbs'}<BookClimbs {book} pick={(k) => { km = Math.round(k * 10) / 10; tab = 'now'; }} />{:else if tab === 'gaps'}<BookGaps {book} />{:else if tab === 'book'}<BookList {book} pick={(k) => { km = k; tab = 'now'; }} />{:else}<BookInfo {id} {stored} {ctx} />{/if}
</div>

<style>
  .bk-off { margin: var(--sp-2) 0; color: var(--ink-3); font-size: var(--fs-small); }
</style>
