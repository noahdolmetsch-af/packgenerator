<script>
  /**
   * The route block of «New trip» (Noah 05.12.2026 «1a 2a 3a 4a 5a»): under the sport, the same for every sport. A title for the sport, a few
   * routes with the short reasons why they fit, «Take this route» puts the route into the window; once chosen the block is one row
   * with «Other route». Only the look lives here: the rows and what a tap does come from the caller (bike routes: VeloRouten.svelte,
   * ski touring: the SAC suggestions). The snippets: `selected` = an extra line under the chosen row, `links` = the line «New route».
   */
  import { Check, TriangleAlert, ChevronRight } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';

  /**
   * rows: [{ id, name, meta, tag?, chips: [{ k, tone, text }], href? }]; picked: one row or null; tabs: [{ key, label }].
   * changeLabel: the words of the button that takes the choice back («Other route», «Other mountain»).
   */
  let { title, sub = '', rows = [], loading = false, empty = '', picked = null, tabs = [], tab = '', ontab = null, onpick, onclear, moreCount = 0, onmore = null, changeLabel = '', onlook = null, selected = null, links = null, fine = true, id = 'rb' } = $props();
</script>

{#snippet chipsOf(r)}
  {#if r.chips?.length}
    <p class="rb-why">
      {#each r.chips as c (c.k)}<span class="rb-chip" class:warn={c.tone !== 'ok'}>{#if c.tone === 'ok'}<Check size={14} aria-hidden="true" />{:else}<TriangleAlert size={14} aria-hidden="true" />{/if}{c.text}</span>{/each}
    </p>
  {/if}
{/snippet}

<section class="rb" aria-labelledby={`${id}-h`} data-route-block>
  <div class="rb-head">
    <h3 id={`${id}-h`}>{title}</h3>
    {#if sub && !picked}<p class="rb-sub">{sub}</p>{/if}
  </div>

  {#if picked}
    <div class="rb-row" data-route-picked>
      <b>{picked.name}</b>
      {#if picked.meta}<p class="rb-m">{picked.meta}</p>{/if}
      {@render chipsOf(picked)}
      <div class="rb-a"><button type="button" class="btn sm" data-route-change onclick={() => onclear?.()}>{changeLabel || t('Other route')}</button></div>
    </div>
    {@render selected?.()}
    <p class="rb-fine">{t('Name, day and days are filled in, and everything stays changeable. The route comes with the trip.')}</p>
  {:else}
    {#if tabs.length > 1}
      <div class="rb-tabs" role="group" aria-label={t('Where from')}>
        {#each tabs as k (k.key)}<button type="button" class="tp-chip" aria-pressed={tab === k.key} data-route-tab={k.key} onclick={() => ontab?.(k.key)}>{k.label}</button>{/each}
      </div>
    {/if}
    {#if !rows.length}
      <p class="rb-empty" data-route-empty>{loading ? t('Loading the suggestions …') : empty}</p>
    {/if}
    <ul class="rb-rows">
      {#each rows as r (r.id)}
        <li class="rb-row" data-route-row>
          <div class="rb-h"><b>{r.name}</b>{#if r.tag}<span class="rb-tag">{r.tag}</span>{/if}</div>
          {#if r.meta}<p class="rb-m">{r.meta}</p>{/if}
          {@render chipsOf(r)}
          <div class="rb-a">
            <button type="button" class="btn sm ink" data-route-pick onclick={() => onpick?.(r)}>{t('Take this route')}</button>
            {#if r.href}<a class="btn sm" href={r.href} onclick={() => onlook?.(r)}>{t('Look at it')}<ChevronRight size={14} aria-hidden="true" /></a>{/if}
          </div>
        </li>
      {/each}
    </ul>
    {#if moreCount > 0 && onmore}<p class="rb-more"><button type="button" class="rb-link" data-route-more onclick={() => onmore()}>{t('Show {n} more', { n: moreCount })}</button></p>{/if}
    {@render links?.()}
    {#if fine}<p class="rb-fine">{t('No route? Just go on below.')}</p>{/if}
  {/if}
</section>

<style>
  .rb { display: grid; gap: 10px; margin: 0 0 var(--sp-3, 12px); padding: 12px; background: var(--card, var(--paper)); border: 1px solid var(--line); border-radius: var(--radius); }
  .rb-head h3 { margin: 0; font-size: var(--fs-card); }
  .rb-sub { margin: 2px 0 0; color: var(--ink-2); font-size: var(--fs-small); }
  .rb-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
  .rb-tabs .tp-chip { min-height: var(--tap); }
  .rb-rows { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .rb-row { display: grid; gap: 5px; padding: 10px; background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius); }
  .rb-h { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; overflow-wrap: break-word; }
  .rb-tag { flex: none; font-size: var(--fs-small); color: var(--hi); border: 1px solid var(--hi); border-radius: 999px; padding: 1px 8px; }
  .rb-m { margin: 0; font-size: var(--fs-small); color: var(--ink-2); }
  .rb-why { display: flex; flex-wrap: wrap; gap: 4px 6px; margin: 0; }
  .rb-chip { display: inline-flex; align-items: center; gap: 4px; font-size: var(--fs-small); color: var(--ok); background: var(--paper-2); border-radius: 999px; padding: 2px 8px; }
  .rb-chip.warn { color: var(--warn); }
  .rb-a { display: flex; flex-wrap: wrap; gap: 8px; }
  .rb-a .btn { min-height: var(--tap); }
  .rb-empty { margin: 0; color: var(--ink-2); }
  .rb-more { margin: 0; font-size: var(--fs-small); }
  .rb-link { background: none; border: 0; padding: 0; min-height: var(--tap); color: var(--ink); text-decoration: underline; font: inherit; cursor: pointer; }
  .rb-fine { margin: 0; color: var(--ink-3); font-size: var(--fs-small); }
</style>
