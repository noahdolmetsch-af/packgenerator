<script>
  /**
   * «Ziele im Blick»: one goal as a row: its name, the calm word («Auf Kurs», «Etwas im Rückstand», never red), a bar with a tick for where the plan stands
   * and the one line that says what is missing. The whole row is a link to the place where the goal lives.
   */
  import { titleOf, lineOf, stateWord } from './words.js';

  let { item, acts = [], onopen = null } = $props();
  const word = $derived(stateWord(item.state));
  // a goal with a history, a forecast or a trail opens its window (stage 2); the others lead straight to the place where the goal lives
  const detail = $derived(!!onopen && !!(item.history || item.forecast || item.trail?.length));
</script>

<svelte:element
  this={detail ? 'button' : 'a'}
  class="zz {item.state}"
  type={detail ? 'button' : undefined}
  href={detail ? undefined : item.href}
  onclick={detail ? () => onopen(item) : undefined}
  aria-haspopup={detail ? 'dialog' : undefined}
  data-ziel={item.id}
  data-state={item.state}
  data-detail={detail ? '' : undefined}
>
  <span class="top"><b class="nm">{titleOf(item, acts)}</b>{#if word}<span class="zpill"><i aria-hidden="true"></i>{word}</span>{/if}</span>
  {#if item.of > 0}
    <span class="bar" aria-hidden="true"><i class="fill" style:width="{Math.round(item.fill * 100)}%"></i>{#if item.mark != null}<u class="mark" style:left="{Math.round(Math.min(1, item.mark) * 100)}%"></u>{/if}</span>
  {/if}
  <span class="ln">{lineOf(item)}</span>
</svelte:element>

<style>
  .zz {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-3) var(--sp-4);
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    color: var(--ink);
    text-decoration: none;
    min-width: 0;
    font: inherit;
    text-align: left;
    width: 100%;
    cursor: pointer;
  }
  .zz:hover {
    border-color: var(--line-strong);
  }
  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-1) var(--sp-3);
  }
  .nm {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .zpill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 10px;
    border: 1px solid currentColor;
    border-radius: var(--r-pill);
    font-size: var(--fs-small);
    font-weight: 700;
    white-space: nowrap;
  }
  .zpill i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
  }
  .ok .zpill,
  .done .zpill {
    color: var(--ok);
    background: var(--ok-soft);
  }
  .behind .zpill {
    color: var(--warn);
    background: var(--warn-soft);
  }
  .bar {
    position: relative;
    display: block;
    height: 8px;
    border-radius: 4px;
    background: var(--bar);
  }
  .fill {
    display: block;
    height: 100%;
    border-radius: 4px;
    background: var(--accent);
  }
  .behind .fill {
    background: var(--warn);
  }
  .plain .fill {
    background: var(--line-strong);
  }
  .mark {
    position: absolute;
    top: -3px;
    bottom: -3px;
    width: 2px;
    background: var(--ink);
    opacity: 0.55;
  }
  .ln {
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
</style>
