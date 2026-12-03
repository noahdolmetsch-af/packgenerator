<script>
  /**
   * Paket C «Ruhig und persönlich»: the one quiet line on top of the pages (not on Heute, rule 11), only
   * when you started something yourself: the Ruhige Ansicht («You are doing: …», nothing else), else the
   * Arbeitsraum (its functions as chips), else a letter of yours whose moment came. Reads little: the
   * trips and the ride ledger only while a closed letter waits. Features load only for a workspace.
   */
  import { liveQuery } from 'dexie';
  import { endCalm, resyncPhone } from './store.js';
  import { Moon, Briefcase, Mail, X } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { SPACE_KEY, CALM_KEY, spaceOf, spaceActive, calmOf, calmOver, calmUntil } from './weniger.js';
  import { LETTERS_KEY, lettersOf, dueLetters } from './spaeter.js';

  let { hash = '' } = $props();
  const today = localDay();
  const q = liveQuery(async () => {
    const [space, calm, letters] = await db.settings.bulkGet([SPACE_KEY, CALM_KEY, LETTERS_KEY]);
    const closed = lettersOf(letters?.value).filter((l) => !l.opened);
    let due = 0;
    if (closed.length) {
      const [trips, km] = await Promise.all([db.trips.toArray(), db.kmBook.toArray()]);
      const rideDays = [...new Set(km.filter((e) => e?.date && e.kind === 'ride' && e.state !== 'removed' && Number(e.km) > 0).map((e) => String(e.date).slice(0, 10)))].sort();
      due = dueLetters(closed, { trips, rideDays, today }).length;
    }
    return { space: spaceOf(space?.value), calm: calmOf(calm?.value), due };
  });
  // a soft end: the clock ticks every 20 s, only while a calm view with a time runs
  let now = $state(Date.now());
  $effect(() => {
    if (!$q?.calm?.until) return;
    now = Date.now();
    const id = setInterval(() => (now = Date.now()), 20000);
    return () => clearInterval(id);
  });
  const over = $derived(calmOver($q?.calm, now));
  const more = () => db.settings.put({ key: CALM_KEY, value: { ...$q.calm, until: calmUntil(15) } }).then(resyncPhone);
  const here = $derived(hash.startsWith('#/me/ruhig'));
  const space = $derived($q && spaceActive($q.space, today) ? $q.space : null);
  let names = $state({});
  $effect(() => {
    if (!space) return;
    import('../features.js').then(({ FEATURE, featureHref }) => {
      names = Object.fromEntries(space.ids.filter((id) => FEATURE[id]).map((id) => [id, { title: FEATURE[id].title, href: featureHref(FEATURE[id]) }]));
    });
  });
  // the calm view asks nothing: the «Soll ich dich erinnern?» card rests while it is on
  $effect(() => {
    const on = !!$q?.calm && !over; // time is up: things come back
    if (on) document.documentElement.dataset.ruhe = '1';
    else delete document.documentElement.dataset.ruhe;
  });
  // the calm view opens its page: the function you chose, else the best match of the words you wrote
  let guess = $state('');
  $effect(() => {
    const c = $q?.calm;
    guess = '';
    if (!c || c.href) return;
    const what = c.what;
    import('../features.js').then(({ FEATURE, findFeatures, featureHref }) => {
      // the whole phrase first, then each word (longest first): «Kette prüfen» still finds the chain page
      const tries = [what, ...what.split(/\s+/).filter((w) => w.length > 2).sort((x, y) => y.length - x.length)];
      let hit = null;
      for (const q of tries) if (!hit) hit = findFeatures(q, t).find((h) => featureHref(FEATURE[h.featureId]));
      if ($q?.calm?.what === what && hit) guess = featureHref(FEATURE[hit.featureId]);
    });
  });
  const target = $derived($q?.calm?.href || guess);
  const endSpace = () => db.settings.put({ key: SPACE_KEY, value: JSON.parse(JSON.stringify({ ...space, on: false })) });
</script>

{#if $q?.calm}
  <div class="rhl calm" role="status" data-ruhig-line="calm">
    <Moon size={16} aria-hidden="true" />
    <span class="rhl-t">{over ? t('Time is up for') : t('You are doing')}: <b>{$q.calm.what}</b></span>
    {#if over}<button type="button" class="rhl-a" onclick={more} data-calm-more>{t('15 more min')}</button>{/if}
    {#if target && target !== hash}<a class="rhl-a" href={target} data-calm-open>{t('Open')}</a>{/if}
    <button type="button" class="rhl-x" onclick={() => endCalm($q.calm)} aria-label={t('Done|calm')}>{t('Done|calm')}</button>
  </div>
{:else if space}
  <div class="rhl" data-ruhig-line="space">
    <Briefcase size={16} aria-hidden="true" />
    <span class="rhl-t"><b>{space.name || t('Workspace')}</b></span>
    <nav class="rhl-chips" aria-label={t('Workspace')}>
      {#each space.ids as id (id)}{#if names[id]?.href}<a class="rhl-c" href={names[id].href} aria-current={names[id].href === hash ? 'page' : undefined}>{t(names[id].title)}</a>{/if}{/each}
    </nav>
    <button type="button" class="rhl-x icon" onclick={endSpace} aria-label={t('End the workspace')}><X size={16} aria-hidden="true" /></button>
  </div>
{:else if $q?.due && !here}
  <a class="rhl letter" href="#/me/ruhig/spaeter?open=letters" data-ruhig-line="letter">
    <Mail size={16} aria-hidden="true" />
    <span class="rhl-t">{t('A letter of yours is waiting for this moment')}</span>
  </a>
{/if}

<style>
  .rhl {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 var(--sp-3);
    padding: 6px 8px 6px 12px;
    min-height: var(--tap);
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    color: var(--ink);
    font-size: var(--fs-small);
    text-decoration: none;
  }
  .rhl.calm,
  .rhl.letter {
    background: var(--accent-soft);
    border-color: transparent;
  }
  .rhl-t {
    flex: none;
    max-width: 50%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .rhl.calm .rhl-t,
  .rhl.letter .rhl-t {
    flex: 1;
    max-width: none;
    white-space: normal;
  }
  .rhl-chips {
    flex: 1;
    min-width: 0;
    display: flex;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .rhl-c {
    flex: none;
    padding: 6px 10px;
    border-radius: 999px;
    border: 1px solid var(--line-strong);
    color: var(--ink);
    text-decoration: none;
    white-space: nowrap;
  }
  .rhl-c[aria-current='page'] {
    background: var(--accent-soft);
    border-color: var(--accent);
    font-weight: 600;
  }
  .rhl-a,
  .rhl-x {
    flex: none;
    min-height: 36px;
    padding: 4px 12px;
    border-radius: 999px;
    border: 1px solid var(--line-strong);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    text-decoration: none;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
  }
  .rhl-x.icon {
    width: 36px;
    padding: 0;
    justify-content: center;
    border-color: transparent;
    background: none;
  }
  /* the calm view: one rule for everywhere. What only suggests, counts or asks rests until «Done»;
     nothing is deleted, it is all back when the calm view ends. */
  :global(html[data-ruhe] :is(.rmc, .ph, .an, .ew, .news, .stars, .sv-star, .tp-badge.num, .badge.num, .nbadge.num)) {
    display: none !important;
  }
</style>
