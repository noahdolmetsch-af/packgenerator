<script>
  /**
   * «Hörbücher»: the cover of a book, as the Internet Archive makes it for every LibriVox book (a small picture, loaded only when it comes into
   * view). Without connection or picture: the quiet book sign. id: the book's id in the archive; size: the edge in px (a square).
   */
  import { BookOpen } from '@lucide/svelte';
  import { coverUrl } from './katalog.js';

  let { id, size = 44 } = $props();
  let broken = $state(false);
</script>

<span class="cov" style:--cov="{size}px" aria-hidden="true" data-book-cover>
  {#if broken}
    <BookOpen size={size >= 80 ? 24 : 20} />
  {:else}
    <img src={coverUrl(id)} alt="" loading="lazy" decoding="async" onerror={() => (broken = true)} />
  {/if}
</span>

<style>
  .cov {
    display: grid;
    place-items: center;
    flex: none;
    width: var(--cov);
    height: var(--cov);
    overflow: hidden;
    border-radius: var(--r-2);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .cov img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
</style>
