<script>
  /**
   * «Radio» as a big list (Noah 21.12.2026, answer c): the filters: country, language, kind and order, each a row of chips (one choice). On the
   * computer they stand open in the left column; on the phone they hide behind one closed line that names what is chosen.
   * f: the filters (radio-katalog.js filtersOf); onchange(next): a new choice; side: open in a column (computer).
   */
  import { SlidersHorizontal } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { COUNTRIES, LANGS, ARTS, SORTS, countryOf, langOf, sortOf } from './radio-katalog.js';

  let { f, onchange, side = false } = $props();
  const set = (key, v) => onchange({ ...f, [key]: v });
  const line = $derived([t(countryOf(f.country).name), f.lang ? t(langOf(f.lang).name) : '', t(sortOf(f.sort).name)].filter(Boolean).join(' · '));
</script>

{#snippet groups()}
  <div class="grp" data-radio-filter="country">
    <h3 id="rf-country">{t('Country')}</h3>
    <ChipChoice aria-labelledby="rf-country" options={COUNTRIES.map((c) => ({ value: c.id, label: t(c.name) }))} value={f.country} onchange={(v) => set('country', v)} />
  </div>
  <div class="grp" data-radio-filter="lang">
    <h3 id="rf-lang">{t('Language')}</h3>
    <ChipChoice aria-labelledby="rf-lang" options={LANGS.map((l) => ({ value: l.id, label: t(l.name) }))} value={f.lang} onchange={(v) => set('lang', v)} />
  </div>
  <div class="grp" data-radio-filter="art">
    <h3 id="rf-art">{t('Kind')}</h3>
    <ChipChoice aria-labelledby="rf-art" options={[{ value: '', label: t('All kinds') }, ...ARTS.map((a) => ({ value: a.id, label: t(a.name) }))]} value={f.art} onchange={(v) => set('art', v)} />
  </div>
  <div class="grp" data-radio-filter="sort">
    <h3 id="rf-sort">{t('Order')}</h3>
    <ChipChoice aria-labelledby="rf-sort" options={SORTS.map((s) => ({ value: s.id, label: t(s.name) }))} value={f.sort} onchange={(v) => set('sort', v)} />
  </div>
{/snippet}

{#if side}
  <aside class="card side" aria-label={t('Filter stations')} data-radio-filters>
    {@render groups()}
  </aside>
{:else}
  <details class="card fold" data-radio-filters>
    <KlappZeile data-radio-filters-open><SlidersHorizontal size={16} aria-hidden="true" /> {t('Filter')} <small class="now">{line}</small></KlappZeile>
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
