<script>
  /**
   * «Als Nächstes» (Noah 20.12.2026 «4a»): the small button on a row (chapter, video, exercise) that puts the thing at the end of the list
   * «Next up», or takes it out again (queue.svelte.js, with Undo). q: the entry (queue.js fromItem / fromVideo / fromExercise), or null.
   */
  import { ListPlus, ListCheck } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { qs, loadQueue, toggleNext } from './queue.svelte.js';

  let { q } = $props();
  loadQueue();
  const on = $derived(!!q && qs.list.some((x) => x.qid === q.qid));
</script>

{#if q}
  <button
    type="button"
    class="nb"
    class:is={on}
    onclick={() => toggleNext(q)}
    aria-pressed={on}
    aria-label={on ? t('«{what}» is in «Next up». Tap to take it out.', { what: q.title }) : t('Put «{what}» in «Next up»', { what: q.title })}
    data-explain={on ? t('In «Next up». Tap to take it out.') : t('Puts it at the end of «Next up»')}
    data-next-add={q.qid}
  >
    {#if on}<ListCheck size={20} aria-hidden="true" />{:else}<ListPlus size={20} aria-hidden="true" />{/if}
  </button>
{/if}

<style>
  .nb {
    display: grid;
    place-items: center;
    flex: none;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--ink-2);
    cursor: pointer;
  }
  .nb:hover {
    background: var(--line);
  }
  .nb.is {
    color: var(--accent-ink, var(--brand));
  }
</style>
