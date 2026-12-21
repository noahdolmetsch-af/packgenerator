<script>
  /**
   * «Hörbücher» big page (Noah 21.12.2026 «1-5a»): the filters: language, length, kind and order, each a row of chips (one choice). On the
   * computer they stand open in the left column; on the phone they hide behind one closed line that names what is chosen.
   * f: the filters (katalog.js filtersOf); onchange(next): a new choice; side: open in a column (computer).
   */
  import { SlidersHorizontal } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { LANG_CHOICES, LAENGEN, ARTEN, SORTS, langOf, sortOf } from './katalog.js';

  let { f, onchange, side = false } = $props();
  let open = $state(false);
  const set = (key, v) => onchange({ ...f, [key]: v });
  const line = $derived([t(langOf(f.lang).name), t(sortOf(f.sort).name)].join(' · '));
</script>

{#snippet groups()}
  <div class="grp" data-books-filter="lang">
    <h3 id="bf-lang">{t('Language')}</h3>
    <ChipChoice aria-labelledby="bf-lang" options={LANG_CHOICES.map((l) => ({ value: l.id, label: t(l.name) }))} value={f.lang} onchange={(v) => set('lang', v)} />
  </div>
  <div class="grp" data-books-filter="len">
    <h3 id="bf-len">{t('Length')}</h3>
    <ChipChoice aria-labelledby="bf-len" options={[{ value: '', label: t('Any length') }, ...LAENGEN.map((l) => ({ value: l.id, label: t(l.name) }))]} value={f.len} onchange={(v) => set('len', v)} />
  </div>
  <div class="grp" data-books-filter="art">
    <h3 id="bf-art">{t('Kind')}</h3>
    <ChipChoice aria-labelledby="bf-art" options={[{ value: '', label: t('All kinds') }, ...ARTEN.map((a) => ({ value: a.id, label: t(a.name) }))]} value={f.art} onchange={(v) => set('art', v)} />
  </div>
  <div class="grp" data-books-filter="sort">
    <h3 id="bf-sort">{t('Order')}</h3>
    <ChipChoice aria-labelledby="bf-sort" options={SORTS.map((s) => ({ value: s.id, label: t(s.name) }))} value={f.sort} onchange={(v) => set('sort', v)} />
  </div>
{/snippet}

{#if side}
  <aside class="card side" aria-label={t('Filter audiobooks')} data-books-filters>
    {@render groups()}
  </aside>
{:else}
  <details class="card fold" bind:open data-books-filters>
    <KlappZeile data-books-filters-open><SlidersHorizontal size={16} aria-hidden="true" /> {t('Filter')} <small class="now">{line}</small></KlappZeile>
    <div class="in">{@render groups()}</div>
  </details>
{/if}

<style>
  .side {
    display: grid;
    align-content: start;
    gap: var(--sp-4);
    padding: var(--sp-4);
  }
  .fold {
    padding: 0 var(--sp-3);
  }
  .fold[open] {
    padding-bottom: var(--sp-3);
  }
  .in {
    display: grid;
    gap: var(--sp-3);
  }
  .now {
    color: var(--ink-2);
    font-weight: 400;
    font-size: var(--fs-small);
  }
  .grp {
    display: grid;
    gap: var(--sp-2);
  }
  h3 {
    margin: 0;
    font-size: var(--fs-label);
    color: var(--ink-2);
  }
</style>
