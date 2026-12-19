<script>
  /**
   * «Wisch-Stapel» (Noah «1-5a» 19.12.2026, docs/decisions/ux-mutiger.md): the open items of the packing day as a stack of cards.
   * Right (or «In the bag», or →): ticked. Left (or «Stays at home», or ←): off the list, with the page's Undo. Up (or «Other bag»,
   * or ↑): the bags to choose from. One card at a time; the next one comes up. A trial behind the switch «Pack as a card stack».
   * steps / spare: packSteps / emptySteps of the trip; packed / total: the numbers of the packing day (PackDay counts them).
   * oningo(itemId) ticks, onhome(itemId) takes it off the list, onmove(itemId, key) moves it, onundo() is the page's Undo.
   */
  import { X, Undo2, ArrowLeft, ArrowRight, ArrowUp, Check, Package } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import ItemThumb from '../ui/ItemThumb.svelte';
  import { buzz, doneBuzz } from '../bedienung.svelte.js';
  import { motionStill } from '../theme.svelte.js';
  import { formatWeight } from '../gear.js';
  import { t, nameOf } from '../i18n.svelte.js';
  import { stackCards, throwOf, keyThrow, otherBags, STACK_LINE } from './stapel.js';

  let { steps = [], spare = [], itemsById = {}, packed = 0, total = 0, hint = () => '', oningo, onhome, onmove = null, onundo = null, canUndo = false, onclose } = $props();

  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const cards = $derived(stackCards(steps));
  const card = $derived(cards[0] ?? null);
  const item = $derived(card ? itemsById[card.itemId] : null);
  const grams = $derived(item?.weightG != null && card ? item.weightG * card.qty : null);
  const bags = $derived(card ? otherBags(card.key, steps, spare) : []);

  // the finger on the card: how far it moved (px); fly: the way it leaves ('in' | 'home') before the next card comes
  let dx = $state(0);
  let dy = $state(0);
  let at = null;
  let fly = $state(null);
  let picking = $state(false);
  let wasDone = false;
  $effect(() => {
    // the last card gone: the longer buzz of a finished moment, once
    if (total > 0 && !cards.length && !wasDone) {
      wasDone = true;
      doneBuzz();
    }
  });

  function act(way) {
    if (!card || fly) return;
    if (way === 'bag') {
      if (!onmove || !bags.length) return;
      picking = true;
      dx = dy = 0;
      return;
    }
    const id = card.itemId;
    const run = () => {
      fly = null;
      dx = dy = 0;
      picking = false;
      if (way === 'in') {
        buzz();
        oningo?.(id);
      } else onhome?.(id);
    };
    if (motionStill()) return run();
    fly = way;
    setTimeout(run, 180);
  }

  function moveTo(key) {
    if (!card) return;
    onmove?.(card.itemId, key);
    picking = false;
  }

  function down(e) {
    if (fly || picking || e.button > 0) return;
    at = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function move(e) {
    if (!at) return;
    dx = e.clientX - at.x;
    dy = e.clientY - at.y;
  }
  function up() {
    if (!at) return;
    at = null;
    const way = throwOf(dx, dy);
    if (way) act(way);
    else dx = dy = 0;
  }
  function key(e) {
    if (picking) return;
    const way = keyThrow(e.key);
    if (!way) return;
    e.preventDefault();
    act(way);
  }
  // the stamp on the card while it moves: «In» to the right, «Home» to the left
  const lean = $derived(Math.abs(dx) > 24 ? (dx > 0 ? 'in' : 'home') : dy < -24 ? 'bag' : null);
  const share = $derived(Math.min(1, Math.max(Math.abs(dx), -dy, 0) / STACK_LINE));
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions (the arrow keys of the window: a second way, the buttons stay) -->
<dialog class="sheet vdlg stapel" bind:this={dialog} use:backClose onclose={() => onclose?.()} onkeydown={key} aria-labelledby="st-h" data-pack-stack>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="st-h">{t('Pack as a card stack')}</h2>
      <p class="sub num" data-stack-count>{t('{n} of {total} packed', { n: packed, total })}</p>
    </div>
    {#if canUndo && onundo}<button type="button" class="vd-x" aria-label={t('Undo')} title={t('Undo')} onclick={onundo} data-stack-undo><Undo2 size={20} aria-hidden="true" /></button>{/if}
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <div class="bar" aria-hidden="true"><span style:--p={total ? packed / total : 0}></span></div>

  {#if card}
    <div class="deck">
      {#if cards.length > 2}<span class="under u2" aria-hidden="true"></span>{/if}
      {#if cards.length > 1}<span class="under u1" aria-hidden="true"></span>{/if}
      {#key card.itemId}
        <div
          class="scard"
          class:fly-in={fly === 'in'}
          class:fly-home={fly === 'home'}
          class:held={!!at}
          style:--dx="{dx}px"
          style:--dy="{Math.min(0, dy)}px"
          onpointerdown={down}
          onpointermove={move}
          onpointerup={up}
          onpointercancel={up}
          role="group"
          aria-roledescription={t('card')}
          aria-label={item ? nameOf(item) : card.itemId}
          data-stack-card={card.itemId}
        >
          {#if lean}<span class="stamp {lean}" style:opacity={share} aria-hidden="true">{lean === 'in' ? t('In|stack') : lean === 'home' ? t('Home|stack') : t('Other bag|stack')}</span>{/if}
          <span class="pic">{#if item?.photo}<ItemThumb {item} size={72} />{:else}<span class="ico"><Package size={40} strokeWidth={2} aria-hidden="true" /></span>{/if}</span>
          <b class="nm">{item ? nameOf(item) : card.itemId}{#if card.qty > 1}<span class="q">{' '}× {card.qty}</span>{/if}</b>
          <span class="meta num">{grams != null ? formatWeight(grams) : t('not weighed')} · <span data-stack-bag>{card.bag}</span></span>
          {#if hint(card.itemId)}<span class="why">{hint(card.itemId)}</span>{/if}
        </div>
      {/key}
    </div>
    {#if picking}
      <div class="pick" role="group" aria-label={t('Into which bag?')} data-stack-pick>
        <p class="pl">{t('Into which bag?')}</p>
        <div class="chips">
          {#each bags as b (b.key)}<button type="button" class="btn sm" onclick={() => moveTo(b.key)} data-stack-to={b.key}>{b.title}</button>{/each}
          <button type="button" class="btn sm quiet" onclick={() => (picking = false)}>{t('Cancel')}</button>
        </div>
      </div>
    {:else}
      <div class="acts">
        <button type="button" class="act" onclick={() => act('home')} data-stack-home><span class="ring"><ArrowLeft size={24} aria-hidden="true" /></span>{t('Stays at home')}</button>
        {#if onmove && bags.length}<button type="button" class="act" onclick={() => act('bag')} data-stack-other><span class="ring"><ArrowUp size={24} aria-hidden="true" /></span>{t('Other bag')}</button>{/if}
        <button type="button" class="act main" onclick={() => act('in')} data-stack-in><span class="ring"><ArrowRight size={24} aria-hidden="true" /></span>{t('In the bag')}</button>
      </div>
      <p class="how">{t('Swipe the card: right in the bag, left stays at home, up another bag. On a computer the arrow keys.')}</p>
    {/if}
  {:else}
    <div class="all" data-stack-done>
      <span class="ok"><Check size={36} strokeWidth={2.5} aria-hidden="true" /></span>
      <b>{t('Everything is in.')}</b>
      <span>{t('Close the stack to see the bags and the ready check.')}</span>
    </div>
  {/if}

  <div class="vd-foot">
    <button type="button" class="btn hi" onclick={() => dialog.close()} data-stack-close>{t('Done|sheet')}</button>
  </div>
</dialog>

<style>
  dialog.stapel {
    width: min(440px, calc(100vw - 24px));
  }
  .sub {
    margin: 2px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .bar {
    height: 6px;
    border-radius: var(--r-pill);
    background: var(--paper-2);
    overflow: hidden;
    margin: 0 0 18px;
  }
  .bar span {
    display: block;
    height: 100%;
    width: calc(var(--p) * 100%);
    background: var(--brand);
    border-radius: var(--r-pill);
  }
  .deck {
    position: relative;
    display: grid;
    margin: 6px 8px 0;
  }
  .under,
  .scard {
    grid-area: 1 / 1;
    border-radius: var(--r-4);
    border: 1px solid var(--line);
    background: var(--paper);
  }
  .under {
    opacity: 0.6;
  }
  .u1 {
    transform: rotate(2.5deg) translateY(6px);
  }
  .u2 {
    transform: rotate(-3deg) translateY(10px);
    opacity: 0.35;
  }
  .scard {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 48px 18px 20px;
    min-height: 240px;
    text-align: center;
    box-shadow: var(--shadow-2);
    touch-action: none;
    user-select: none;
    cursor: grab;
    transform: translate(var(--dx), var(--dy)) rotate(calc(var(--dx) / 18));
  }
  .scard.held {
    cursor: grabbing;
  }
  .scard:not(.held) {
    transition: transform 160ms ease-out;
  }
  .scard.fly-in {
    transform: translate(120%, 0) rotate(16deg);
  }
  .scard.fly-home {
    transform: translate(-120%, 0) rotate(-16deg);
  }
  .pic {
    margin-top: 6px;
  }
  .nm {
    font-size: var(--fs-section);
    line-height: var(--lh-title);
  }
  .q {
    color: var(--ink-3);
    font-weight: 600;
  }
  .meta {
    color: var(--ink-2);
  }
  .why {
    margin-top: auto;
    padding: 8px 12px;
    border-radius: var(--r-3);
    background: var(--hi-soft);
    color: var(--hi);
    font-size: var(--fs-small);
  }
  .stamp {
    position: absolute;
    top: 14px;
    padding: 3px 10px;
    border: 3px solid currentColor;
    border-radius: var(--r-2);
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  .stamp.in {
    left: 14px;
    color: var(--ok);
    transform: rotate(-10deg);
  }
  .stamp.home {
    right: 14px;
    color: var(--bad);
    transform: rotate(10deg);
  }
  .stamp.bag {
    left: 50%;
    color: var(--ink-2);
    transform: translateX(-50%);
  }
  .acts {
    display: flex;
    justify-content: space-around;
    gap: 6px;
    margin-top: 22px;
  }
  .act {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    min-width: var(--tap);
    padding: 0 4px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .ring {
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    border: 2px solid var(--line-strong);
    color: var(--ink);
  }
  .act.main .ring {
    border-color: var(--brand);
    background: var(--brand);
    color: var(--brand-ink);
  }
  .how {
    margin: 14px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    text-align: center;
  }
  .pick {
    margin-top: 18px;
  }
  .pl {
    margin: 0 0 6px;
    font-weight: 600;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .quiet {
    color: var(--ink-3);
  }
  .ico {
    display: grid;
    place-items: center;
    width: 72px;
    height: 72px;
    border-radius: 50%;
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .all {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 28px 8px;
    text-align: center;
  }
  .ok {
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--ok-soft);
    color: var(--ok);
  }
</style>
