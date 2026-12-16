<script>
  /**
   * «Gaps» of the book (Noah 13.12.2026 «Reiter plus Warnung»): the longest stretches without a shop or bakery (to stock up) and without any food or
   * water, each with the kilometres, from place to place, the distance and the metres of climb. With «I arrive» the places that are surely shut
   * at that time (a mountain inn at night) do not count, so the stretches get honestly longer.
   */
  import { gapsOf } from '../../routenbuch/book.js';
  import { t, num } from '../../i18n.svelte.js';

  let { book } = $props();
  let slot = $state('egal');
  const SLOT = $derived([
    ['egal', t('any time (show all)|buch')],
    ['wf', t('Mon–Fri early (06:30)|buch')],
    ['wm', t('Mon–Fri noon (12:30)|buch')],
    ['wa', t('Mon–Fri evening (19:30)|buch')],
    ['sp', t('late evening (22:00)|buch')],
    ['nt', t('in the middle of the night (1–4)|buch')],
    ['sa', t('Saturday noon|buch')],
    ['so', t('Sunday noon|buch')],
    ['sf', t('Sunday early (07:30)|buch')],
  ]);
  const shop = $derived(gapsOf(book, 'shop', slot, 5));
  const any = $derived(gapsOf(book, 'any', slot, 5));
  const r = (x) => num(Math.round(x));
  const up = (x) => `~${num(Math.round(x / 50) * 50)}`;
  const end = (p, first) => (p ? p.name || p.sub : first ? t('Start|buch') : t('Finish|buch'));
</script>

{#snippet table(list, id)}
  <ul class="bk-gl" data-bk-gaps={id}>
    {#each list as g (g.from)}
      <li class="bk-gr" data-bk-gap>
        <b class="bk-gk">{r(g.from)} → {r(g.to)}</b>
        <span class="bk-gn">{end(g.a, true)} → {end(g.b, false)}</span>
        <span class="bk-gd">{t('{d} km, {m} m up|buch', { d: r(g.dist), m: up(g.up) })}{#if g.closed}{' · '}{t('{n} places are shut then|buch', { n: g.closed })}{/if}</span>
      </li>
    {/each}
  </ul>
{/snippet}

<section class="bk-card">
  <label class="bk-field">{t('I arrive:|buch')}
    <select bind:value={slot} data-bk-gap-slot>
      {#each SLOT as [k, name] (k)}<option value={k}>{name}</option>{/each}
    </select>
  </label>
  <p class="bk-note">{t('Mountain inns are often shut at night. With a time of day they do not count, and the gaps get longer.|buch')}</p>
</section>
<section class="bk-card" aria-labelledby="bk-h-gs" data-bk-gap-sec="shop">
  <h2 id="bk-h-gs">{t('Longest gaps without a shop or bakery (to stock up)|buch')}</h2>
  {@render table(shop, 'shop')}
</section>
<section class="bk-card" aria-labelledby="bk-h-ga" data-bk-gap-sec="any">
  <h2 id="bk-h-ga">{t('Longest gaps without any food or water|buch')}</h2>
  {@render table(any, 'any')}
</section>
<p class="bk-note">{t('Only places at most 1 km beside the route count.|buch')}</p>

<style>
  .bk-card { min-width: 0; margin: var(--sp-3) 0; padding: var(--sp-3) var(--sp-4); border: 1px solid var(--line); border-radius: var(--r-3); background: var(--card); }
  h2 { margin: 0 0 var(--sp-2); font-size: var(--fs-h3); }
  .bk-field { display: grid; gap: 4px; font-size: var(--fs-body); }
  .bk-field select { min-height: var(--tap); padding: 0 var(--sp-2); border: 1px solid var(--line-strong); border-radius: var(--r-2); background: var(--card); color: var(--ink); font: inherit; max-width: 100%; }
  .bk-note { margin: var(--sp-2) 0 0; color: var(--ink-3); font-size: var(--fs-small); }
  .bk-gl { margin: 0; padding: 0; list-style: none; }
  .bk-gr { display: grid; gap: 2px; padding: var(--sp-2) 0; border-top: 1px solid var(--line); min-width: 0; }
  .bk-gr:first-child { border-top: 0; }
  .bk-gk { font-variant-numeric: tabular-nums; }
  .bk-gn { overflow-wrap: break-word; }
  .bk-gd { color: var(--ink-3); font-size: var(--fs-small); }
</style>
