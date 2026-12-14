<script>
  /**
   * «Book» of the book (Noah 13.12.2026 «jetzt»): every 5 km one line with the height and the next food stops, water points and beds as «+km from there»,
   * as in the first book; below it the directory of all stops, 100 at a time, by kind. A kilometre sends you to «Where am I?».
   */
  import { bookRows, directory, hoursOf } from '../../routenbuch/book.js';
  import { t, num } from '../../i18n.svelte.js';

  let { book, pick } = $props();
  const rows = $derived(bookRows(book, 5));
  let kind = $state('all');
  let shown = $state(100);
  const dir = $derived(directory(book, kind));
  const fmt = (x) => num(Math.round(x * 10) / 10);
  const nm = (s) => `${s.name}${s.more ? ` (+${s.more})` : ''}`;
  const plus = (list, withName) => list.map((s) => `+${fmt(s.d)}${withName ? ` ${nm(s)}` : ''}`).join(' · ');
  const hours = (p) => {
    const h = hoursOf(p);
    return h.h24 ? t('24 h|buch') : p.hours ? p.hours.slice(0, 80) : t('hours unknown|buch');
  };
  const KINDS = $derived([['all', t('all|buch')], ['food', t('Food|buch')], ['water', t('Water|buch')], ['sleep', t('Sleeping|buch')], ['bike', t('Bike|buch')], ['depot', t('Depot|buch')], ['other', t('Other|buch')]]);
  const KIND = $derived(Object.fromEntries(KINDS));
</script>

<section class="bk-card">
  <p class="bk-note">{t('Each line: the position (km), the height, then as +km from there the next stops in driving direction. In brackets: more places at the same stop. Tap a kilometre to open it in «Where am I?».|buch')}</p>
  <ul class="bk-bl" data-bk-book>
    {#each rows as r (r.km)}
      {#if r.sector}<li class="bk-sec" data-bk-sector>{t('Sector {n} starts at km {km}|buch', { n: r.sector.n, km: fmt(r.sector.a) })}</li>{/if}
      <li class="bk-br" data-bk-brow>
        <button type="button" class="bk-km" onclick={() => pick(r.km)}><b>{r.km}</b> <small>{num(r.ele)} m</small></button>
        <div class="bk-bl3">
          <span><b>{t('Food|buch')}</b> {plus(r.food, true) || '–'}</span>
          <span><b>{t('Water|buch')}</b> {plus(r.water, false) || '–'}</span>
          <span><b>{t('Sleeping|buch')}</b> {plus(r.sleep, true) || '–'}</span>
        </div>
      </li>
    {/each}
  </ul>
</section>

<section class="bk-card" data-bk-dir>
  <h2>{t('All stops|buch')}</h2>
  <label class="bk-field">{t('Kind:|buch')}
    <select bind:value={kind} onchange={() => (shown = 100)} data-bk-dir-kind>
      {#each KINDS as [k, name] (k)}<option value={k}>{name}</option>{/each}
    </select>
  </label>
  <p class="bk-note">{t('{n} stops.|buch', { n: num(dir.length) })}</p>
  <ul class="bk-dl">
    {#each dir.slice(0, shown) as r (`${r.kind}${r.p.id}`)}
      <li class="bk-dr" data-bk-drow>
        <b class="bk-dk">km {fmt(r.km)}</b>
        <div class="bk-dm">
          <b>{r.p.name || r.p.sub}</b> <small class="bk-sub">{KIND[r.kind]} · {r.p.sub} · {t('{m} m off the route|buch', { m: num(r.p.off) })}</small>
          {#if r.kind !== 'water'}<small class="bk-sub">{hours(r.p)}</small>{/if}
          {#if r.more.length}<small class="bk-sub">{t('More here:|buch')} {r.more.map((m) => m.name || m.sub).join(', ')}</small>{/if}
        </div>
      </li>
    {/each}
  </ul>
  {#if dir.length > shown}<button type="button" class="btn" onclick={() => (shown += 100)} data-bk-dir-more>{t('Show 100 more|buch')}</button>{/if}
</section>

<style>
  .bk-card { min-width: 0; margin: var(--sp-3) 0; padding: var(--sp-3) var(--sp-4); border: 1px solid var(--line); border-radius: var(--r-3); background: var(--card); }
  h2 { margin: 0 0 var(--sp-2); font-size: var(--fs-h3); }
  .bk-note { margin: 0 0 var(--sp-2); color: var(--ink-3); font-size: var(--fs-small); }
  .bk-field { display: grid; gap: 4px; margin-bottom: var(--sp-2); font-size: var(--fs-body); }
  .bk-field select { min-height: var(--tap); padding: 0 var(--sp-2); border: 1px solid var(--line-strong); border-radius: var(--r-2); background: var(--card); color: var(--ink); font: inherit; max-width: 100%; }
  .bk-bl, .bk-dl { margin: 0; padding: 0 var(--sp-1); list-style: none; }
  .bk-sec { margin: var(--sp-2) 0; padding: var(--sp-1) var(--sp-2); border-radius: var(--r-2); background: var(--accent-soft); font-weight: 700; }
  .bk-br { display: grid; grid-template-columns: 5.2rem minmax(0, 1fr); gap: var(--sp-2); padding: var(--sp-2) 0; border-top: 1px solid var(--line); }
  .bk-km { display: grid; justify-items: start; min-height: var(--tap); padding: 0; border: 0; background: none; color: var(--ink); font: inherit; text-align: left; cursor: pointer; font-variant-numeric: tabular-nums; }
  .bk-km small { color: var(--ink-3); }
  .bk-bl3 { display: grid; gap: 2px; min-width: 0; font-size: var(--fs-small); overflow-wrap: break-word; }
  .bk-dr { display: flex; gap: var(--sp-2); padding: var(--sp-2) 0; border-top: 1px solid var(--line); min-width: 0; }
  .bk-dk { flex: none; min-width: 5rem; font-variant-numeric: tabular-nums; }
  .bk-dm { display: grid; gap: 2px; min-width: 0; overflow-wrap: break-word; }
  .bk-sub { color: var(--ink-3); font-size: var(--fs-small); }
</style>
