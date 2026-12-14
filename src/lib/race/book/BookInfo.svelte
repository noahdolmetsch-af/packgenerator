<script>
  /** «Info» of the book: where the data comes from, how to read the tags, how to load another file or take the book off this device. */
  import { removeBook, saveBook } from '../../routenbuch/bookstore.js';
  import { offerDone } from '../../ui/rename.svelte.js';
  import BookImport from './BookImport.svelte';
  import BookBuild from './BookBuild.svelte';
  import { t, num, dateOf } from '../../i18n.svelte.js';

  let { id, stored, ctx = null } = $props();
  const book = $derived(stored.data);
  const count = (k) => book.pois.filter((p) => p.kind === k).length;
  async function remove() {
    const keep = stored;
    await removeBook(id);
    offerDone(t('Book data removed from this device.|buch'), () => saveBook(id, keep.data));
  }
</script>

<section class="bk-info" data-bk-info>
  <h2>{t('What this is|buch')}</h2>
  <p>{t('The book shows, from every kilometre of the route, what comes next: food, water, beds, workshops, the way out and hotels for a tired moment.|buch')}</p>
  <p>{t('The places come from OpenStreetMap and from your own list. Opening hours are known for only part of them: a dashed tag means unclear, call first.|buch')}</p>
  <p>{t('Beds: check-in after 21:00 is often not possible. Water points can be dry or switched off in the cold months.|buch')}</p>
  <h2>{t('Data on this device|buch')}</h2>
  <p data-bk-data>{t('{n} places: {food} food, {water} water, {sleep} sleeping, {bike} bike. Loaded on {at}.|buch', { n: num(book.pois.length), food: num(count('food')), water: num(count('water')), sleep: num(count('sleep')), bike: num(count('bike')), at: dateOf(stored.at) })}</p>
  <p class="bk-small">{book.meta.auto ? t('The data is only on this device. It is not in the backup and not synced; it can be made again from the route at any time.|buch') : t('The data is only on this device. It is not in the backup and not synced: keep the file in your own folder.|buch')}</p>
  {#if ctx && book.meta.auto}<BookBuild {ctx} {stored} />{/if}
  <BookImport {id} again />
  <button type="button" class="btn" onclick={remove} data-bk-remove>{t('Remove the book data|buch')}</button>
</section>

<style>
  .bk-info { max-width: var(--w-text); }
  h2 { margin: var(--sp-4) 0 var(--sp-2); font-size: var(--fs-h3); }
  .bk-small { color: var(--ink-3); font-size: var(--fs-small); }
</style>
