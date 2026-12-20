<script>
  /**
   * «Als Nächstes» on Hören (Noah 20.12.2026 «4a»: «eine Liste Als Nächstes»): one list of what comes next, whatever it is (an episode, a chapter,
   * a video, an exercise). Shown under the player card when the list has something. The first one starts when the item that is on ends (a sound
   * by itself, a video or an exercise with a tap). A tap on a row starts it now. Drag the handle (or ⋯ Move up / down / To the very top) to order,
   * ⋯ Delete takes it out with Undo; «Empty the list» empties it with Undo. Rules queue.js, state queue.svelte.js.
   */
  import { ListOrdered, Headphones, BookOpen, MonitorPlay, Wind, Play } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import SortGrip from '../ui/SortGrip.svelte';
  import { sortable } from '../ui/sortable.js';
  import { qs, loadQueue, moveNext, dropNext, clearNext, restoreNext } from './queue.svelte.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { isSound, hrefOf, minutesOf } from './queue.js';
  import { pl, play, toggle } from './player.svelte.js';
  import { dauer } from '../dauer.js';
  import Btn from '../ui/Btn.svelte';

  loadQueue();
  const ICON = { ep: Headphones, chapter: BookOpen, video: MonitorPlay, exercise: Wind };
  const KIND = { ep: 'Podcast|next', chapter: 'Chapter|next', video: 'Video|next', exercise: 'Exercise|next' };
  const total = $derived(minutesOf(qs.list));
  const subOf = (q) => [t(KIND[q.kind]), q.sub, q.min ? dauer(q.min) : ''].filter(Boolean).join(' · ');

  // ⋯ › Delete: out of the list at once, Undo for a few seconds
  async function takeOut(q) {
    const before = [...qs.list];
    await dropNext(q.qid, { quiet: true });
    offerDone(t('«{what}» is no longer next.', { what: q.title }), () => restoreNext(before));
  }

  function start(q) {
    if (isSound(q)) return play({ ...q.e, qid: q.qid });
    if (pl.playing) toggle(false);
    if (q.kind !== 'video') dropNext(q.qid, { quiet: true }); // a video leaves the list when the tab Videos shows it
    globalThis.location.hash = hrefOf(q);
  }
</script>

{#if qs.list.length}
  <section class="an card" aria-labelledby="an-h" data-als-naechstes>
    <div class="hd">
      <span class="ic" aria-hidden="true"><ListOrdered size={20} /></span>
      <span class="tt">
        <h2 id="an-h">{t('Next up')} · <span class="num">{qs.list.length}</span></h2>
        <small>{total ? `${dauer(total)} · ` : ''}{t('drag to order, ⋯ to take out')}</small>
      </span>
      <Btn kind="quiet" label={t('Empty the list')} explain={t('Takes everything out of «Next up», with Undo')} onclick={clearNext} data-next-clear />
    </div>
    <ul class="list" use:sortable={{ onmove: (from, to) => moveNext(from, to) }} data-next-list>
      {#each qs.list as q, i (q.qid)}
        {@const Icon = ICON[q.kind]}
        <li data-sort-id={q.qid} data-next-row={q.kind}>
          <SortGrip name={q.title} onstep={(d) => moveNext(i, i + d)} />
          <button type="button" class="row" onclick={() => start(q)} aria-label={t('Start «{what}» now', { what: q.title })}>
            <span class="kic" aria-hidden="true"><Icon size={18} /></span>
            <span class="m"><b>{q.title}</b><small>{subOf(q)}</small></span>
            <span class="pl" aria-hidden="true"><Play size={16} /></span>
          </button>
          <ItemMenu
            name={q.title}
            verbs={{
              up: i > 0 ? () => moveNext(i, i - 1) : null,
              down: i < qs.list.length - 1 ? () => moveNext(i, i + 1) : null,
              top: i > 0 ? () => moveNext(i, 0) : null,
              remove: { run: () => takeOut(q), explain: t('Takes it out of «Next up», with Undo') },
            }}
          />
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .an {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-3) var(--sp-4);
    margin-bottom: var(--sp-5);
  }
  .hd {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
  }
  .ic {
    display: grid;
    place-items: center;
    flex: none;
    width: 36px;
    height: 36px;
    border-radius: var(--r-3);
    background: var(--accent-soft, var(--bg-soft));
    color: var(--accent-ink, var(--brand));
  }
  .tt {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .tt h2 {
    margin: 0;
    font-size: var(--fs-body);
  }
  .tt small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .list {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .list li {
    display: flex;
    align-items: center;
    gap: var(--sp-1);
    border-top: 1px solid var(--line);
    background: var(--paper);
  }
  .row {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    flex: 1;
    min-width: 0;
    min-height: var(--row);
    padding: var(--sp-1) 0;
    border: 0;
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .kic {
    display: grid;
    place-items: center;
    flex: none;
    width: 32px;
    height: 32px;
    border-radius: var(--r-2);
    background: var(--bg-soft, var(--line));
    color: var(--ink-2);
  }
  .m {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .m b {
    overflow-wrap: break-word;
  }
  .m small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .pl {
    flex: none;
    color: var(--ink-2);
  }
</style>
