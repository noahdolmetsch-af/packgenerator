<script>
  /**
   * «Was hattest du an?» (Noah «1-5a» 01.01.2027): choose one piece of the wardrobe that was not on the list yet, by place from
   * head to feet, the ones that fit the weather of the ride first. One tap chooses and closes. Used to add a worn piece, a piece
   * in the bag and to say what was missed (TourKleider.svelte, TourGear.svelte). rows: [{ item, zone, fit }] from kleider.js.
   */
  import TourSheet from './TourSheet.svelte';
  import { t, nameOf } from '../../i18n.svelte.js';
  import { ZONE_ORDER } from '../../swap.js';
  import { zoneName } from '../kleider.js';
  import { tempRange } from '../../wardrobe.js';
  import { Search } from '@lucide/svelte';

  let { rows = [], title, text = '', onpick, onclose } = $props();
  let q = $state('');
  let sheet = $state();
  const CLASS = { warm: 'warm|temp', mittel: 'medium|temp', kalt: 'cold|temp' };
  const tr = (s, v) => t(s, v);
  const range0 = (i) => (typeof i.tempMin === 'number' && typeof i.tempMax === 'number' ? `${i.tempMin}–${i.tempMax}°` : tempRange(i.tempMin, i.tempMax, tr) || (i.tempClass ? t(CLASS[i.tempClass] ?? i.tempClass) : ''));
  const shown = $derived.by(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return rows.filter((r) => !words.length || words.every((w) => `${nameOf(r.item)} ${r.item.name} ${r.item.brand ?? ''}`.toLowerCase().includes(w)));
  });
  const groups = $derived([...ZONE_ORDER, 'other'].map((zone) => ({ zone, rows: shown.filter((r) => r.zone === zone || (zone === 'other' && !ZONE_ORDER.includes(r.zone))) })).filter((g) => g.rows.length));
  function pick(id) {
    sheet.close();
    onpick?.(id);
  }
</script>

<TourSheet bind:this={sheet} id="kw-h" data="clothes" {title} {text} {onclose}>
  {#snippet body()}
    <label class="srch"><Search size={16} aria-hidden="true" /><input type="search" bind:value={q} placeholder={t('Search your wardrobe')} aria-label={t('Search your wardrobe')} data-clothes-search /></label>
    {#each groups as g (g.zone)}
      <h3 class="gh" data-clothes-zone={g.zone}>{t(zoneName(g.zone))}</h3>
      <ul class="pl">
        {#each g.rows as r (r.item.id)}
          <li>
            <button type="button" class="pi" onclick={() => pick(r.item.id)} data-clothes-pick={r.item.id}>
              <span class="pn">{nameOf(r.item)}{#if !r.fit.ok}<i class="pill warn">{t('fits less')}</i>{/if}</span>
              {#if range0(r.item)}<span class="pb num">{range0(r.item)}</span>{/if}
            </button>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="tp-muted">{q.trim() ? t('Nothing found.') : t('No other piece in your wardrobe.')}</p>
    {/each}
  {/snippet}
</TourSheet>

<style>
  .srch {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 12px;
    border: 1px solid var(--line-strong);
    border-radius: var(--r-ctl);
    background: var(--paper);
  }
  .srch input {
    flex: 1;
    min-width: 0;
    min-height: var(--tap);
    border: 0;
    background: transparent;
    font: inherit;
  }
  .gh {
    margin: 16px 0 4px;
    color: var(--ink-3);
    font: 600 var(--fs-tiny) / 1.3 var(--font-body);
  }
  .pl {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .pi {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    border-bottom: 1px solid var(--card-line);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .pi:focus-visible {
    outline: 3px solid var(--hi);
    outline-offset: 2px;
  }
  .pn {
    flex: 1;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .pn .pill {
    margin-left: 8px;
  }
  .pb {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
