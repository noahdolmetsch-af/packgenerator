<script>
  /**
   * «Hörbücher» big page (Noah 21.12.2026 «1-5a»): the filters: language, length, kind and order, each a row of chips (one choice). On the
   * computer they stand open in the left column; on the phone they hide behind one closed line that names what is chosen.
   * The rows are only those the source knows (quellen.js: language and order for LibriVox, kind or station, length where the length is known); the
   * source itself is chosen above the list (BuecherTab).
   * f: the filters (katalog.js filtersOf); onchange(next): a new choice; side: open in a column (computer).
   */
  import { SlidersHorizontal } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { LANG_CHOICES, LAENGEN, ARTEN, SORTS, langOf, sortOf, artIn } from './katalog.js';
  import { hasGroup, artenOfSrc, artGroupName, artAllName } from './quellen.js';

  let { f, onchange, side = false } = $props();
  let open = $state(false);
  const set = (key, v) => onchange({ ...f, [key]: v });
  const arten = $derived(artenOfSrc(f.src, ARTEN));
  // the closed line on the phone: what the open rows would show (the kind only where the language is not the first thing, so LibriVox reads as before)
  const line = $derived(
    [hasGroup(f.src, 'lang') ? t(langOf(f.lang).name) : hasGroup(f.src, 'art') && (artIn(f.src, f.art) ? t(artIn(f.src, f.art).name) : t(artAllName(f.src))), hasGroup(f.src, 'sort') && t(sortOf(f.sort).name)]
      .filter(Boolean)
      .join(' · '),
  );
</script>

{#snippet langGroup()}
  {#if hasGroup(f.src, 'lang')}
    <div class="grp" data-books-filter="lang">
      <h3 id="bf-lang">{t('Language')}</h3>
      <ChipChoice aria-labelledby="bf-lang" options={LANG_CHOICES.map((l) => ({ value: l.id, label: t(l.name) }))} value={f.lang} onchange={(v) => set('lang', v)} />
    </div>
  {/if}
{/snippet}
{#snippet lenGroup()}
  {#if hasGroup(f.src, 'len')}
    <div class="grp" data-books-filter="len">
      <h3 id="bf-len">{t('Length')}</h3>
      <ChipChoice aria-labelledby="bf-len" options={[{ value: '', label: t('Any length') }, ...LAENGEN.map((l) => ({ value: l.id, label: t(l.name) }))]} value={f.len} onchange={(v) => set('len', v)} />
    </div>
  {/if}
{/snippet}
{#snippet artGroup()}
  {#if hasGroup(f.src, 'art')}
    <div class="grp" data-books-filter="art">
      <h3 id="bf-art">{t(artGroupName(f.src))}</h3>
      <ChipChoice aria-labelledby="bf-art" options={[{ value: '', label: t(artAllName(f.src)) }, ...arten.map((a) => ({ value: a.id, label: t(a.name) }))]} value={f.art} onchange={(v) => set('art', v)} />
    </div>
  {/if}
{/snippet}

{#snippet groups()}
  <!-- the books: language, length, kind; the radio plays and stories: the station or kind comes first (the length is a refinement) -->
  {#if f.src === 'librivox'}
    {@render langGroup()}
    {@render lenGroup()}
    {@render artGroup()}
  {:else}
    {@render artGroup()}
    {@render lenGroup()}
  {/if}
  {#if hasGroup(f.src, 'sort')}
    <div class="grp" data-books-filter="sort">
      <h3 id="bf-sort">{t('Order')}</h3>
      <ChipChoice aria-labelledby="bf-sort" options={SORTS.map((s) => ({ value: s.id, label: t(s.name) }))} value={f.sort} onchange={(v) => set('sort', v)} />
    </div>
  {/if}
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
