<script>
  /**
   * «Climbs» of the book (Noah 13.12.2026 «Anstiege»): every climb of the route with the kilometres, length, metres up, heights and steepness,
   * the last food stop before the foot and the first one after the top. «Where am I? from here» puts the kilometre box at the foot.
   */
  import { climbsOf } from '../../routenbuch/book.js';
  import { t, num } from '../../i18n.svelte.js';

  let { book, pick } = $props();
  let by = $state('km');
  const rows = $derived(climbsOf(book, by));
  const fmt = (x) => num(Math.round(x * 10) / 10);
  const stop = (s) => (s ? s.lead.name || s.lead.sub : '');
</script>

<section class="bk-card">
  <label class="bk-field">{t('Sort by:|buch')}
    <select bind:value={by} data-bk-climb-sort>
      <option value="km">{t('along the route|buch')}</option>
      <option value="gain">{t('most metres up|buch')}</option>
      <option value="steep">{t('steepest kilometre|buch')}</option>
    </select>
  </label>
  <p class="bk-note">{t('{n} climbs on the route.|buch', { n: num(rows.length) })}</p>
</section>
{#if rows.length}
  <ul class="bk-cl">
    {#each rows as c (c.i)}
      <li class="bk-cr bk-card" data-bk-climb>
        <h2>{c.name || t('Climb from km {km}|buch', { km: fmt(c.k0) })}</h2>
        <p class="bk-big">{t('km {a} to {b}: {len} km, {gain} m up|buch', { a: fmt(c.k0), b: fmt(c.k1), len: fmt(c.len), gain: num(c.gain) })}</p>
        <p class="bk-small">{t('From {e0} m to {e1} m, average {avg} %, steepest kilometre {max} %.|buch', { e0: num(c.e0), e1: num(c.e1), avg: fmt(c.avg), max: fmt(c.max) })}</p>
        <p class="bk-small">
          {#if c.before}{t('Last food before it: {name}, km {km}, {d} km before the foot.|buch', { name: stop(c.before), km: fmt(c.before.km), d: fmt(Math.max(0, c.k0 - c.before.km)) })}{:else}{t('No food before it on the route.|buch')}{/if}
        </p>
        <p class="bk-small">
          {#if c.after}{t('First food after the top: {name}, km {km}, {d} km behind it.|buch', { name: stop(c.after), km: fmt(c.after.km), d: fmt(Math.max(0, c.after.km - c.k1)) })}{:else}{t('No food after it on the route.|buch')}{/if}
        </p>
        <button type="button" class="btn sm" onclick={() => pick(c.k0)} data-bk-climb-go>{t('Where am I? from here|buch')}</button>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .bk-card { min-width: 0; margin: var(--sp-3) 0; padding: var(--sp-3) var(--sp-4); border: 1px solid var(--line); border-radius: var(--r-3); background: var(--card); }
  .bk-cl { margin: 0; padding: 0; list-style: none; }
  h2 { margin: 0 0 var(--sp-1); font-size: var(--fs-h3); }
  .bk-field { display: grid; gap: 4px; font-size: var(--fs-body); }
  .bk-field select { min-height: var(--tap); padding: 0 var(--sp-2); border: 1px solid var(--line-strong); border-radius: var(--r-2); background: var(--card); color: var(--ink); font: inherit; max-width: 100%; }
  .bk-big { margin: 0 0 var(--sp-1); font-weight: 600; }
  .bk-small { margin: 0 0 var(--sp-1); color: var(--ink-3); font-size: var(--fs-small); overflow-wrap: break-word; }
  .bk-note { margin: var(--sp-2) 0 0; color: var(--ink-3); font-size: var(--fs-small); }
</style>
