<script>
  /**
   * Tour-Seite, Noah «alles umsetzen» 01.01.2027 (Idee a «Offene Orte auf der geplanten Route»): one quiet line under the map of a
   * PLANNED tour: «2 Orte auf dieser Route fehlen dir in «Pässe über 2000 m»: Susten, Furka.» with a link to the collections. The
   * rule is gipfelroute.js (the same 600 m as the finding on rides); nothing is written. Without a gap, without a route or for a tour
   * that is over there is no line. The catalogue loads only here (own chunk).
   */
  import { liveQuery } from 'dexie';
  import { Mountain } from '@lucide/svelte';
  import { db } from '../../db.js';
  import { GB_KEY, bookOf } from '../../gipfelbuch.js';
  import { LISTS_KEY, listsOf, COLLECTIONS } from '../../gipfelkatalog.js';
  import { t, tn } from '../../i18n.svelte.js';

  /** line: the planned route [[lat, lon], …] */
  let { line = [] } = $props();

  const q = liveQuery(async () => {
    const [b, l] = await Promise.all([db.settings.get(GB_KEY), db.settings.get(LISTS_KEY)]);
    return { book: bookOf(b?.value), hidden: listsOf(l?.value).hidden };
  });
  const data = $derived($q);
  let res = $state(null);
  $effect(() => {
    const ln = line;
    const d = data;
    if (!d || !Array.isArray(ln) || ln.length < 2) {
      res = null;
      return;
    }
    let live = true;
    Promise.all([import('../../gipfelkatalog.js').then((m) => m.loadCatalog()), import('../../gipfelroute.js')])
      .then(([catalog, m]) => {
        if (live) res = m.routeGaps(ln, catalog, d.book, d.hidden);
      })
      .catch(() => {
        if (live) res = null;
      });
    return () => (live = false);
  });

  const MAX = 3;
  const names = $derived(res ? res.gaps.slice(0, MAX).map((g) => g.it.name).join(', ') + (res.gaps.length > MAX ? ` ${t('and {n} more', { n: res.gaps.length - MAX })}` : '') : '');
  const collName = $derived(res?.coll ? t(COLLECTIONS.find((c) => c.id === res.coll)?.name ?? '') : '');
  const text = $derived(
    !res
      ? ''
      : collName
        ? tn(res.gaps.length, '{n} place on this route is missing in «{coll}»: {names}.', '{n} places on this route are missing in «{coll}»: {names}.', { coll: collName, names })
        : tn(res.gaps.length, '{n} place on this route is not in your summit book yet: {names}.', '{n} places on this route are not in your summit book yet: {names}.', { names }),
  );
</script>

{#if res}
  <p class="card gaps" data-route-gaps>
    <Mountain size={20} aria-hidden="true" />
    <span>{text} <a href="#/flow/gipfelbuch?view=colls" data-route-gaps-link>{t('See the collections')}</a></span>
  </p>
{/if}

<style>
  .gaps {
    display: flex;
    align-items: flex-start;
    gap: var(--sp-3);
    margin: 0;
    padding: var(--sp-3) var(--sp-4);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .gaps :global(svg) {
    flex: none;
    margin-top: 1px;
    color: var(--accent);
  }
  .gaps span {
    min-width: 0;
    overflow-wrap: break-word;
  }
</style>
